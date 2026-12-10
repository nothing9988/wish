import { useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DustMotes3D } from "./DustMotes3D";
import { Confetti3D, type Confetti3DHandle } from "./Confetti3D";

interface Scene3DProps {
  confettiRef: React.RefObject<Confetti3DHandle | null>;
  scrollProgressRef: React.MutableRefObject<number>;
  avoidLowerTextRef: React.MutableRefObject<boolean>;
}

function CameraRig({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerRef.current.x = nx * 0.2;
      pointerRef.current.y = -ny * 0.14;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(0.05, delta);
    const targetZ = 8.4 - scrollProgressRef.current * 0.9;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, pointerRef.current.x, dt * 2.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, pointerRef.current.y, dt * 2.5);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, dt * 2.5);
    state.camera.lookAt(0, 0, -1);
  });

  return null;
}

export function Scene3D({ confettiRef, scrollProgressRef, avoidLowerTextRef }: Scene3DProps) {
  return (
    <div className="canvas-layer" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 8.4], fov: 48, near: 0.1, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      >
        <ambientLight intensity={1.15} color="#ffe9cc" />
        <directionalLight position={[5, 8, 6]} intensity={3.8} color="#ffdfa8" />
        <directionalLight position={[-5, 2, 4]} intensity={1.8} color="#ffb5c8" />
        <pointLight position={[0, 1.5, 3]} intensity={2.0} color="#fff0d4" distance={15} />

        <CameraRig scrollProgressRef={scrollProgressRef} />
        <DustMotes3D scrollProgressRef={scrollProgressRef} />
        <Confetti3D ref={confettiRef} avoidLowerTextRef={avoidLowerTextRef} />
      </Canvas>
    </div>
  );
}
