import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

const SHARD_COLORS = [
  '#10b981', // Alphabet Forest
  '#3b82f6', // Number Kingdom
  '#8b5cf6', // Maths Cave
  '#ec4899', // Colour Paradise
  '#22c55e', // Animal Jungle
  '#06b6d4', // Underwater
  '#f59e0b', // Grand Castle
];

function RotatingCrystal({ restoredCount = 7, shattered = false }: { restoredCount?: number; shattered?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.65;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={2.2} rotationIntensity={0.35} floatIntensity={0.65}>
        {/* Central Core */}
        <mesh>
          <octahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color={shattered ? '#94a3b8' : '#fef08a'}
            emissive={shattered ? '#334155' : '#f59e0b'}
            emissiveIntensity={shattered ? 0.25 : 0.75}
            roughness={0.15}
            metalness={0.35}
            transparent
            opacity={shattered ? 0.55 : 0.92}
          />
        </mesh>

        {/* 7 World Shards orbiting */}
        {SHARD_COLORS.map((col, idx) => {
          const angle = (idx / 7) * Math.PI * 2;
          const isRestored = !shattered && idx < restoredCount;
          const radius = shattered ? 2.5 : isRestored ? 1.55 : 2.15;
          const yOffset = shattered ? (idx % 2 === 0 ? 0.8 : -0.6) : Math.sin(angle * 2) * 0.3;

          return (
            <mesh
              key={col}
              position={[Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius]}
              scale={isRestored ? 1 : 0.72}
            >
              <octahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial
                color={isRestored ? col : '#cbd5e1'}
                emissive={isRestored ? col : '#475569'}
                emissiveIntensity={isRestored ? 0.85 : 0.15}
                roughness={0.2}
                metalness={0.4}
              />
            </mesh>
          );
        })}
      </Float>
      <Sparkles count={45} scale={5} size={3} speed={0.4} color="#fef08a" />
    </group>
  );
}

export const CrystalScene3D: React.FC<{
  restoredCount?: number;
  shattered?: boolean;
  heightClass?: string;
}> = ({ restoredCount = 7, shattered = false, heightClass = 'h-56' }) => {
  return (
    <div className={`w-full ${heightClass} pointer-events-none`}>
      <Canvas camera={{ position: [0, 0.5, 5.2], fov: 42 }}>
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 6, 5]} intensity={1.4} color="#fffbeb" />
        <pointLight position={[-4, -2, 3]} intensity={0.9} color="#38bdf8" />
        <RotatingCrystal restoredCount={restoredCount} shattered={shattered} />
      </Canvas>
    </div>
  );
};
