import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Block, HexPrism, Label, Rod, palette } from "./primitives";

const ARM = 3.2; // semilongitud del brazo
const DROP = 2.1; // largo de los cables
const PIVOT_Y = 3.8;

const GAIN = ["Testabilidad", "Flexibilidad", "Foco en el negocio"];
const COST = ["Más capas", "Más mapeos"];

function Pan({ side, items, color, reference, title }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const tilt = reference.current;
    // el brazo gira en Z: el extremo derecho sube cuando tilt > 0
    ref.current.position.set(
      side * ARM * Math.cos(tilt),
      PIVOT_Y + side * ARM * Math.sin(tilt) - DROP,
      0
    );
    ref.current.position.y += Math.sin(clock.elapsedTime * 1.2 + side) * 0.02;
  });
  return (
    <group ref={ref}>
      <HexPrism radius={1.15} height={0.12} color="#243069" emissiveIntensity={0.2} position-y={-0.06} edges edgeColor={color} />
      {items.map((label, i) => (
        <Block
          key={label}
          color={color}
          label={label}
          size={[1.9, 0.42, 0.6]}
          labelSize={0.16}
          position-y={0.27 + i * 0.46}
        />
      ))}
      <Rod from={[-1.0, 0, 0]} to={[0, DROP, 0]} color="#cfd6ff" radius={0.012} />
      <Rod from={[1.0, 0, 0]} to={[0, DROP, 0]} color="#cfd6ff" radius={0.012} />
      <Label position={[0, -0.5, 0]} size={0.24} color={color}>
        {title}
      </Label>
    </group>
  );
}

export function BalanceScene() {
  const beam = useRef();
  const tilt = useRef(0.12);

  useFrame(({ clock }) => {
    // se inclina hacia los beneficios (izquierda baja ⇒ rotación z positiva)
    tilt.current = 0.13 + Math.sin(clock.elapsedTime * 0.8) * 0.025;
    beam.current.rotation.z = tilt.current;
  });

  return (
    <group position-y={-0.1}>
      {/* poste */}
      <HexPrism radius={0.7} height={0.2} color="#243069" position-y={0.1} edges edgeColor={palette.port} />
      <mesh position-y={PIVOT_Y / 2}>
        <cylinderGeometry args={[0.1, 0.14, PIVOT_Y, 12]} />
        <meshStandardMaterial color="#cfd6ff" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* brazo */}
      <group ref={beam} position-y={PIVOT_Y}>
        <mesh>
          <boxGeometry args={[ARM * 2 + 0.3, 0.14, 0.2]} />
          <meshStandardMaterial color={palette.domain} emissive={palette.domain} emissiveIntensity={0.35} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.2, 20, 20]} />
          <meshStandardMaterial color="#fff2d6" emissive="#fff2d6" emissiveIntensity={0.6} />
        </mesh>
      </group>

      <Pan side={-1} items={GAIN} color={palette.ok} reference={tilt} title="Lo que ganas" />
      <Pan side={1} items={COST} color={palette.domain} reference={tilt} title="Lo que pagas" />

    </group>
  );
}
