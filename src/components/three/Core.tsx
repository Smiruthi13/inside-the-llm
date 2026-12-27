"use client";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { stage } from "@/lib/stage";
import { COLORS, glowTexture } from "./shared";

/** The luminous object that stands for the model itself. */
export function Core({ radius = 1.1 }: { radius?: number }) {
  const group = useRef<THREE.Group>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uA: { value: new THREE.Color(COLORS.cyan) },
          uB: { value: new THREE.Color(COLORS.violet) },
          uC: { value: new THREE.Color("#101c5c") },
        },
        vertexShader: /* glsl */ `
          uniform float uTime; varying vec3 vN, vV, vP;
          void main() {
            vP = position;
            float w = sin(position.x * 3.0 + uTime) * sin(position.y * 4.0 - uTime * .7) * sin(position.z * 3.0 + uTime * .5);
            vec4 mv = modelViewMatrix * vec4(position + normal * w * .06, 1.0);
            vN = normalMatrix * normal; vV = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uA, uB, uC; uniform float uTime; varying vec3 vN, vV, vP;
          void main() {
            float f = 1.0 - max(dot(normalize(vN), normalize(vV)), 0.0);
            float band = .5 + .5 * sin(vP.y * 5.0 + sin(vP.x * 4.0 + uTime * .6) * 1.4 + uTime * .4);
            vec3 c = mix(uC, uB, band * .75);
            c = mix(c, uA, pow(f, 1.8));
            gl_FragColor = vec4(c + uA * pow(f, 5.0) * .7, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  useFrame((_, dt) => {
    if (stage.reduced) return;
    material.uniforms.uTime.value += Math.min(dt, 0.05);
    if (group.current) group.current.rotation.y += dt * 0.12;
  });
  return (
    <group ref={group}>
      <mesh material={material} raycast={() => null}>
        <icosahedronGeometry args={[radius, 12]} />
      </mesh>
      <sprite scale={radius * 7.5} raycast={() => null}>
        <spriteMaterial map={glowTexture()} color={COLORS.blue} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}
