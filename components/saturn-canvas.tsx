"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { suppressKnownThreeWarnings } from "@/lib/suppress-three-warnings";

interface Saturn3DProps {
  planetTexture: THREE.CanvasTexture | null;
}

function Saturn3D({ planetTexture }: Saturn3DProps) {
  const planetRef = useRef<THREE.Mesh>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const moonRef = useRef<THREE.Mesh>(null);

  // Frame tick updates using robust delta-addition
  useFrame((state, delta) => {
    const cappedDelta = Math.min(delta, 0.1);
    const elapsedTime = state.clock.getElapsedTime();

    if (planetRef.current) {
      // Smooth axial rotation
      planetRef.current.rotation.y += cappedDelta * 0.4;
    }
    if (ringsRef.current) {
      // Slowly spin the ring group
      ringsRef.current.rotation.z -= cappedDelta * 0.15;
    }
    if (moonRef.current) {
      // Orbit moon around Saturn
      const orbitRadius = 3.4;
      const speed = elapsedTime * 1.1;
      moonRef.current.position.x = Math.cos(speed) * orbitRadius;
      moonRef.current.position.z = Math.sin(speed) * orbitRadius;
      // Slight vertical tilt in orbit path
      moonRef.current.position.y = Math.sin(speed) * 0.4;
    }
  });

  return (
    <group rotation={[0.3, 0, -0.3]}> {/* Standard orbital tilt */}
      {/* Planet Sphere (Dynamic key triggers clean WebGL shader recompilation once texture loads) */}
      <mesh ref={planetRef} key={planetTexture ? "textured" : "untextured"}>
        <sphereGeometry args={[1.25, 24, 24]} />
        <meshStandardMaterial 
          map={planetTexture || undefined}
          color={planetTexture ? "#ffffff" : "#f4c542"}
          roughness={0.6}
          metalness={0.15}
        />
      </mesh>

      {/* Saturn rings (NASA authentic ice/beige dust concentric configuration) */}
      <group ref={ringsRef} rotation={[Math.PI / 2, 0, 0]}>
        {/* A Ring (Inner - light dusty beige) */}
        <mesh>
          <ringGeometry args={[1.5, 1.9, 48]} />
          <meshStandardMaterial 
            color="#ebd7bc" 
            side={THREE.DoubleSide} 
            transparent 
            opacity={0.25}
            roughness={0.6}
          />
        </mesh>
        
        {/* Cassini Division gap (1.9 to 2.05) */}

        {/* B Ring (Main - warm ivory ice) */}
        <mesh>
          <ringGeometry args={[2.05, 2.6, 48]} />
          <meshStandardMaterial 
            color="#f7edd3" 
            side={THREE.DoubleSide} 
            transparent 
            opacity={0.45}
            roughness={0.5}
          />
        </mesh>

        {/* C Ring (Outer - faint gray dust) */}
        <mesh>
          <ringGeometry args={[2.7, 3.1, 48]} />
          <meshStandardMaterial 
            color="#bda387" 
            side={THREE.DoubleSide} 
            transparent 
            opacity={0.15}
            roughness={0.7}
          />
        </mesh>
      </group>

      {/* Orbiting Satellite Moon */}
      <mesh ref={moonRef}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial 
          color="#d1d5db" 
          roughness={0.8}
        />
      </mesh>
    </group>
  );
}

interface SaturnCanvasProps {
  isPaused?: boolean;
}

export default function SaturnCanvas({ isPaused = false }: SaturnCanvasProps) {
  const [isTabVisible, setIsTabVisible] = useState(true);

  useEffect(() => {
    return suppressKnownThreeWarnings();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return;
    
    const handleVisibilityChange = () => {
      setIsTabVisible(document.visibilityState === "visible");
    };
    
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Generate texture synchronously on client mount using useMemo
  const planetTexture = useMemo(() => {
    if (typeof window === "undefined") return null;
    
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Saturn: Soft butterscotch gold with pale sand-tan atmospheric bands (Cassini)
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#cead73");
    grad.addColorStop(0.35, "#edd7a5");
    grad.addColorStop(0.5, "#faeac4");
    grad.addColorStop(0.68, "#cead73");
    grad.addColorStop(1, "#a88647");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Fine atmospheric bands
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.12})`;
      ctx.fillRect(0, Math.random() * 256, 512, Math.random() * 3 + 1);
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.06})`;
      ctx.fillRect(0, Math.random() * 256, 512, Math.random() * 3 + 1);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }, []);

  const shouldRender = isTabVisible && !isPaused;

  return (
    <div className="w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
      <Canvas 
        camera={{ position: [0, 0, 8.2], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "transparent", width: "100%", height: "100%" }}
        frameloop={shouldRender ? "always" : "never"}
      >
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 3, 3]} intensity={1.8} />
        <pointLight position={[-3, -3, -2]} intensity={0.6} />
        <Saturn3D planetTexture={planetTexture} />
      </Canvas>
    </div>
  );
}

