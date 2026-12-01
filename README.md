# Arquitectura Hexagonal · Showcase 3D

Slideshow 3D interactivo en español sobre la **arquitectura hexagonal (puertos y adaptadores)**, hecho con React Three Fiber.
Inspirado en [tesla-3d-showcase](https://github.com/pakagronglb/tesla-3d-showcase) (tutorial de Wawa Sensei), pero sin modelos externos: toda la geometría es procedural.

## Slides
1. Arquitectura Hexagonal: la idea general
2. El problema: el acoplamiento
3. El dominio al centro (regla de dependencia)
4. Puertos y adaptadores
5. Intercambiable y testeable (producción ↔ tests)
6. ¿Vale la pena? (beneficios vs. costo)

## Uso
```bash
npm install
npm run dev      # desarrollo
npm run build    # producción
```
Navegación: flechas del overlay, puntos inferiores o teclado (← → / espacio).
Pensado para desktop.

## Estructura
- `src/data/slides.js`: textos de cada slide
- `src/components/Experience.jsx`: mundo principal, portales `RenderTexture` y vuelo de cámara
- `src/components/scenes/`: una escena 3D por slide (+ `primitives.jsx` con hexágonos, bloques y suelo)

## Créditos
Tipografía [Inter](https://github.com/rsms/inter) (SIL OFL 1.1), vía `@fontsource/inter`.
