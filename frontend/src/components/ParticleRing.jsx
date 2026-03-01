import { Component, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere } from "@react-three/drei";
import { pointsInner, pointsOuter } from "./particleUtils";

class ParticleRingErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const ParticleRingCanvas = ({ particleColor, palette }) => {
  return (
    <Canvas
      camera={{ position: [10, -7.5, -5] }}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
      }}
    >
      <OrbitControls maxDistance={20} minDistance={10} />
      <directionalLight />
      <pointLight position={[-30, 0, -30]} power={10.0} />
      {palette && palette.map((color, i) => (
        <pointLight key={i} position={[Math.cos((i / palette.length) * Math.PI * 2) * 20, Math.sin((i / palette.length) * Math.PI * 2) * 20, 5]} color={color} intensity={2} />
      ))}
      <PointCircle particleColor={particleColor} palette={palette} />
    </Canvas>
  );
};

const PointCircle = ({ particleColor, palette }) => {
  const ref = useRef(null);

  useFrame(({ clock }) => {
    if (ref.current?.rotation) {
      ref.current.rotation.z = clock.getElapsedTime() * 0.05;
    }
  });

  const resolveColor = (point) => {
    if (palette) return palette[(point.idx * 3 + 7) % palette.length];
    return particleColor ?? point.color;
  };

  return (
    <group ref={ref}>
      {pointsInner.map((point) => (
        <Point key={point.idx} position={point.position} color={resolveColor(point)} glow={!!palette} />
      ))}
      {pointsOuter.map((point) => (
        <Point key={point.idx} position={point.position} color={resolveColor(point)} glow={!!palette} />
      ))}
    </group>
  );
};

const Point = ({ position, color, glow }) => {
  return (
    <Sphere position={position} args={[0.1, 10, 10]}>
      <meshStandardMaterial
        emissive={color}
        emissiveIntensity={glow ? 1.2 : 0.5}
        roughness={0.3}
        color={color}
      />
    </Sphere>
  );
};

const ParticleRing = (props) => (
  <ParticleRingErrorBoundary>
    <ParticleRingCanvas {...props} />
  </ParticleRingErrorBoundary>
);

export default ParticleRing;
