# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Qué es

Slideshow 3D en español sobre arquitectura hexagonal (puertos y adaptadores), con React Three Fiber + Vite. Inspirado en `pakagronglb/tesla-3d-showcase`, pero toda la geometría es procedural (sin `.glb`) y no depende de red en runtime (fuente Inter local en `public/fonts`, sin `Environment` remoto). Está pensado solo para desktop; no se optimiza para móvil.

## Comandos

```bash
npm install
npm run dev       # vite dev server
npm run build     # build de producción a dist/
npm run preview
```

No hay linter ni tests configurados. Las versiones de `three`, `@react-three/fiber` (8.13.3) y `@react-three/drei` (9.75.0) están fijadas a propósito: el patrón `RenderTexture` + `CameraControls` depende de ellas.

## Arquitectura

Cada slide es una **escena 3D independiente renderizada en un `RenderTexture` sobre un plano** dentro de un "mundo" principal. La cámara principal vuela entre los planos.

- `src/App.jsx` es dueño del estado (`slide`, `moving`). `goTo` ignora la navegación mientras `moving` es true; `moving` vuelve a false cuando termina el vuelo de cámara. El overlay se oculta mientras `moving` y reaparece al llegar. Los props pasan a `Experience` dentro del `Canvas` (el contexto de React no cruza el reconciler de R3F, los props sí).
- `src/components/Experience.jsx`: mundo principal (planos `SlideScreen`, formas flotantes con `MeshDistortMaterial`, `Grid`, `Stars`) y `CameraHandler` (vuelo en 3 pasos con `setLookAt`). Solo la slide activa se renderiza en vivo (`frames={Infinity}`); el resto renderiza 1 frame, salvo durante el vuelo, cuando todas están en vivo.
- `src/data/slides.js`: textos y estadísticas del overlay. **El índice de cada slide debe coincidir con el de `src/components/scenes/index.js`** (`sceneComponents`).
- `src/components/scenes/`: una escena por slide. `SceneFrame.jsx` es el marco común (fondo, luces, cámara propia con `makeDefault`, `HexFloor`, escala `fit` según aspect). `primitives.jsx` contiene lo compartido: `HexPrism`, `HexRing`, `HexHub` (plataforma + núcleo + puertos), `Block`, `Rod`, `Label`, `HexFloor` (instanced), y la paleta (`palette`).
- `src/components/Overlay.jsx`: HTML/CSS (`src/index.css`) sobre el canvas.

## Cosas no obvias

- **No usar `useThree().viewport` para dimensionar los planos.** Ese valor se recalcula según la posición actual de la cámara y crece al viajar a slides lejanos (con 6 slides se descontrola). `Experience.jsx` calcula el tamaño con `useScreenSize()` a partir de `size` y de la distancia/fov de reposo (5 / 30°).
- Convención de hexágonos: `HexPrism`/`HexRing` tienen el vértice hacia +z y las caras planas hacia ±x. Las caras se numeran 0..5 con `faceAngle(k) = 30° + 60°·k` (rotar un grupo en Y por ese ángulo apunta su +z hacia la cara k).
- Dentro de un `RenderTexture` los hooks de R3F (`useFrame`, `useThree`) operan sobre el estado del portal, no el de la raíz. Los labels de texto usan `Billboard` + `Text` de drei con la fuente local `FONT`.
- El PerspectiveCamera de cada escena está en `[0, 4.2, 14.5]` mirando a `y=0.4`, desplazado a propósito para que el contenido quede por encima del degradado inferior del overlay.
- El texto de las escenas, overlay y README está en español; mantenerlo así.
