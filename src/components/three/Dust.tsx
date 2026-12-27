"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { COLORS, fogUniforms, glowTexture, seeded } from "./shared";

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
      blending: THREE.AdditiveBlending,
      uniforms: {
        ...fogUniforms, uCam: { value: 0 }, uMap: { value: glowTexture() },
        uColor: { value: new THREE.Color("#6f8dff") }, uScale: { value: 1 },
      },
      vertexShader: /* glsl */ `
        uniform float uCam, uScale; varying float vA;
        void main() {
          vec3 p = position;
          p.z = uCam - mod(uCam - p.z, ${DEPTH.toFixed(1)});
          vec4 mv = viewMatrix * vec4(p, 1.0);
          float d = -mv.z;
          vA = smoothstep(1.0, 6.0, d) * (1.0 - smoothstep(30.0, ${DEPTH.toFixed(1)}, d));
          gl_PointSize = uScale * 90.0 / max(d, 1.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap; uniform vec3 uColor; varying float vA;
        void main() { gl_FragColor = vec4(uColor, texture2D(uMap, gl_PointCoord).a * vA * 0.8);
          #include <colorspace_fragment>
        }`,
    });
    return { geometry, material };
  }, [count]);

  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);
  const haze = useRef<THREE.Group>(null);
  const ahead = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, viewport }) => {
    // A soft light far behind whichever exhibit is in view.
    haze.current?.position.copy(camera.position).addScaledVector(camera.getWorldDirection(ahead), 70);
    material.uniforms.uCam.value = camera.position.z;
    material.uniforms.uScale.value = viewport.dpr;
  });
  return (
    <>
      <group ref={haze}>
        <sprite scale={[95, 75, 1]} position={[-6, 6, 0]} renderOrder={-2} raycast={() => null}>
          <spriteMaterial map={glowTexture()} color="#2c4bff" transparent opacity={0.3} fog={false} depthWrite={false} depthTest={false} />
        </sprite>
        <sprite scale={[70, 70, 1]} position={[16, -12, 0]} renderOrder={-1} raycast={() => null}>
          <spriteMaterial map={glowTexture()} color="#7a3dff" transparent opacity={0.26} fog={false} depthWrite={false} depthTest={false} />
        </sprite>
      </group>
      <points geometry={geometry} material={material} frustumCulled={false} raycast={() => null} />
    </>
  );
}
