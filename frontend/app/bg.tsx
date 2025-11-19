"use client"

import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Points, PointMaterial } from '@react-three/drei'
import * as THREE from 'three'

function createPoints(count: number, radius: number) {
  const points = new Float32Array(count * 3);
  const spherical = new THREE.Spherical();
  const vec = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    spherical.set(
      radius * (0.75 + Math.random() * 0.25),
      Math.random() * Math.PI,
      Math.random() * Math.PI * 2
    );
    vec.setFromSpherical(spherical);
    points[i * 3] = vec.x;
    points[i * 3 + 1] = vec.y;
    points[i * 3 + 2] = vec.z;
  }
  return points;
}

function Particles() {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => createPoints(5000, 1.2), []);

  useFrame((state, delta) => {
    ref.current.rotation.x += delta * 0.05;
    ref.current.rotation.y += delta * 0.07;
    
    const { pointer } = state;
    ref.current.rotation.y = THREE.MathUtils.lerp(
      ref.current.rotation.y,
      pointer.x * Math.PI * 0.1,
      0.05
    );
    ref.current.rotation.x = THREE.MathUtils.lerp(
      ref.current.rotation.x,
      -pointer.y * Math.PI * 0.1,
      0.05
    );
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="hsl(var(--primary))"
        size={0.01}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </Points>
  );
}

export default function ParticleBackground() {
  return (
    <Canvas
      camera={{ position: [0, 0, 1.5], fov: 45 }}
      dpr={[1, 2]}
    >
      <Particles />
    </Canvas>
  );
}