"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { fogUniforms, dotTexture, seeded } from "./shared";

const DEPTH = 60;

/** Faint particles that wrap around the camera. They make its forward travel readable. */
export function Dust({ count }: { count: number }) {
  const { geometry, material } = useMemo(() => {
    const random = seeded(11);
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = 5 + random() * 24;
      pos.set([Math.cos(angle) * radius, Math.sin(angle) * radius * 0.7, random() * DEPTH], i * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...fogUniforms, uCam: { value: 0 }, uMap: { value: dotTexture() },
        uColor: { value: new THREE.Color("#8b867a") }, uScale: { value: 1 },
      },
      vertexShader: /* glsl */ `
        uniform float uCam, uScale; varying float vA;
        void main() {
          vec3 p = position;
          p.z = uCam - mod(uCam - p.z, ${DEPTH.toFixed(1)});
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float d = -mv.z;
          vA = smoothstep(1.0, 6.0, d) * (1.0 - smoothstep(30.0, ${DEPTH.toFixed(1)}, d));
          gl_PointSize = uScale * 44.0 / max(d, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap; uniform vec3 uColor; varying float vA;
        void main() { gl_FragColor = vec4(uColor, texture2D(uMap, gl_PointCoord).a * vA * 0.55);
          #include <colorspace_fragment>
        }`,
    });
    return { geometry, material };
  }, [count]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  useFrame(({ camera, viewport }) => {
    material.uniforms.uCam.value = camera.position.z;
    material.uniforms.uScale.value = viewport.dpr;
  });
  return <points geometry={geometry} material={material} frustumCulled={false} raycast={() => null} />;
}
