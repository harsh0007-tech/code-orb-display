import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { Group, Points } from "three";

const PARTICLE_COUNT = 76;

function makeParticlePositions() {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  let seed = 41;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const radius = 4 + random() * 7;
    const angle = random() * Math.PI * 2;
    const height = (random() - 0.5) * 9;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(angle) * radius - 4;
  }

  return positions;
}

function Crystal({
  position,
  size,
  color,
  speed,
  opacity = 0.18,
}: {
  position: [number, number, number];
  size: number;
  color: string;
  speed: number;
  opacity?: number;
}) {
  const crystal = useRef<Group>(null);

  useFrame((_, delta) => {
    if (!crystal.current) return;
    crystal.current.rotation.y += delta * speed;
    crystal.current.rotation.x += delta * speed * 0.42;
  });

  return (
    <group ref={crystal} position={position}>
      <mesh>
        <icosahedronGeometry args={[size, 0]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={opacity} depthWrite={false} />
      </mesh>
      <mesh rotation={[0.35, 0.55, 0]} scale={0.52}>
        <octahedronGeometry args={[size, 0]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={opacity * 0.68} depthWrite={false} />
      </mesh>
    </group>
  );
}

function SceneContents() {
  const drift = useRef<Group>(null);
  const particles = useRef<Points>(null);
  const positions = useMemo(makeParticlePositions, []);
  const pointer = useRef({ x: 0, y: 0 });
  const { viewport, invalidate } = useThree();
  const isCompact = viewport.width < 7;
  const desktopSize = Math.min(viewport.width, viewport.height);
  const size = isCompact ? Math.min(viewport.width, viewport.height) * 0.2 : desktopSize;
  const sideOffset = isCompact ? viewport.width * 0.46 : viewport.width * 0.4;
  const verticalOffset = isCompact ? viewport.height * 0.31 : viewport.height * 0.32;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const frameRequest = window.setInterval(() => {
      if (!document.hidden) invalidate();
    }, 1000 / 30);
    const updatePointer = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", updatePointer, { passive: true });
    return () => {
      window.clearInterval(frameRequest);
      window.removeEventListener("pointermove", updatePointer);
    };
  }, [invalidate]);

  useFrame((state, delta) => {
    if (drift.current) {
      drift.current.rotation.y += delta * 0.012;
      drift.current.rotation.x +=
        (pointer.current.y * 0.018 - drift.current.rotation.x) * delta * 0.35;
      drift.current.rotation.z +=
        (-pointer.current.x * 0.012 - drift.current.rotation.z) * delta * 0.35;
      drift.current.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.08;
    }
    if (particles.current) {
      particles.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.035;
    }
  });

  return (
    <>
      <group ref={drift}>
        <Crystal
          position={[-sideOffset, verticalOffset, -2]}
          size={size * 0.11}
          color="#00d4ff"
          speed={0.1}
          opacity={isCompact ? 0.08 : 0.16}
        />
        <Crystal
          position={[sideOffset, -verticalOffset, -3]}
          size={size * 0.09}
          color="#ba5aed"
          speed={-0.08}
          opacity={isCompact ? 0.07 : 0.14}
        />
        {!isCompact && (
          <Crystal
            position={[sideOffset * 0.42, verticalOffset * 1.35, -4]}
            size={size * 0.065}
            color="#65e9ff"
            speed={0.12}
            opacity={0.11}
          />
        )}
      </group>
      <points ref={particles}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#b9f4ff"
          size={0.035}
          sizeAttenuation
          transparent
          opacity={0.52}
          depthWrite={false}
        />
      </points>
    </>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function Portfolio3DScene() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <SceneErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 11], fov: 50, near: 0.5, far: 40 }}
          dpr={[1, 1.25]}
          frameloop="demand"
          gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
          fallback={null}
        >
          <SceneContents />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}