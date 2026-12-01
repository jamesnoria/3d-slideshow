import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  Block,
  HexHub,
  Label,
  Rod,
  apothem,
  faceDir,
  palette,
  useWobble,
} from "./primitives";

const BASE_R = 1.5;
const APO = apothem(BASE_R);

// Caras del hexágono usadas como puertos: 3 a la izquierda (entrada) y 3 a la
// derecha (salida). Cada puerto se conecta con su adaptador.
const LEFT = [
  { k: 3, label: "API REST", pos: [-4.5, 2.1, -0.4] },
  { k: 4, label: "CLI", pos: [-4.5, 1.1, 0.2] },
  { k: 5, label: "Eventos", pos: [-4.5, 0.1, 0.8] },
];
const RIGHT = [
  { k: 2, label: "PostgreSQL", pos: [4.5, 2.1, -0.4] },
  { k: 1, label: "Email (SMTP)", pos: [4.5, 1.1, 0.2] },
  { k: 0, label: "API de pagos", pos: [4.5, 0.1, 0.8] },
];

const socket = (k) => {
  const [dx, dz] = faceDir(k);
  return [dx * (APO + 0.38), 0.24, dz * (APO + 0.38)];
};
const CENTER = [0, 0.9, 0];

// Una "petición" que cruza el hexágono: adaptador de entrada → dominio → adaptador de salida.
function Pulse({ from, to, offset }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const p = (clock.elapsedTime * 0.28 + offset) % 1;
    const seg = p < 0.5 ? p * 2 : (p - 0.5) * 2;
    const [a, b] = p < 0.5 ? [from, CENTER] : [CENTER, to];
    ref.current.position.set(
      a[0] + (b[0] - a[0]) * seg,
      a[1] + (b[1] - a[1]) * seg,
      a[2] + (b[2] - a[2]) * seg
    );
    ref.current.material.color.set(p < 0.5 ? palette.driving : palette.driven);
    ref.current.scale.setScalar(0.8 + Math.sin(p * Math.PI * 2) * 0.2);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.13, 16, 16]} />
      <meshBasicMaterial />
    </mesh>
  );
}

function Adapter({ item, color, side }) {
  const dir = side === "left" ? 1 : -1;
  const edge = [item.pos[0] + dir * 1.0, item.pos[1], item.pos[2]];
  return (
    <>
      <Block position={item.pos} color={color} label={item.label} size={[2.0, 0.64, 0.64]} />
      <Rod from={socket(item.k)} to={edge} color={color} radius={0.028} opacity={0.85} />
    </>
  );
}

export function PortsScene() {
  const rot = useRef();
  useWobble(rot, 0.18, 0.3);

  return (
    <group position-y={0.15}>
      <group ref={rot}>
        <HexHub
          baseRadius={BASE_R}
          coreRadius={0.82}
          coreHeight={1.0}
          portFaces={[0, 1, 2, 3, 4, 5]}
        />
        {LEFT.map((it) => (
          <Adapter key={it.label} item={it} color={palette.driving} side="left" />
        ))}
        {RIGHT.map((it) => (
          <Adapter key={it.label} item={it} color={palette.driven} side="right" />
        ))}
        {LEFT.map((it, i) => (
          <Pulse key={i} from={it.pos} to={RIGHT[i].pos} offset={i / 3} />
        ))}
      </group>

      <Label position={[0, 2.3, 0]} size={0.26} color={palette.domain}>
        Dominio
      </Label>
      <Label position={[-4.5, 3.2, 0]} size={0.2} color={palette.driving}>
        Adaptadores primarios (entrada)
      </Label>
      <Label position={[4.5, 3.2, 0]} size={0.2} color={palette.driven}>
        Adaptadores secundarios (salida)
      </Label>
      <Label position={[0, -0.05, 2.2]} size={0.18} color={palette.port}>
        Cada círculo cian es un puerto
      </Label>
    </group>
  );
}
