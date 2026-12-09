import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createMaterials } from './materials';
import { createInfrastructure } from './infrastructure';
import { EnergyPath } from './energy';
import { JourneyTimeline, loopDuration, loopStart, loopStartStage, playbackSpeed, revealStart, type TimelineState } from './timeline';
import { CameraDirector, cameraFieldOfView } from './camera';
import { ElectricalRoute } from './route';
import type { Equipment } from './equipment';
import { stages } from '../content';
import { renderQuality } from './quality';
import { CameraPathError } from './camera-space';
import { FocusLighting, loopVisibility } from './focus-lighting';
import { TitleCues, type TitleCue } from './title-cues';

export interface JourneyState extends TimelineState {
  manual: boolean;
  equipment: Equipment | undefined;
  speed: number;
  inspecting: boolean;
  flowMode: 'external' | 'internal' | 'magnetic';
  caption: TitleCue;
}

export class JourneyScene {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(42, 1, 0.08, 400);
  private readonly renderer: THREE.WebGLRenderer;
  private readonly timeline: JourneyTimeline;
  private readonly director: CameraDirector;
  private readonly energy: EnergyPath;
  private readonly focusLighting = new FocusLighting();
  private readonly followLight = new THREE.PointLight(0xffffff, 32, 26, 2);
  private readonly rotor: THREE.Group;
  private readonly equipment: Equipment[];
  private readonly route = new ElectricalRoute();
  private readonly titles = new TitleCues(this.route);
  private readonly controls: OrbitControls;
  private readonly environment: THREE.WebGLRenderTarget;
  private readonly observer: ResizeObserver;
  private readonly visibilityObserver: IntersectionObserver;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly pointerStart = new THREE.Vector2();
  private readonly motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private frame = 0;
  private lastTime = performance.now();
  private lastNotification = 0;
  private manual = false;
  private selected: Equipment | undefined;
  private disposed = false;
  private focus: { path: THREE.Vector3[]; target: THREE.Vector3 } | undefined;
  private readonly lastCameraPosition = new THREE.Vector3();
  private frameTime = 0;
  private renderedFrames = 0;
  private visible = true;

  constructor(
    private readonly container: HTMLElement,
    private readonly onChange: (state: JourneyState) => void,
    private readonly onError: (message: string) => void,
  ) {
    this.timeline = new JourneyTimeline(this.motion.matches);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x000000);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.domElement.setAttribute('aria-label', 'Electricity flowing from wind generation through electrical infrastructure into a data center. Conceptual visualization, not for construction.');
    container.appendChild(this.renderer.domElement);
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.environment = pmrem.fromScene(room, 0.04);
    this.scene.environment = this.environment.texture;
    this.scene.environmentIntensity = 0.25;
    room.dispose(); pmrem.dispose();
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.22));
    const key = new THREE.DirectionalLight(0xffffff, 1.65);
    key.position.set(-5, 16, 10); this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 0.9);
    rim.position.set(6, 8, -15); this.scene.add(rim);
    const materials = createMaterials();
    const model = createInfrastructure(materials);
    this.director = new CameraDirector(this.route, model.cameraObstacles);
    materials.shell.dispose();
    materials.gold.dispose();
    this.scene.add(model.group);
    this.rotor = model.rotor;
    this.equipment = model.equipment;
    this.energy = new EnergyPath(this.route, renderQuality(container.clientWidth, window.devicePixelRatio));
    this.scene.add(this.energy.group);
    this.focusLighting.apply(model.group);
    this.focusLighting.apply(this.energy.group);
    this.scene.add(this.followLight);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.renderer.domElement.style.touchAction = 'pan-y';
    this.controls.enabled = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 160;
    this.controls.maxPolarAngle = Math.PI * 0.95;
    this.controls.target.set(-42, 6, 0);
    this.controls.listenToKeyEvents(this.renderer.domElement);
    this.controls.addEventListener('start', this.cancelFocus);
    this.renderer.domElement.addEventListener('pointerdown', this.pointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.pointerUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.contextLost);
    document.addEventListener('visibilitychange', this.visibilityChanged);
    this.motion.addEventListener('change', this.motionChanged);
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(container);
    this.visibilityObserver = new IntersectionObserver((entries) => {
      this.visible = entries.some((entry) => entry.isIntersecting);
      this.lastTime = performance.now();
    });
    this.visibilityObserver.observe(container);
    this.resize();
    this.animate(this.lastTime);
  }

  private resize(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.fov = cameraFieldOfView(this.camera.aspect);
    this.camera.updateProjectionMatrix();
    const quality = renderQuality(width, window.devicePixelRatio);
    this.renderer.setPixelRatio(quality.pixelRatio);
    this.energy.setParticleCount(quality.particleCount);
    this.renderer.setSize(width, height, false);
    this.container.dataset.quality = quality.mobile ? 'mobile' : 'desktop';
    this.container.dataset.particles = String(quality.particleCount);
  }

  private animate = (now: number): void => {
    if (this.disposed) return;
    const delta = Math.min((now - this.lastTime) / 1000, 0.15);
    this.lastTime = now;
    if (!document.hidden && this.visible) {
      const renderStart = performance.now();
      const state = this.timeline.update(delta);
      const routeProgress = this.route.progress(state.stage, state.routeLocal);
      const pulse = this.energy.update(routeProgress, state.elapsed);
      if (state.playing && !this.motion.matches) this.rotor.rotation.z -= delta * 0.22;
      if (this.manual) {
        this.lastCameraPosition.copy(this.camera.position);
        if (this.focus) {
          const blend = this.motion.matches ? 1 : 1 - Math.exp(-delta * 5);
          const waypoint = this.focus.path[0];
          this.camera.position.lerp(waypoint, blend);
          this.controls.target.lerp(this.focus.target, blend);
          if (this.camera.position.distanceToSquared(waypoint) < 0.0025) {
            this.camera.position.copy(waypoint);
            this.focus.path.shift();
            if (!this.focus.path.length) this.focus = undefined;
          }
        }
        this.controls.update();
        this.director.space.constrain(this.lastCameraPosition, this.camera.position);
        this.camera.lookAt(this.controls.target);
      }
      else this.director.update(this.camera, state);
      this.followLight.position.copy(this.camera.position).add(new THREE.Vector3(0, 2, 0));
      this.focusLighting.center.value.copy(this.manual ? this.selected?.center ?? this.controls.target : pulse);
      this.focusLighting.radius.value.set(this.manual ? 8 : 3, this.manual ? 20 : 9);
      this.focusLighting.visibility.value = this.manual ? 1 : loopVisibility(state.elapsed - loopStart, loopDuration);
      const active = this.selected ?? this.equipment.find((item) => item.id === state.equipmentId);
      const activeRun = this.route.runs.find((run) => routeProgress >= run.start && routeProgress <= run.end);
      const flowMode = activeRun?.kind === 'magnetic' ? 'magnetic' : activeRun?.kind === 'internal' ? 'internal' : 'external';
      for (const item of this.equipment) {
        const intensity = item === active ? this.selected ? 0.3 : 0.12 : 0;
        item.material.emissiveIntensity = THREE.MathUtils.damp(item.material.emissiveIntensity, intensity, 4, delta);
      }
      this.renderer.render(this.scene, this.camera);
      this.frameTime += performance.now() - renderStart;
      this.renderedFrames++;
      this.onChange({ ...state, manual: this.manual, inspecting: Boolean(this.selected), equipment: active, speed: this.timeline.speed, flowMode, caption: this.titles.sample(state.elapsed, this.motion.matches) });
      if (now - this.lastNotification > 80 || now === 0) {
        this.container.dataset.stage = state.reveal > 0 ? 'reveal' : stages[state.stage].id;
        this.container.dataset.elapsed = state.elapsed.toFixed(2);
        this.container.dataset.route = routeProgress.toFixed(4);
        this.container.dataset.drawCalls = String(this.renderer.info.render.calls);
        this.container.dataset.triangles = String(this.renderer.info.render.triangles);
        this.container.dataset.geometries = String(this.renderer.info.memory.geometries);
        this.container.dataset.textures = String(this.renderer.info.memory.textures);
        this.container.dataset.renderMs = (this.frameTime / this.renderedFrames).toFixed(2);
        this.container.dataset.selectedEquipment = this.selected?.id ?? '';
        this.container.dataset.selectedEmission = String(this.selected?.material.emissiveIntensity ?? 0);
        this.container.dataset.cameraPosition = this.camera.position.toArray().map((value) => value.toFixed(2)).join(',');
        this.container.dataset.cameraTarget = (this.manual ? this.controls.target : this.director.target).toArray().map((value) => value.toFixed(2)).join(',');
        this.container.dataset.cameraCollision = this.director.space.collision(this.camera.position)?.id ?? '';
        this.container.dataset.cameraTransitioning = String(Boolean(this.focus));
        this.container.dataset.flowMode = flowMode;
        this.container.dataset.holding = String(state.holding);
        this.container.dataset.focusVisibility = this.focusLighting.visibility.value.toFixed(3);
        this.container.dataset.focusCenter = this.focusLighting.center.value.toArray().map((value) => value.toFixed(2)).join(',');
        this.lastNotification = now;
      }
    }
    this.frame = requestAnimationFrame(this.animate);
  };

  seek(time: number): void {
    this.selected = undefined;
    this.exitManual();
    this.timeline.seek(time);
  }

  seekStage(index: number): void {
    this.selected = undefined;
    this.exitManual();
    this.timeline.seekStage(index);
  }

  next(): void {
    const state = this.timeline.state;
    this.seekStage(state.stage + 1);
  }

  previous(): void {
    const state = this.timeline.state;
    this.seekStage(state.elapsed >= revealStart ? stages.length - 1 : Math.max(loopStartStage, state.stage - 1));
  }

  start(): void {
    this.exitManual();
    if (this.timeline.state.complete) this.timeline.restart();
    else this.timeline.playing = true;
  }

  restart(): void {
    this.selected = undefined;
    this.exitManual();
    this.timeline.restart();
  }

  toggle(): void {
    if (this.manual || this.timeline.state.complete) this.start();
    else this.timeline.playing = !this.timeline.playing;
  }

  toggleManual(): void {
    if (this.manual) { this.exitManual(); return; }
    this.timeline.playing = false;
    this.manual = true;
    this.controls.target.copy(this.director.target);
    this.controls.enabled = true;
    this.controls.update();
    this.renderer.domElement.tabIndex = 0;
    this.container.classList.add('is-manual');
  }

  private exitManual(): void {
    this.manual = false;
    this.focus = undefined;
    this.controls.enabled = false;
    this.selected = undefined;
    this.renderer.domElement.tabIndex = -1;
    this.container.classList.remove('is-manual');
  }

  cycleSpeed(): void { this.timeline.speed = this.timeline.speed === playbackSpeed ? playbackSpeed * 2 : this.timeline.speed === playbackSpeed * 2 ? playbackSpeed * 4 : playbackSpeed; }

  get inspectableEquipment(): readonly Equipment[] { return this.equipment; }

  inspect(id: string): void {
    if (!id) { this.selected = undefined; this.focus = undefined; return; }
    const equipment = this.equipment.find((item) => item.id === id);
    if (!equipment) throw new Error(`Unknown equipment selection: ${id}`);
    if (!this.manual) this.toggleManual();
    this.selected = equipment;
    const bounds = new THREE.Box3().setFromObject(equipment.group);
    const size = bounds.getSize(new THREE.Vector3()).length();
    const portraitScale = Math.max(1, 0.9 / this.camera.aspect);
    const directions = [new THREE.Vector3(0.7, 0.4, 1), new THREE.Vector3(-0.7, 0.4, -1), new THREE.Vector3(1, 0.8, -0.5)];
    if (equipment.id === 'data-hall') {
      const position = new THREE.Vector3(-27, 2.2, 4);
      this.focus = { path: this.director.space.path(this.camera.position, position, this.director.waypoints), target: new THREE.Vector3(-27, 1.8, 13) };
      return;
    }
    for (const direction of directions) {
      direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), equipment.group.rotation.y);
      const position = equipment.center.clone().addScaledVector(direction.normalize(), Math.max(4.5, size * 1.3) * portraitScale);
      if (this.director.space.collision(position)) continue;
      try {
        this.focus = { path: this.director.space.path(this.camera.position, position, this.director.waypoints), target: equipment.center.clone() };
        return;
      } catch (error) {
        if (!(error instanceof CameraPathError)) throw error;
      }
    }
    this.onError('A clear equipment-inspection view could not be reached. Use the journey controls to continue.');
  }

  private cancelFocus = (): void => { this.focus = undefined; };
  private pointerDown = (event: PointerEvent): void => { this.pointerStart.set(event.clientX, event.clientY); };
  private pointerUp = (event: PointerEvent): void => {
    if (!this.manual || this.pointerStart.distanceTo(new THREE.Vector2(event.clientX, event.clientY)) > 5) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const intersections = this.raycaster.intersectObjects(this.equipment.map((item) => item.group), true);
    if (!intersections.length) { this.selected = undefined; return; }
    let node: THREE.Object3D | null = intersections[0].object;
    while (node) {
      const equipment = this.equipment.find((item) => item.group === node);
      if (equipment) { this.inspect(equipment.id); return; }
      node = node.parent;
    }
  };
  private visibilityChanged = (): void => { this.lastTime = performance.now(); };
  private motionChanged = (): void => { if (this.motion.matches) this.timeline.playing = false; };
  private contextLost = (event: Event): void => {
    event.preventDefault();
    this.timeline.playing = false;
    cancelAnimationFrame(this.frame);
    this.onError('The 3D graphics context was interrupted. Reload the page to restore the experience.');
  };

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.visibilityObserver.disconnect();
    this.controls.dispose();
    this.controls.removeEventListener('start', this.cancelFocus);
    document.removeEventListener('visibilitychange', this.visibilityChanged);
    this.motion.removeEventListener('change', this.motionChanged);
    this.renderer.domElement.removeEventListener('pointerdown', this.pointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.pointerUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.contextLost);
    const materials = new Set<THREE.Material>();
    const geometries = new Set<THREE.BufferGeometry>();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Sprite) {
        geometries.add(object.geometry);
        if (object instanceof THREE.Mesh) {
          if (object instanceof THREE.InstancedMesh) object.dispose();
        }
        const values = Array.isArray(object.material) ? object.material : [object.material];
        values.forEach((material) => materials.add(material));
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    this.energy.dispose();
    this.environment.dispose();
    this.scene.clear();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.container.dataset.disposed = 'true';
    this.container.dataset.geometries = String(this.renderer.info.memory.geometries);
    this.container.dataset.textures = String(this.renderer.info.memory.textures);
  }
}
