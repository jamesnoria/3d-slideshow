import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { HexPrism, HexRing, Label, faceAngle, palette, useWobble } from "./primitives";

const TIERS = [
  { name: "Dominio", color: palette.domain, y: 1.75 },
  { name: "Casos de uso", color: palette.port, y: 1.05 },
  { name: "Infraestructura", color: palette.driving, y: 0.35 },
];

// Flechas de dependencia: viajan del exterior hacia el núcleo.
function Arrow({ k }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const p = (clock.elapsedTime * 0.45 + k / 6) % 1;
    ref.current.position.z = 3.5 - p * 1.7;
    ref.current.scale.setScalar(Math.sin(p * Math.PI));
  });
  return (
    <group rotation-y={faceAngle(k)}>
      <mesh ref={ref} position-y={0.95} rotation-x={-Math.PI / 2}>
        <coneGeometry args={[0.16, 0.42, 16]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.8} />
      </mesh>
    </group>
  );
}

export function DomainScene() {
  const rot = useRef();
  useWobble(rot, 0.5, 0.35);

  return (
    <group position-y={0.2} position-x={-0.9}>
      <group ref={rot}>
        <HexRing outer={3.1} inner={2.05} height={0.3} color={palette.driving} position-y={0.15} />
        <HexRing outer={2.05} inner={1.15} height={0.7} color={palette.port} position-y={0.35} />
        <HexPrism
          radius={1.15}
          height={1.4}
          color={palette.domain}
          emissiveIntensity={0.2}
          position-y={0.7}
          edges
          edgeColor="#fff2d6"
        />
        <HexPrism
          radius={0.6}
          height={0.06}
          color="#fff6e0"
          emissiveIntensity={0.9}
          position-y={1.42}
        />
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <Arrow key={k} k={k} />
        ))}
      </group>

      {/* Leyenda fuera del grupo que gira, para que siempre mire al frente */}
      {TIERS.map((t) => (
        <group key={t.name}>
          <mesh position={[3.9, t.y, 0]}>
            <sphereGeometry args={[0.1, 16, 16]} />
            <meshStandardMaterial color={t.color} emissive={t.color} emissiveIntensity={1} />
          </mesh>
          <Label position={[4.15, t.y, 0]} anchorX="left" size={0.24} color={t.color}>
            {t.name}
          </Label>
        </group>
      ))}
      <Label position={[0, 3.1, 0]} size={0.2} color={palette.dim}>
        Las flechas muestran hacia dónde apunta cada dependencia
      </Label>
    </group>
  );
}
