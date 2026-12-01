import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { MathUtils } from "three";
import {
  CameraControls,
  Grid,
  MeshDistortMaterial,
  RenderTexture,
  Stars,
} from "@react-three/drei";
import { slides } from "../data/slides";
import { sceneComponents } from "./scenes";
import { SceneFrame } from "./scenes/SceneFrame";

const SLIDE_DISTANCE = 1;
const DOLLY_DISTANCE = 10;

// La cámara principal reposa a 5 unidades de cada pantalla con fov 30. Se calcula
// el tamaño del plano a partir de eso, y no con `useThree().viewport`, porque
// ese valor depende de la posición actual de la cámara y crece al viajar a
// slides lejanos.
const REST_DISTANCE = 5;
const REST_FOV = 30;

const useScreenSize = () => {
  const size = useThree((state) => state.size);
  return useMemo(() => {
    const height = 2 * REST_DISTANCE * Math.tan(MathUtils.degToRad(REST_FOV) / 2);
    return { width: (height * size.width) / size.height, height };
  }, [size.width, size.height]);
};

// Pantalla de un slide: un plano que muestra la escena 3D renderizada.
const SlideScreen = ({ position, width, height, live, children }) => (
  <mesh position={position}>
    <planeGeometry args={[width, height]} />
    <meshBasicMaterial toneMapped={false}>
      <RenderTexture attach="map" frames={live ? Infinity : 1}>
        {children}
      </RenderTexture>
    </meshBasicMaterial>
  </mesh>
);

const shapeGeometry = {
  sphere: <sphereGeometry args={[1, 64, 64]} />,
  box: <boxGeometry args={[1.4, 1.4, 1.4, 16, 16, 16]} />,
  dodecahedron: <dodecahedronGeometry args={[1.1, 6]} />,
  torus: <torusKnotGeometry args={[0.7, 0.26, 160, 24]} />,
  octahedron: <octahedronGeometry args={[1.2, 8]} />,
  icosahedron: <icosahedronGeometry args={[1.1, 10]} />,
};

/**
 * Vuelo de cámara entre slides: sube y retrocede, cruza hacia la siguiente
 * y se acerca a la nueva pantalla. Avisa cuando empieza y termina.
 */
const CameraHandler = ({ slide, onMovingChange }) => {
  const viewport = useScreenSize();
  const controls = useRef();
  const lastSlide = useRef(0);
  const step = viewport.width + SLIDE_DISTANCE;

  const moveToSlide = async () => {
    const c = controls.current;
    try {
      await c.setLookAt(lastSlide.current * step, 3, DOLLY_DISTANCE, lastSlide.current * step, 0, 0, true);
      await c.setLookAt((slide + 1) * step, 1, DOLLY_DISTANCE, slide * step, 0, 0, true);
      await c.setLookAt(slide * step, 0, REST_DISTANCE, slide * step, 0, 0, true);
    } finally {
      onMovingChange(false);
    }
  };

  // Reencuadra al cambiar el tamaño de la ventana.
  useEffect(() => {
    const t = setTimeout(() => {
      controls.current?.setLookAt(slide * step, 0, REST_DISTANCE, slide * step, 0, 0);
    }, 200);
    return () => clearTimeout(t);
  }, [viewport]);

  useEffect(() => {
    if (lastSlide.current === slide) return;
    moveToSlide();
    lastSlide.current = slide;
  }, [slide]);

  return (
    <CameraControls
      ref={controls}
      touches={{ one: 0, two: 0, three: 0 }}
      mouseButtons={{ left: 0, middle: 0, right: 0, wheel: 0 }}
    />
  );
};

export const Experience = ({ slide, moving, onMovingChange }) => {
  const viewport = useScreenSize();
  const step = viewport.width + SLIDE_DISTANCE;

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 8, 6]} intensity={1.2} />
      <pointLight position={[-6, 4, 6]} intensity={30} color="#a78bfa" />
      <CameraHandler slide={slide} onMovingChange={onMovingChange} />
      <Stars radius={70} depth={40} count={1800} factor={4} fade speed={1} />

      {/* Formas flotantes sobre cada pantalla */}
      <group>
        {slides.map((s, i) => (
          <mesh key={s.id} position={[i * step, viewport.height / 2 + 1.5, 0]}>
            {shapeGeometry[s.shape]}
            <MeshDistortMaterial color={s.mainColor} speed={3} roughness={0.25} metalness={0.2} />
          </mesh>
        ))}
      </group>

      <Grid
        position-y={-viewport.height / 2}
        sectionSize={1}
        sectionColor="#7c5cff"
        sectionThickness={1}
        cellSize={0.5}
        cellColor="#2b3566"
        cellThickness={0.6}
        infiniteGrid
        fadeDistance={50}
        fadeStrength={5}
      />

      {/* Cada slide es una escena 3D renderizada sobre un plano */}
      {slides.map((s, i) => {
        const Scene = sceneComponents[i];
        // Solo se renderizan en vivo la pantalla actual y, mientras vuela la
        // cámara, todas las demás.
        const live = moving || i === slide;
        return (
          <SlideScreen
            key={s.id}
            position={[i * step, 0, 0]}
            width={viewport.width}
            height={viewport.height}
            live={live}
          >
            <SceneFrame>
              <Scene />
            </SceneFrame>
          </SlideScreen>
        );
      })}
    </>
  );
};
