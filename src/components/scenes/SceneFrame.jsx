import { useLayoutEffect, useRef } from "react";
import { PerspectiveCamera } from "@react-three/drei";
import { HexFloor, clamp, useWindowAspect } from "./primitives";

/**
 * Marco común de todas las escenas: fondo, luces, cámara y suelo hexagonal.
 * `fit` reduce el contenido en pantallas estrechas para que siempre quepa.
 */
export function SceneFrame({ children }) {
  const camera = useRef();
  const aspect = useWindowAspect();
  const fit = clamp(aspect / 1.75, 0.5, 1.05);

  useLayoutEffect(() => {
    camera.current?.lookAt(0, 0.4, 0);
  }, []);

  return (
    <>
      <color attach="background" args={["#0c1128"]} />
      <PerspectiveCamera
        ref={camera}
        makeDefault
        position={[0, 4.2, 14.5]}
        fov={36}
        near={0.5}
        far={60}
      />
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 8, 6]} intensity={0.85} />
      <pointLight position={[-6, 3, 4]} intensity={9} color="#a78bfa" distance={20} />
      <pointLight position={[6, 2, 3]} intensity={7} color="#5eead4" distance={20} />
      <HexFloor />
      <group scale={fit}>{children}</group>
    </>
  );
}
