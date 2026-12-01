// Contenido del showcase (en español). El índice de cada slide coincide con
// el índice de la escena 3D en `components/scenes/index.js`.
export const slides = [
  {
    id: "intro",
    name: "Arquitectura Hexagonal",
    description:
      "Tu lógica de negocio al centro; el mundo exterior se conecta mediante puertos y adaptadores",
    mainColor: "#ffd08a",
    shape: "sphere",
    stats: [
      { value: "2005", label: "Propuesta por Alistair Cockburn" },
      { value: "1 núcleo", label: "Independiente de frameworks y bases de datos" },
    ],
  },
  {
    id: "problema",
    name: "El problema: el acoplamiento",
    description:
      "Cuando el negocio depende de la base de datos, el framework y las APIs, cada cambio rompe algo más",
    mainColor: "#ff9aa8",
    shape: "box",
    stats: [
      { value: "N × N", label: "Dependencias cruzadas entre todo" },
      { value: "Tests lentos", label: "Necesitas BD y servidor para probar una regla" },
    ],
  },
  {
    id: "dominio",
    name: "El dominio al centro",
    description:
      "Las reglas de negocio no conocen a nadie; todo lo demás depende de ellas, nunca al revés",
    mainColor: "#8df0dc",
    shape: "dodecahedron",
    stats: [
      { value: "0 imports", label: "De frameworks dentro del dominio" },
      { value: "Hacia adentro", label: "Las dependencias siempre apuntan al núcleo" },
    ],
  },
  {
    id: "puertos",
    name: "Puertos y adaptadores",
    description:
      "El puerto es el contrato (una interfaz); el adaptador es la implementación concreta con la tecnología",
    mainColor: "#c4b0ff",
    shape: "torus",
    stats: [
      { value: "Puerto", label: "Interfaz que define el propio dominio" },
      { value: "Adaptador", label: "REST, CLI, PostgreSQL, SMTP, colas…" },
    ],
  },
  {
    id: "intercambio",
    name: "Intercambiable y testeable",
    description:
      "Cambia PostgreSQL por una implementación en memoria en tus tests sin tocar una línea del negocio",
    mainColor: "#ffa8d6",
    shape: "octahedron",
    stats: [
      { value: "Tests en ms", label: "Adaptadores en memoria, sin infraestructura real" },
      { value: "Migración simple", label: "Cambiar de base de datos toca solo un adaptador" },
    ],
  },
  {
    id: "balance",
    name: "¿Vale la pena?",
    description:
      "Más estructura al inicio a cambio de flexibilidad y mantenibilidad a largo plazo",
    mainColor: "#a8eba0",
    shape: "icosahedron",
    stats: [
      { value: "Ganas", label: "Testabilidad, flexibilidad y foco en el negocio" },
      { value: "Pagas", label: "Más interfaces y mapeos; evítala en un CRUD simple" },
    ],
  },
];
