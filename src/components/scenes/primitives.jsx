import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Edges, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";

export const FONT = `${import.meta.env.BASE_URL}fonts/inter-latin-700-normal.woff`;

export const palette = {
  domain: "#ffb454",
  port: "#5eead4",
  driving: "#a78bfa",
  driven: "#f472b6",
  danger: "#fb7185",
  ok: "#86efac",
  ink: "#eef1ff",
  dim: "#8b95c9",
  panel: "#0e1329",
};

/* ---------- utilidades ---------- */

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const smooth = (x) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** Ángulo (rad) de la cara k de un hexágono con vértice hacia +z. */
export const faceAngle = (k) => THREE.MathUtils.degToRad(30 + 60 * k);
/** Dirección unitaria (x, z) de la cara k. */
export const faceDir = (k) => [Math.sin(faceAngle(k)), Math.cos(faceAngle(k))];
/** Apotema de un hexágono regular de radio R. */
export const apothem = (R) => R * Math.cos(Math.PI / 6);

export function useWindowAspect() {
  const [aspect, setAspect] = useState(() => window.innerWidth / window.innerHeight);
  useEffect(() => {
    const onResize = () => setAspect(window.innerWidth / window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return aspect;
}

export function useWobble(ref, amplitude = 0.3, speed = 0.4, phase = 0) {
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(clock.elapsedTime * speed + phase) * amplitude;
    }
  });
}

/* ---------- texto ---------- */

export function Label({
  children,
  position = [0, 0, 0],
  size = 0.22,
  color = palette.ink,
  maxWidth = 4,
  anchorX = "center",
}) {
  return (
    <Billboard position={position}>
      <Text
        font={FONT}
        fontSize={size}
        color={color}
        anchorX={anchorX}
        anchorY="middle"
        maxWidth={maxWidth}
        textAlign={anchorX === "center" ? "center" : "left"}
        outlineWidth={size * 0.08}
        outlineColor="#04060f"
      >
        {children}
      </Text>
    </Billboard>
  );
}

/* ---------- formas ---------- */

/** Prisma hexagonal vertical (eje Y, vértice hacia +z, caras planas hacia ±x). */
export function HexPrism({
  radius = 1,
  height = 0.5,
  color = "#ffffff",
  emissiveIntensity = 0.1,
  opacity = 1,
  edges = false,
  edgeColor,
  roughness = 0.45,
  metalness = 0.2,
  children,
  ...props
}) {
  return (
    <mesh {...props}>
      <cylinderGeometry args={[radius, radius, height, 6]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        roughness={roughness}
        metalness={metalness}
        transparent={opacity < 1}
        opacity={opacity}
      />
      {edges && <Edges color={edgeColor ?? color} />}
      {children}
    </mesh>
  );
}

const hexPoints = (R) =>
  Array.from({ length: 6 }, (_, k) => {
    const t = (k * Math.PI) / 3;
    return new THREE.Vector2(R * Math.sin(t), -R * Math.cos(t));
  });

/** Anillo hexagonal (anillo con hueco), misma orientación que HexPrism. */
export function HexRing({
  outer,
  inner,
  height = 0.3,
  color = "#ffffff",
  emissiveIntensity = 0.1,
  edges = true,
  ...props
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape(hexPoints(outer));
    shape.holes.push(new THREE.Path(hexPoints(inner)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -height / 2, 0);
    return g;
  }, [outer, inner, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} {...props}>
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={emissiveIntensity}
        roughness={0.45}
        metalness={0.2}
      />
      {edges && <Edges color={color} />}
    </mesh>
  );
}

/** Bloque redondeado con texto en la cara frontal (un adaptador, un nodo…). */
export function Block({
  size = [2, 0.64, 0.64],
  color,
  label,
  labelSize = 0.2,
  textColor = "#0a0e1f",
  ...props
}) {
  return (
    <group {...props}>
      <RoundedBox args={size} radius={0.09} smoothness={3}>
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.1}
          roughness={0.45}
          metalness={0.15}
        />
      </RoundedBox>
      <Text
        font={FONT}
        position={[0, 0, size[2] / 2 + 0.012]}
        fontSize={labelSize}
        color={textColor}
        anchorX="center"
        anchorY="middle"
        maxWidth={size[0] - 0.2}
      >
        {label}
      </Text>
    </group>
  );
}

const Y_AXIS = new THREE.Vector3(0, 1, 0);

/** Varilla fina entre dos puntos (cables, conexiones). */
export function Rod({ from, to, radius = 0.025, color = palette.port, opacity = 1 }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(Y_AXIS, dir.clone().normalize()),
      length: dir.length(),
    };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, length, 8]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.9}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

/* ---------- el hexágono ---------- */

/**
 * Hexágono de referencia: plataforma + núcleo (dominio) + puertos opcionales
 * en las caras indicadas. Las caras se numeran 0..5 (ver `faceAngle`).
 */
export function HexHub({
  baseRadius = 1.7,
  coreRadius = 0.95,
  coreHeight = 1.1,
  coreColor = palette.domain,
  portFaces = [],
  portColor = palette.port,
  children,
}) {
  const plate = 0.14;
  const apo = apothem(baseRadius);
  return (
    <group>
      <HexPrism
        radius={baseRadius}
        height={plate}
        color="#1a2250"
        emissiveIntensity={0.15}
        position-y={plate / 2}
        edges
        edgeColor={palette.port}
      />
      <HexPrism
        radius={coreRadius}
        height={coreHeight}
        color={coreColor}
        emissiveIntensity={0.18}
        position-y={plate + coreHeight / 2}
        edges
        edgeColor="#fff2d6"
      />
      <HexPrism
        radius={coreRadius * 0.55}
        height={0.06}
        color="#fff6e0"
        emissiveIntensity={0.9}
        position-y={plate + coreHeight + 0.02}
      />
      {portFaces.map((k) => (
        <group key={k} rotation-y={faceAngle(k)}>
          <mesh position={[0, 0.24, apo]} rotation-x={Math.PI / 2}>
            <cylinderGeometry args={[0.17, 0.17, 0.36, 24]} />
            <meshStandardMaterial
              color={portColor}
              emissive={portColor}
              emissiveIntensity={0.55}
              roughness={0.3}
            />
          </mesh>
          <mesh position={[0, 0.24, apo + 0.19]}>
            <torusGeometry args={[0.2, 0.03, 12, 32]} />
            <meshStandardMaterial color="#ffffff" emissive={portColor} emissiveIntensity={1} />
          </mesh>
        </group>
      ))}
      {children}
    </group>
  );
}

/* ---------- suelo de hexágonos ---------- */

export function HexFloor({ rings = 5, size = 0.62, y = -0.5, color = "#5a49e0" }) {
  const ref = useRef();
  const tiles = useMemo(() => {
    const list = [];
    for (let q = -rings; q <= rings; q++) {
      for (let r = -rings; r <= rings; r++) {
        if (Math.abs(q + r) > rings) continue;
        const x = Math.sqrt(3) * size * (q + r / 2);
        const z = 1.5 * size * r;
        list.push({ x, z, d: Math.hypot(x, z) });
      }
    }
    return list;
  }, [rings, size]);

  const maxD = useMemo(() => Math.max(...tiles.map((t) => t.d)), [tiles]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const base = new THREE.Color(color);
    const dark = new THREE.Color("#0b1030");
    tiles.forEach((t, i) => {
      const f = Math.pow(THREE.MathUtils.clamp(1 - t.d / maxD, 0, 1), 0.8);
      ref.current.setColorAt(i, dark.clone().lerp(base, f * 0.42));
    });
    ref.current.instanceColor.needsUpdate = true;
  }, [tiles, maxD, color]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    tiles.forEach((tile, i) => {
      const wave = Math.sin(t * 1.4 - tile.d * 1.3) * 0.5 + 0.5;
      dummy.position.set(tile.x, y + wave * 0.1, tile.z);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[null, null, tiles.length]} frustumCulled={false}>
      <cylinderGeometry args={[size * 0.93, size * 0.93, 0.2, 6]} />
      <meshStandardMaterial color="#ffffff" roughness={0.6} metalness={0.3} />
    </instancedMesh>
  );
}
