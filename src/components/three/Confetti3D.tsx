import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { celebrationAudio } from "../../audio/celebrationAudio";

export interface Confetti3DHandle {
  launchOpeningBurst: () => void;
  launchLoopPop: (cannonIndex: number) => void;
  launchSoftShower: () => void;
  launchFinaleCelebration: () => void;
}

interface Confetti3DProps {
  avoidLowerTextRef: React.MutableRefObject<boolean>;
}

const MAX_CONFETTI = 660;

interface FoilPiece {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  vrz: number;
  scaleX: number;
  scaleY: number;
  swayPhase: number;
  swayFreq: number;
  life: number;
  decay: number;
  gravity: number;
}

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

const FOIL_COLORS = [
  "#f9d976", // Bright Champagne Gold
  "#fff3da", // Warm Ivory Pearl
  "#ff8fb5", // Rose Pink Foil
  "#e69956", // Copper Bronze
  "#ffb382", // Warm Peach
  "#ff638c", // Festive Berry Rose
  "#dfd0ff", // Soft Lilac Shimmer
];

export const Confetti3D = forwardRef<Confetti3DHandle, Confetti3DProps>(
  ({ avoidLowerTextRef }, ref) => {
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);
    const pendingTimers = useRef<number[]>([]);

    const geometry = useMemo(() => {
      const geo = new THREE.PlaneGeometry(0.11, 0.22, 1, 3);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i += 1) {
        const y = pos.getY(i);
        pos.setZ(i, Math.sin(y * 14) * 0.024);
      }
      geo.computeVertexNormals();
      return geo;
    }, []);

    const poolRef = useRef<FoilPiece[]>([]);
    useMemo(() => {
      const pieces: FoilPiece[] = [];
      for (let i = 0; i < MAX_CONFETTI; i += 1) {
        pieces.push({
          active: false,
          x: 0,
          y: -20,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          rx: 0,
          ry: 0,
          rz: 0,
          vrx: 0,
          vry: 0,
          vrz: 0,
          scaleX: 1,
          scaleY: 1,
          swayPhase: 0,
          swayFreq: 3,
          life: 0,
          decay: 0.12,
          gravity: 1.6,
        });
      }
      poolRef.current = pieces;
    }, []);

    function spawnPiece(opts: {
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      gravity?: number;
      decay?: number;
      ribbon?: boolean;
    }): void {
      const pool = poolRef.current;
      const mesh = meshRef.current;
      for (let i = 0; i < pool.length; i += 1) {
        const p = pool[i];
        if (!p.active) {
          p.active = true;
          p.x = opts.x;
          p.y = opts.y;
          p.z = opts.z;
          p.vx = opts.vx;
          p.vy = opts.vy;
          p.vz = opts.vz;
          p.rx = rand(0, Math.PI * 2);
          p.ry = rand(0, Math.PI * 2);
          p.rz = rand(0, Math.PI * 2);
          p.vrx = rand(-8, 8);
          p.vry = rand(-9, 9);
          p.vrz = rand(-6, 6);
          p.scaleX = opts.ribbon ? rand(0.55, 0.9) : rand(0.8, 1.35);
          p.scaleY = opts.ribbon ? rand(1.7, 2.9) : rand(0.75, 1.25);
          p.swayPhase = rand(0, Math.PI * 2);
          p.swayFreq = rand(2.6, 5.4);
          p.life = 1;
          p.decay = opts.decay ?? rand(0.085, 0.145);
          p.gravity = opts.gravity ?? rand(1.3, 2.05);

          if (mesh) {
            const hex = FOIL_COLORS[i % FOIL_COLORS.length];
            mesh.setColorAt(i, new THREE.Color(hex));
            if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
          }
          return;
        }
      }
    }

    function burstFoilCannon(
      originX: number,
      originY: number,
      originZ: number,
      count: number,
      vxBias = 0,
      vyMin = 2.6,
      vyMax = 7.4
    ): void {
      for (let i = 0; i < count; i += 1) {
        const spreadAngle = rand(0, Math.PI * 2);
        const speedOut = rand(1.1, 5.8);
        const isRibbon = i % 3 === 0;
        spawnPiece({
          x: originX + rand(-0.3, 0.3),
          y: originY + rand(-0.25, 0.25),
          z: originZ + rand(-0.35, 0.35),
          vx: Math.cos(spreadAngle) * speedOut + vxBias,
          vy: rand(vyMin, vyMax),
          vz: Math.sin(spreadAngle) * speedOut * 0.78,
          ribbon: isRibbon,
        });
      }
    }

    function spawnTopRain(count: number): void {
      for (let i = 0; i < count; i += 1) {
        spawnPiece({
          x: rand(-3.4, 3.4),
          y: rand(3.2, 5.4),
          z: rand(-1.8, 2.2),
          vx: rand(-0.7, 0.7),
          vy: rand(-1.6, -0.3),
          vz: rand(-0.4, 0.4),
          gravity: rand(0.75, 1.25),
          decay: rand(0.08, 0.13),
          ribbon: i % 3 === 0,
        });
      }
    }

    useEffect(() => {
      return () => {
        pendingTimers.current.forEach((id) => window.clearTimeout(id));
        pendingTimers.current = [];
      };
    }, []);

    useImperativeHandle(ref, () => ({
      launchOpeningBurst() {
        celebrationAudio.playMidnightCheer();
        // Wave 1: Huge Center Midnight Eruption
        burstFoilCannon(0, -0.3, 0.7, 210, 0, 2.8, 7.8);

        // Wave 2: Dual Crossing Side Cannons
        const t1 = window.setTimeout(() => {
          celebrationAudio.playSinglePopper(1);
          burstFoilCannon(-1.8, -1.6, 0.4, 95, 1.6, 4.2, 8.2);
          burstFoilCannon(1.8, -1.6, 0.4, 95, -1.6, 4.2, 8.2);
        }, 220);

        // Wave 3 & 4: Abundant Overhead Confetti Rain
        const t2 = window.setTimeout(() => spawnTopRain(150), 560);
        const t3 = window.setTimeout(() => spawnTopRain(110), 1250);
        pendingTimers.current.push(t1, t2, t3);
      },

      launchLoopPop(cannonIndex: number) {
        celebrationAudio.playSinglePopper(cannonIndex);
        const slot = ((cannonIndex % 4) + 4) % 4;
        if (slot === 0) {
          burstFoilCannon(-1.75, -1.35, 0.35, 78, 1.35, 3.9, 7.2);
        } else if (slot === 1) {
          burstFoilCannon(1.75, -1.35, 0.35, 78, -1.35, 3.9, 7.2);
        } else if (slot === 2) {
          burstFoilCannon(-1.25, 2.25, 0.25, 68, 0.75, 1.1, 3.2);
        } else {
          burstFoilCannon(1.25, 2.25, 0.25, 68, -0.75, 1.1, 3.2);
        }
      },

      launchSoftShower() {
        celebrationAudio.playSoftPop();
        spawnTopRain(75);
      },

      launchFinaleCelebration() {
        celebrationAudio.playFinaleCheer();
        burstFoilCannon(-1.5, -1.1, 0.4, 110, 1.2, 3.4, 7.6);
        burstFoilCannon(1.5, -1.1, 0.4, 110, -1.2, 3.4, 7.6);
        const t1 = window.setTimeout(() => {
          burstFoilCannon(0, 0.1, 0.9, 140, 0, 2.6, 7.2);
          spawnTopRain(120);
        }, 320);
        pendingTimers.current.push(t1);
      },
    }));

    useFrame((_, delta) => {
      const dt = Math.min(0.045, delta);
      const frameFactor = dt * 60;
      const mesh = meshRef.current;
      if (!mesh) return;

      const pool = poolRef.current;
      const clampLower = avoidLowerTextRef.current;

      for (let i = 0; i < pool.length; i += 1) {
        const p = pool[i];
        if (!p.active) {
          dummy.position.set(0, -50, 0);
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          continue;
        }

        const drag = Math.pow(0.954, frameFactor);
        p.vx *= drag;
        p.vz *= drag;
        p.vy = p.vy * Math.pow(0.966, frameFactor) - p.gravity * dt;

        p.swayPhase += p.swayFreq * dt;
        const flutter = Math.sin(p.swayPhase) * 1.05 * dt;

        p.x += p.vx * dt + flutter;
        p.y += p.vy * dt;
        p.z += p.vz * dt;

        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        p.rz += p.vrz * dt;
        p.life -= p.decay * dt;

        if (p.life <= 0 || p.y < -5.2) {
          p.active = false;
          dummy.scale.setScalar(0);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          continue;
        }

        const lowerFade =
          clampLower && p.y < -1.0 ? Math.max(0, 1 - (-1.0 - p.y) / 1.8) : 1;
        const fadeScale = Math.min(1, p.life * 2.4) * lowerFade;

        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.rx, p.ry, p.rz);
        dummy.scale.set(p.scaleX * fadeScale, p.scaleY * fadeScale, fadeScale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
    });

    return (
      <instancedMesh
        ref={meshRef}
        args={[geometry, undefined, MAX_CONFETTI]}
        frustumCulled={false}
      >
        <meshStandardMaterial
          metalness={0.82}
          roughness={0.22}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    );
  }
);
