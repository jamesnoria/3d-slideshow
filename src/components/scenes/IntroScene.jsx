import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import { HexHub, Label, Rod, apothem, faceAngle, palette } from "./primitives";

const FACES = [0, 1, 2, 3, 4, 5];
const BASE_R = 1.7;
const SPOKE_LEN = 3.5;

function Orb({ k }) {
  const ref = useRef();
  const color = k % 2 === 0 ? palette.driving : palette.driven;
  useFrame(({ clock }) => {
    ref.current.position.y = 0.6 + Math.sin(clock.elapsedTime * 1.4 + k) * 0.18;
    ref.current.rotation.x = clock.elapsedTime * 0.8 + k;
    ref.current.rotation.y = clock.elapsedTime * 0.6;
  });
  return (
    <group rotation-y={faceAngle(k)}>
      <Rod
        from={[0, 0.24, apothem(BASE_R) + 0.4]}
        to={[0, 0.5, SPOKE_LEN - 0.35]}
        color={color}
        radius={0.022}
        opacity={0.8}
      />
      <mesh ref={ref} position-z={SPOKE_LEN}>
        {k % 3 === 0 ? (
          <octahedronGeometry args={[0.36]} />
        ) : k % 3 === 1 ? (
          <icosahedronGeometry args={[0.34]} />
        ) : (
          <boxGeometry args={[0.46, 0.46, 0.46]} />
        )}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.55}
          roughness={0.3}
          metalness={0.3}
        />
      </mesh>
    </group>
  );
}

export function IntroScene() {
  const spin = useRef();
  useFrame((_, dt) => {
    spin.current.rotation.y += dt * 0.2;
  });

  return (
    <group position-y={0.2}>
      <group ref={spin}>
        <HexHub baseRadius={BASE_R} portFaces={FACES} />
        {FACES.map((k) => (
          <Orb key={k} k={k} />
        ))}
      </group>
      <Sparkles count={60} scale={[9, 3.5, 9]} position-y={1.2} size={3} speed={0.35} color={palette.port} />
      <Label position={[0, 2.35, 0]} size={0.3} color={palette.domain}>
        Dominio
      </Label>
      <Label position={[0, 2.0, 0]} size={0.15} color={palette.dim}>
        el núcleo de tu negocio
      </Label>
    </group>
  );
}
