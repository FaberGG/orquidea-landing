# Decisiones de diseño — Landing de Orquídea (fase 0)

Este documento fusiona la mecánica visual de grail-app.com (ver [`reference-spec.md`](reference-spec.md) y [`animation-style.md`](animation-style.md)) con la identidad de Orquídea. Cada decisión dice qué se conserva, qué se adapta y qué se descarta.

## 1. Identidad extraída del repositorio

| Rol | Color | Origen |
|---|---|---|
| Primario (marca) | `#0B6F50` (`--green-500`) | Paleta de la app (`src/styles/global.css`) |
| Primario profundo | `#052F22` (`--green-900`) | Paleta de la app |
| Tinta del logo | `#28341C` (`--logo-oscuro`) | Cuerpo del logo: `fill: rgb(40,52,28)` en `orquidea.svg` |
| Secundario | `#F0A7C3` (`--logo-flor`) | Flor del logo: `fill: rgb(240,167,195)`; los pétalos claros son `rgb(243,186,201)` |
| Acento | `#CA2F8B` (`--orquidea`) | Orquídea del logo del comité (PNG) |
| Superficies | `#F7F8F8`, `#E7F1EE` | `--neutro-white` y `--green-50` de la app |
| Nuevos (web) | `#04140E` noche, `#F4F1EA` hoja, `#8FB39A` musgo, `#F2C14E` polen, más 6 colores de categoría | Propuestos en `content-template.md` §1 y vistos en `docs/mocks/paleta.html` |

**Tema:** híbrido. Es oscuro de noche en el hero, el problema, el mapa, la biodiversidad y el cierre (el humedal de noche, con las fotos resaltando). Es claro de niebla y hoja en las secciones con el teléfono y en las de lectura, donde las capturas de la app (que es clara) se ven naturales.

**Tipografía:** Fraunces (titulares, serif orgánica) y Nunito (texto, la de la app). Las dos se autoalojan con Fontsource.

## 2. Matriz de fusión

| Elemento | Decisión | Justificación de marca |
|---|---|---|
| Espiral 3D de cartas en el hero | **Conservar** | Es la mecánica central de la referencia. Las cartas son fichas reales del humedal, así que la espiral comunica "muchas especies" de inmediato. |
| Cara frontal y trasera de cada carta | **Adaptar** | En Grail el frente es una misión y el dorso un patrón. Aquí el **frente es el estilo B (foto inmersiva)** y el **dorso es el estilo C (patrón del color de la categoría con el logo)**. |
| Recoger la espiral en un abanico y luego en una sola carta al hacer scroll | **Conservar** | Coreografía medida en Grail: espiral, abanico, una carta fija mientras pasa el capítulo 01, y el teléfono aparece alrededor. La carta es el Barranquero andino, que coincide con `SCREENSHOT_3`. |
| Motor 3D (three.js en Grail) | **Adaptar → CSS 3D** | 20 cartas planas con dos caras se resuelven con `preserve-3d` y `backface-visibility`, sin WebGL: unos 150 KB menos, texto real indexable y accesible, imágenes optimizadas por Astro. three.js queda como plan B si en Android de gama baja el CSS 3D no alcanza 45 fps. |
| Doblez de la carta y tinta del capítulo 02 (WebGL en Grail) | **Conservar con WebGL directo** | CSS no puede curvar una superficie. Dos shaders pequeños en `src/scripts/pliegue.ts` (sin three.js): la carta se enrolla en cono y da una vuelta, y el color del capítulo 02 se expande como tinta. Las texturas de la carta se dibujan a partir de la carta HTML, con sus mismas medidas. Sin WebGL, la carta gira sin doblarse y el color entra en círculo (CSS). Medido: 60 fps en escritorio. |
| Sombreado por profundidad | **Adaptar** | Grail ilumina con WebGL. Aquí una capa negra por cara, con opacidad según la profundidad (`--sombra`). `filter` en un contenedor 3D aplanaría la escena. |
| Tilt con el cursor | **Conservar** | Igual que Grail, con suavizado; desactivado en pantallas táctiles. |
| Marco del teléfono | **Conservar** | Proporción 9:20, isla, bisel y fórmula de entrada medida (`perspective 1400`, `rotateY −22°`, `rotateX 10°`, `scale .84`, `blur 14px`). El bisel es `--neutro-800` en lugar del gris de un iPhone, para que armonice con el verde. |
| Variables de progreso 0–1 escritas por un bucle (`--phone`, etc.) | **Conservar** | Es la arquitectura real de Grail. Lenis da la suavidad y GSAP solo aporta el ticker. Sin ScrollTrigger en esta primera versión: un solo bucle es más simple y rápido. |
| Curva `cubic-bezier(.22,1,.36,1)` | **Conservar** | Una sola curva para entradas, hovers y cambios de estado. |
| Fondo negro puro y lila | **Adaptar** | El negro pasa a `--l-noche` (verde casi negro) y el lila a `--l-niebla` (verde muy claro de la app). |
| Glassmorphism de la píldora (`blur(16px)`) | **Adaptar** | Mismo blur, con tinte de bosque en las secciones oscuras y de verde marca en las claras. |
| Sombras `0 20px 50px #00000080` | **Adaptar** | Sombras teñidas de verde profundo (`rgb(5 47 34 / .45)`), más suaves sobre fondos claros. |
| Hoja que entra girada (capítulo 03) | **Conservar** | Misma rotación de ±7° y escala de 0,84 medidas; el papel es `--l-hoja`. |
| Tipografía partida con el teléfono (capítulo 04) | **Conservar** | Se usa para los códigos QR. El "bottom sheet" del teléfono muestra la estación. |
| Rueda con emblemas (capítulo 07) | **Adaptar** | Los emblemas de gremios pasan a ser fotos circulares de especies y sellos de categoría alrededor de "Comparte lo que ves". |
| Columnas con física de formas (capítulo 06) | **Adaptar** | Sin motor de física: barras del color de cada categoría que crecen al entrar. Las cifras salen de los datos exportados, no son fijas. |
| Cronómetro gigante (capítulo 02) | **Adaptar** | Se convierte en la cifra gigante del total de especies, calculada. |
| Modelos 3D de animales (Totems, GLB) | **Descartar** | Pedido explícito, y competirían con las fotos reales de especies. |
| Formas con física, Rive, input "YOUR EMAIL" y lista de espera | **Descartar** | La app ya existe: el objetivo es descargarla, no apuntarse a una lista. |
| Pantalla de carga con porcentaje | **Descartar** | Ruido visual: la landing es estática y carga rápido. |
| Imágenes en línea dentro del titular y colontítulos ("Capítulo 0N") | **Conservar** | Dan ritmo editorial sin costo. |

## 3. Elementos nuevos (no existen en Grail)

Todos reutilizan el **radio de las cartas** (`6% / 4.3%` en cartas, `24px` en bloques grandes), las **sombras teñidas** y la **curva `--ease-out`**, para que parezcan hechos por el mismo diseñador.

| Bloque | Dónde | Cómo se ve |
|---|---|---|
| Mapa del sendero | Capítulo 05 | El trazado real (exportado de `/api/mapa`) se dibuja con el scroll. Las estaciones aparecen como sellos redondos, como el dorso de las cartas. |
| Columnas de biodiversidad | Capítulo 06 | Una columna por categoría con su color, el conteo en Fraunces y la barra con el radio de las cartas. |
| Pantallas de muestra (`AppScreenPlaceholder`) | Todos los teléfonos y las miniaturas | Maquetas de la app en sus colores (barra verde, chips, tarjetas) con datos reales de las fichas, mientras llegan las capturas a `public/screenshots/`. |
| Píldora flotante de descarga | Global | La misma de Grail, con el logo blanco y el botón `--logo-flor`. |
| Logo animado del header | Global | La flor se abre al cargar y se mece al pasar el cursor. El resto del logo sigue el color del tema. |

## 4. Accesibilidad y respaldo

- **Movimiento reducido:** sin espiral ni scroll suave. Un abanico estático de cartas y todas las secciones visibles.
- **Sin JavaScript:** el mismo abanico estático. Todo el contenido es HTML y se lee en orden.
- **Contraste:** todos los pares de texto cumplen AA (ver `content-template.md` §1).
