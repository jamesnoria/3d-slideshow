import { useCallback, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Experience } from "./components/Experience";
import { Overlay } from "./components/Overlay";
import { slides } from "./data/slides";

function App() {
  const [slide, setSlide] = useState(0);
  const [moving, setMoving] = useState(false);

  // Ignora la navegación mientras la cámara está en vuelo.
  const goTo = useCallback(
    (index) => {
      if (moving || index === slide) return;
      setSlide(index);
      setMoving(true);
    },
    [moving, slide]
  );
  const next = useCallback(() => goTo((slide + 1) % slides.length), [goTo, slide]);
  const prev = useCallback(() => goTo((slide - 1 + slides.length) % slides.length), [goTo, slide]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  return (
    <>
      <Overlay slide={slide} moving={moving} onPrev={prev} onNext={next} onSelect={goTo} />
      <Canvas shadows camera={{ position: [0, 0, 5], fov: 30 }}>
        <color attach="background" args={["#070a18"]} />
        <Experience slide={slide} moving={moving} onMovingChange={setMoving} />
      </Canvas>
    </>
  );
}

export default App;
