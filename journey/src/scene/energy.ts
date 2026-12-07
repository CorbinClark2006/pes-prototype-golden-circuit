import * as THREE from 'three';
import type { ElectricalRoute } from './route';
import type { RenderQuality } from './quality';
import { roundedCurve } from './route';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { equipmentPositions, equipmentYaw } from './layout';

export class EnergyPath {
  readonly group = new THREE.Group();
  private readonly core: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private readonly particles: THREE.InstancedMesh;
  private readonly light = new THREE.PointLight(0xffda49, 4, 5, 2);
  private readonly glow: THREE.Sprite;
  private readonly uniforms = { head: { value: 0 } };
  private readonly matrix = new THREE.Matrix4();
  private readonly point = new THREE.Vector3();
  private readonly field: THREE.Group;
  private readonly fieldMaterial = new THREE.MeshBasicMaterial({ color: 0xd2ae36, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });

  constructor(private readonly route: ElectricalRoute, quality: RenderQuality) {
    const vertexShader = `
      varying float vAlong;
      void main() {
        vAlong = uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    for (const [radius, opacity, internal] of [[0.048, 0.9, false], [0.1, 0.08, false], [0.03, 0.55, true]] as const) {
      const material = new THREE.ShaderMaterial({
        uniforms: { ...this.uniforms, strength: { value: opacity } },
        vertexShader,
        fragmentShader: `
          uniform float head;
          uniform float strength;
          uniform float cutaway;
          varying float vAlong;
          void main() {
            float trail = exp(-max(head - vAlong, 0.0) * 170.0) * step(vAlong, head);
            float energized = smoothstep(vAlong - 0.003, vAlong + 0.003, head);
            vec3 gold = vec3(0.824, 0.682, 0.212);
            vec3 color = mix(gold * (0.25 + 0.55 * energized), vec3(1.0, 0.9, 0.45), trail);
            float dash = mix(1.0, step(0.35, fract(vAlong * 900.0)), cutaway);
            gl_FragColor = vec4(color, strength * (0.55 + trail * 0.45) * dash);
          }
        `,
        transparent: true, depthWrite: false, depthTest: !internal, blending: THREE.AdditiveBlending,
      });
      material.uniforms.cutaway = { value: internal ? 1 : 0 };
      const parts = route.runs.filter((run) => internal ? run.kind === 'internal' : run.kind === 'cable' || run.kind === 'bus').map((run) => {
        const curve = roundedCurve(run.points.map((point) => new THREE.Vector3(...point)));
        const segments = Math.max(8, Math.ceil((run.end - run.start) * quality.routeSegments));
        const geometry = new THREE.TubeGeometry(curve, segments, radius, 6, false);
        const uv = geometry.getAttribute('uv');
        for (let i = 0; i < uv.count; i++) uv.setX(i, THREE.MathUtils.lerp(run.start, run.end, uv.getX(i)));
        return geometry;
      });
      const geometry = mergeGeometries(parts);
      parts.forEach((part) => part.dispose());
      if (!geometry) throw new Error('The authored electrical route could not be assembled.');
      this.group.add(new THREE.Mesh(geometry, material));
    }
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffef99 }));
    this.particles = new THREE.InstancedMesh(new THREE.SphereGeometry(0.037, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd64b }), 22);
    this.particles.count = quality.particleCount;
    this.particles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.particles.frustumCulled = false;
    this.group.add(this.core, this.particles, this.light);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Unable to create the energy glow texture.');
    const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255,235,130,0.9)');
    gradient.addColorStop(0.18, 'rgba(255,207,54,0.35)');
    gradient.addColorStop(1, 'rgba(210,174,54,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 64, 64);
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.glow.scale.set(0.95, 0.95, 1);
    this.group.add(this.glow);
    this.field = new THREE.Group();
    this.field.position.set(...equipmentPositions.transformer);
    this.field.rotation.y = equipmentYaw.transformer ?? 0;
    for (const x of [-0.5, 0.5]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.018, 6, 40), this.fieldMaterial);
      ring.position.set(x, 1.65, 0.05); ring.rotation.y = Math.PI / 2;
      this.field.add(ring);
    }
    this.group.add(this.field);
    this.update(0);
  }

  setParticleCount(count: number): void { this.particles.count = count; }

  update(progress: number, elapsed = 0): THREE.Vector3 {
    this.uniforms.head.value = progress;
    this.core.position.copy(this.route.curve.getPointAt(progress));
    const activeRun = this.route.runs.find((run) => progress >= run.start && progress <= run.end);
    const magnetic = activeRun?.kind === 'magnetic';
    const internal = activeRun?.kind === 'internal';
    this.core.visible = !magnetic;
    this.glow.visible = !magnetic;
    this.particles.visible = !magnetic;
    this.core.material.depthTest = !internal;
    this.glow.material.depthTest = !internal;
    this.fieldMaterial.opacity = magnetic ? 0.25 : 0;
    this.field.scale.setScalar(magnetic ? 1 + Math.sin(elapsed * 2) * 0.025 : 1);
    for (let i = 0; i < this.particles.count; i++) {
      const offset = (i - elapsed * 8 % this.particles.count + this.particles.count) % this.particles.count;
      const t = Math.max(0, progress - (offset + 1) * 0.0007);
      const visible = !this.route.runs.some((run) => run.kind === 'magnetic' && t >= run.start && t <= run.end);
      this.point.copy(this.route.curve.getPointAt(t));
      const scale = visible ? 1 - i / (this.particles.count + 3) : 0;
      this.matrix.makeScale(scale, scale, scale).setPosition(this.point);
      this.particles.setMatrixAt(i, this.matrix);
    }
    this.particles.instanceMatrix.needsUpdate = true;
    this.light.position.copy(this.core.position).add(new THREE.Vector3(0, 0.14, 0.2));
    this.glow.position.copy(this.core.position);
    return this.core.position;
  }

  dispose(): void { this.glow.material.map?.dispose(); }
}
