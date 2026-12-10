import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const DUST_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  varying float vAlpha;
  uniform float uTime;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * 0.45 + aPhase) * 0.25;
    pos.y += cos(uTime * 0.35 + aPhase * 1.3) * 0.22;
    vAlpha = 0.22 + 0.38 * (0.5 + 0.5 * sin(uTime * 1.1 + aPhase));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = min(14.0, aSize * (95.0 / max(1.0, -mvPosition.z)));
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const DUST_FRAG = /* glsl */ `
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.2);
    gl_FragColor = vec4(1.0, 0.91, 0.72, soft * vAlpha);
  }
`;

export function DustMotes3D({ scrollProgressRef }: { scrollProgressRef: React.MutableRefObject<number> }) {
  const groupRef = useRef<THREE.Group>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const geometry = useMemo(() => {
    const count = 140;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      // Cluster motes gently along diagonal sunbeam corridor
      const t = Math.random();
      positions[i * 3] = (t - 0.5) * 9.5 + (Math.random() - 0.5) * 3.0;
      positions[i * 3 + 1] = (0.5 - t) * 7.5 + (Math.random() - 0.5) * 3.0;
      positions[i * 3 + 2] = 2.0 - Math.random() * 11.0;
      sizes[i] = 0.8 + Math.random() * 1.8;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return geo;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    uniforms.uTime.value = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        scrollProgressRef.current * 0.65,
        dt * 2.5
      );
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry}>
        <shaderMaterial
          vertexShader={DUST_VERT}
          fragmentShader={DUST_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
