"use client";

import { Canvas } from '@react-three/fiber';
import { useGLTF, Preload } from '@react-three/drei';
import { Suspense } from 'react';

function Model({ tabState }: { tabState: string }) {
  // Pulls your 3D asset efficiently with native Next.js static cache headers
  const { scene } = useGLTF('/models/spidey.glb');

  const getCoordinates = () => {
    switch (tabState) {
      case 'projects':
        // Hanging upside down at the top center
        return { pos: [0, 2.0, 0], rot: [0, Math.PI, Math.PI] };
      case 'about':
        // Perched in the lower left corner
        return { pos: [-1.8, -1.2, 0], rot: [0, Math.PI / 4, 0] };
      case 'home':
      default:
        // Positioned cleanly on the right hand side
        return { pos: [1.6, -0.6, 0], rot: [0, -Math.PI / 4, 0] };
    }
  };

  const transform = getCoordinates();

  return (
    <primitive 
      object={scene} 
      scale={1.5} 
      position={transform.pos} 
      rotation={transform.rot}
      // CSS transition interpolation handles the fluid translation movement perfectly
      style={{ transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)' }} 
    />
  );
}

export default function SpideyScene({ activeTab }: { activeTab: string }) {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none z-0">
      {/* frameloop="demand" stops the canvas loop when inactive to preserve mobile processors */}
      <Canvas 
        frameloop="demand"
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} />
        <Suspense fallback={null}>
          <Model tabState={activeTab} />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  );
}