import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Block, Label, palette } from "./primitives";

// Nodo 0 = lógica de negocio; el resto son detalles técnicos con los que
// termina enredada.
const NODES = [
  { label: "Lógica de negocio", base: [0, 1.0, 0], color: palette.domain, size: [2.3, 0.7, 0.7] },
  { label: "Base de datos", base: [-3.4, 2.0, -0.6], color: palette.danger },
  { label: "Framework web", base: [3.4, 2.0, 0.2], color: palette.danger },
  { label: "API externa", base: [-3.1, 0.2, 1.2], color: palette.danger },
  { label: "Email", base: [3.0, 0.1, 1.4], color: palette.danger },
  { label: "UI", base: [0.2, 2.7, -1.2], color: palette.danger },
];

const PAIRS = [];
for (let a = 0; a < NODES.length; a++)
  for (let b = a + 1; b < NODES.length; b++) PAIRS.push([a, b]);

export function ProblemScene() {
  const groups = useRef([]);
  const geometry = useRef();
  const positions = useMemo(() => new Float32Array(PAIRS.length * 6), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    NODES.forEach((n, i) => {
      const g = groups.current[i];
      if (!g) return;
      const amp = i === 0 ? 0.08 : 0.22;
      g.position.set(
        n.base[0] + Math.sin(t * (0.9 + i * 0.13) + i) * amp,
        n.base[1] + Math.sin(t * (1.1 + i * 0.07) + i * 2) * amp,
        n.base[2] + Math.cos(t * (0.8 + i * 0.1) + i * 3) * amp
      );
      g.rotation.z = Math.sin(t * 1.3 + i) * 0.05;
    });
    PAIRS.forEach(([a, b], i) => {
      groups.current[a]?.position.toArray(positions, i * 6);
      groups.current[b]?.position.toArray(positions, i * 6 + 3);
    });
    if (geometry.current) geometry.current.attributes.position.needsUpdate = true;
  });

  return (
    <group position-y={0.2}>
      <lineSegments frustumCulled={false}>
        <bufferGeometry ref={geometry}>
          <bufferAttribute
            attach="attributes-position"
            count={PAIRS.length * 2}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={palette.danger} transparent opacity={0.75} />
      </lineSegments>

      {NODES.map((n, i) => (
        <group key={n.label} ref={(el) => (groups.current[i] = el)} position={n.base}>
          <Block
            size={n.size ?? [1.9, 0.62, 0.62]}
            color={n.color}
            label={n.label}
            labelSize={i === 0 ? 0.23 : 0.19}
          />
        </group>
      ))}

      <pointLight position={[0, 2, 3]} intensity={10} color={palette.danger} distance={9} />
      <Label position={[0, 3.7, 0]} size={0.28} color={palette.danger}>
        Todo depende de todo
      </Label>
    </group>
  );
}
