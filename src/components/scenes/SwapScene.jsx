import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Block, HexHub, Label, Rod, apothem, palette, smooth } from "./primitives";

const BASE_R = 1.4;
const APO = apothem(BASE_R);
const REST_X = 3.7;
const PARK_Y = 3.0;
const PERIOD = 9;

// 0 = producción, 1 = tests. Transiciones suaves de 1 s.
const modeWeight = (t) => {
  const c = t % PERIOD;
  if (c < 3.5) return 0;
  if (c < 4.5) return smooth(c - 3.5);
  if (c < 8) return 1;
  return 1 - smooth(c - 8);
};

// Un adaptador que entra (w → 1) o sale (w → 0) del puerto.
function Swappable({ side, label, color, appearsInTest }) {
  const ref = useRef();
  const x = side * REST_X;
  useFrame(({ clock }) => {
    const w = modeWeight(clock.elapsedTime);
    const presence = appearsInTest ? w : 1 - w;
    const g = ref.current;
    g.position.set(x, 0.55 + (1 - presence) * (PARK_Y - 0.55), 0);
    g.scale.setScalar(Math.max(presence, 0.0001));
    g.visible = presence > 0.01;
  });
  return (
    <group ref={ref}>
      <Block color={color} label={label} size={[2.3, 0.7, 0.7]} labelSize={0.21} />
    </group>
  );
}

export function SwapScene() {
  const [test, setTest] = useState(false);
  const lastTest = useRef(false);

  useFrame(({ clock }) => {
    const isTest = modeWeight(clock.elapsedTime) > 0.5;
    if (isTest !== lastTest.current) {
      lastTest.current = isTest;
      setTest(isTest);
    }
  });

  return (
    <group position-y={0.15}>
      <HexHub
        baseRadius={BASE_R}
        coreRadius={0.8}
        coreHeight={1.0}
        portFaces={[1, 4]}
      />

      {/* conexiones puerto → adaptador (siempre presentes: el puerto no cambia) */}
      <Rod from={[APO + 0.38, 0.24, 0]} to={[REST_X - 1.15, 0.24, 0]} color={palette.port} radius={0.03} />
      <Rod from={[-APO - 0.38, 0.24, 0]} to={[-REST_X + 1.15, 0.24, 0]} color={palette.port} radius={0.03} />

      {/* lado izquierdo: quién invoca */}
      <Swappable side={-1} label="API REST" color={palette.driving} appearsInTest={false} />
      <Swappable side={-1} label="Test unitario" color={palette.ok} appearsInTest />
      {/* lado derecho: infraestructura */}
      <Swappable side={1} label="PostgreSQL" color={palette.driven} appearsInTest={false} />
      <Swappable side={1} label="Repo en memoria" color={palette.ok} appearsInTest />

      <Label position={[0, 2.2, 0]} size={0.24} color={palette.domain}>
        El dominio no cambia
      </Label>
      <Label
        position={[0, -0.05, 2.4]}
        size={0.26}
        color={test ? palette.ok : palette.driven}
      >
        {test ? "Entorno de tests" : "Entorno de producción"}
      </Label>
    </group>
  );
}
