'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

function DataPoints() {
  const pointsRef = useRef<THREE.Points>(null);

  const particles = useMemo(() => {
    const count = 150;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = 2.2 + Math.random() * 0.2;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      colors[i * 3] = 0.3;
      colors[i * 3 + 1] = 0.6;
      colors[i * 3 + 2] = 1;
    }

    return { positions, colors };
  }, []);

  useFrame(() => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.0005;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
          args={[particles.positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particles.colors.length / 3}
          array={particles.colors}
          itemSize={3}
          args={[particles.colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.015} vertexColors transparent opacity={0.6} />
    </points>
  );
}

function RotatingGlobe() {
  const meshRef = useRef<THREE.Mesh>(null);
  const wireframeRef = useRef<THREE.Mesh>(null);

  const globeTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // Ocean background with more vibrant blues
      const gradient = ctx.createRadialGradient(1024, 512, 0, 1024, 512, 1024);
      gradient.addColorStop(0, '#0c4a6e');
      gradient.addColorStop(0.5, '#0369a1');
      gradient.addColorStop(1, '#082f49');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Continents with realistic colors
      ctx.fillStyle = '#16a34a';
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 1.5;

      // Americas
      ctx.beginPath();
      ctx.moveTo(250, 150);
      ctx.quadraticCurveTo(230, 250, 270, 400);
      ctx.quadraticCurveTo(300, 350, 290, 200);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Europe/Africa
      ctx.beginPath();
      ctx.moveTo(600, 140);
      ctx.quadraticCurveTo(620, 250, 610, 420);
      ctx.quadraticCurveTo(580, 390, 590, 180);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Asia
      ctx.beginPath();
      ctx.moveTo(700, 120);
      ctx.quadraticCurveTo(850, 180, 900, 240);
      ctx.quadraticCurveTo(800, 280, 680, 200);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Australia
      ctx.beginPath();
      ctx.arc(850, 380, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // City lights
      ctx.fillStyle = '#fbbf24';
      ctx.shadowBlur = 8;
      ctx.shadowColor = '#fbbf24';
      for (let i = 0; i < 80; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle connection lines
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 0.5;
      ctx.globalAlpha = 0.3;
      ctx.shadowBlur = 0;

      for (let i = 0; i < 15; i++) {
        const startX = Math.random() * canvas.width;
        const startY = Math.random() * canvas.height;
        const endX = startX + (Math.random() - 0.5) * 200;
        const endY = startY + (Math.random() - 0.5) * 100;

        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo(
          startX + (endX - startX) / 2,
          startY + (endY - startY) / 2 - 50,
          endX,
          endY
        );
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    }

    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
    }
    if (wireframeRef.current) {
      wireframeRef.current.rotation.y -= 0.001;
    }
  });

  return (
    <group>
      {/* Main globe */}
      <Sphere ref={meshRef} args={[2, 64, 64]}>
        <meshPhongMaterial
          map={globeTexture}
          emissive="#0369a1"
          emissiveIntensity={0.1}
          specular={new THREE.Color('#38bdf8')}
          shininess={30}
        />
      </Sphere>

      {/* Subtle wireframe overlay */}
      <Sphere ref={wireframeRef} args={[2.05, 32, 32]}>
        <meshBasicMaterial
          color="#38bdf8"
          wireframe
          transparent
          opacity={0.15}
        />
      </Sphere>

      {/* Atmosphere glow */}
      <Sphere args={[2.2, 64, 64]}>
        <meshPhongMaterial
          color="#0ea5e9"
          transparent
          opacity={0.12}
          side={THREE.BackSide}
          emissive="#0ea5e9"
          emissiveIntensity={0.15}
        />
      </Sphere>

      {/* Data orbital ring */}
      <mesh rotation={[Math.PI / 2.5, 0, 0]}>
        <torusGeometry args={[2.8, 0.015, 4, 100]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.5} />
      </mesh>

      {/* Additional subtle ring */}
      <mesh rotation={[Math.PI / 1.8, Math.PI / 4, 0]}>
        <torusGeometry args={[2.6, 0.008, 2, 80]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

export default function Globe() {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-10, -10, -10]} intensity={0.4} color="#38bdf8" />
        <pointLight position={[0, 10, 5]} intensity={0.6} color="#0ea5e9" />

        <Stars radius={100} depth={50} count={2000} factor={3} saturation={0} fade speed={1} />
        <RotatingGlobe />
        <DataPoints />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.4}
        />
      </Canvas>
    </div>
  );
}