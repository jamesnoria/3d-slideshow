import { useEffect, useState } from "react";
import { slides } from "../data/slides";

const Arrow = ({ direction, onClick, label }) => (
  <button className="nav-btn" onClick={onClick} aria-label={label}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d={
          direction === "prev"
            ? "M6.75 15.75L3 12m0 0l3.75-3.75M3 12h18"
            : "M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
        }
      />
    </svg>
  </button>
);

export const Overlay = ({ slide, moving, onPrev, onNext, onSelect }) => {
  const [displaySlide, setDisplaySlide] = useState(slide);
  const [visible, setVisible] = useState(false);

  // Entrada inicial.
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 1000);
    return () => clearTimeout(t);
  }, []);

  // El texto se oculta mientras vuela la cámara y reaparece al llegar.
  useEffect(() => {
    if (moving) {
      setVisible(false);
      return;
    }
    const t = setTimeout(() => {
      setDisplaySlide(slide);
      setVisible(true);
    }, 400);
    return () => clearTimeout(t);
  }, [moving, slide]);

  const current = slides[displaySlide];

  return (
    <div className={`overlay ${visible ? "" : "overlay--hidden"}`}>
      <header className="overlay__top">
        <div className="brand">
          <svg viewBox="0 0 24 24" className="brand__logo" aria-hidden="true">
            <path
              d="M12 2 21 7v10l-9 5-9-5V7z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M12 8 16 10.3v3.4L12 16 8 13.7v-3.4z" fill="currentColor" />
          </svg>
          <span>Puertos &amp; Adaptadores</span>
        </div>
        <div className="counter">
          {String(displaySlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
        </div>
      </header>

      <div className="overlay__sides">
        <Arrow direction="prev" onClick={onPrev} label="Slide anterior" />
        <Arrow direction="next" onClick={onNext} label="Slide siguiente" />
      </div>

      <footer className="overlay__bottom">
        <h1>{current.name}</h1>
        <p className="description">{current.description}</p>
        <div className="stats">
          {current.stats.map((stat) => (
            <div className="stat" key={stat.value}>
              <p className="stat__value">{stat.value}</p>
              <p className="stat__label">{stat.label}</p>
            </div>
          ))}
        </div>
        <nav className="dots" aria-label="Slides">
          {slides.map((s, i) => (
            <button
              key={s.id}
              className={`dot ${i === slide ? "dot--active" : ""}`}
              onClick={() => onSelect(i)}
              aria-label={`Ir a: ${s.name}`}
            />
          ))}
        </nav>
      </footer>
    </div>
  );
};
