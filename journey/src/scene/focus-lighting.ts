import * as THREE from 'three';

export function loopVisibility(time: number, duration: number): number {
  const fade = 0.8;
  return THREE.MathUtils.smoothstep(Math.min(time, duration - time), 0, fade);
}

export class FocusLighting {
  readonly center = { value: new THREE.Vector3() };
  readonly radius = { value: new THREE.Vector2(3, 9) };
  readonly visibility = { value: 1 };

  apply(root: THREE.Object3D): void {
    const materials = new Set<THREE.Material>();
    root.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.Sprite) {
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
      }
    });
    for (const material of materials) {
      material.onBeforeCompile = (shader) => {
        shader.uniforms.focusCenter = this.center;
        shader.uniforms.focusRadius = this.radius;
        shader.uniforms.focusVisibility = this.visibility;
        shader.vertexShader = `varying vec3 focusViewPosition;\n${shader.vertexShader}`;
        if (shader.vertexShader.includes('#include <project_vertex>')) {
          shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nfocusViewPosition = mvPosition.xyz;');
        } else {
          shader.vertexShader = shader.vertexShader.replace('gl_Position =', 'focusViewPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;\ngl_Position =');
        }
        shader.fragmentShader = `uniform vec3 focusCenter;
uniform vec2 focusRadius;
uniform float focusVisibility;
varying vec3 focusViewPosition;\n${shader.fragmentShader}`;
        const fade = `
          float focusDistance = distance(focusViewPosition, (viewMatrix * vec4(focusCenter, 1.0)).xyz);
          float focusFade = 1.0 - smoothstep(focusRadius.x, focusRadius.y, focusDistance);
          gl_FragColor.rgb *= focusFade * focusVisibility;
        `;
        shader.fragmentShader = shader.fragmentShader.replace(/}\s*$/, `${fade}\n}`);
      };
      material.customProgramCacheKey = () => 'pes-pulse-focus-v1';
      material.needsUpdate = true;
    }
  }
}
