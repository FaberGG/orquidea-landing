# Especificación de referencia — Landing de Orquídea

**Fase 1: auditoría y extracción. Todavía no es código de producción.**

- **Referencia:** https://grail-app.com/, inspeccionada el 8 de diciembre de 2026 en Chrome a 1536 × 782 px. Se recorrió con scroll completo y se leyeron el DOM computado, el CSS y el bundle.
- **Exclusión:** la sección "Totems" de Grail, con sus criaturas 3D (`/3d/*.glb`: duck, cat, bear, rat, frog, penguin), queda fuera del diseño y de las dependencias.
- **Documentos relacionados:**
  - [`animation-style.md`](animation-style.md): curvas, duraciones y triggers.
  - [`content-template.md`](content-template.md): textos, paleta y slots de capturas por completar.

---

## 1. Auditoría del proyecto actual

### 1.1 Stack

| Pieza | Versión | Estado |
|---|---|---|
| Astro | 7.4.14 | Sitio estático, sin integraciones de framework (no hay React, Vue ni Svelte) |
| GSAP | 3.15.1 | Instalado, sin usar. Incluye `ScrollTrigger`, `Flip`, `SplitText`, `Observer` y `CustomEase` en `gsap/dist`, todos gratuitos. |
| Lenis | 1.3.30 | Instalado, sin usar |
| Node | 22.23.5 (`.nvmrc`) | Astro 7.4 exige 22.23.4 o superior |
| CSS | `src/styles/global.css` | Variables propias (paleta de la app + acentos). Sin Tailwind. |

### 1.2 Rutas existentes (no romper)

| Ruta | Archivo | Layout | Estado |
|---|---|---|---|
| `/` | `src/pages/index.astro` | `Layout.astro` | Esqueleto básico. **Es la única que se reconstruye.** |
| `/descargar` | `src/pages/descargar.astro` | `Layout.astro` | Lista. Lee los datos de `src/data/app.ts`. |
| `/privacidad` | `src/pages/privacidad.md` | `LegalLayout.astro` | Plantilla. La completa otra persona. |
| `/terminos` | `src/pages/terminos.md` | `LegalLayout.astro` | Plantilla. La completa otra persona. |
| `/soporte` | `src/pages/soporte.astro` | `Layout.astro` | Plantilla |
| `/eliminar-cuenta` | `src/pages/eliminar-cuenta.astro` | `Layout.astro` | Plantilla |
| `404` | `src/pages/404.astro` | `Layout.astro` | Lista |

Componentes compartidos:
- `Header.astro`: logo, "Orquídea", Inicio / Descargar / Soporte.
- `Footer.astro`: enlaces legales y logo del comité.
- `BotonesDescarga.astro`: APK y "Próximamente".
- `Pendiente.astro` y `Valor.astro`.

### 1.3 Inventario de logos y marca

| Archivo | Tipo | Uso actual | Uso propuesto en la landing |
|---|---|---|---|
| `src/assets/marca/orquidea.svg` | SVG a color (cuerpo `#28341C`, flor `#F0A7C3` / `#F3BAC9`), `viewBox` recortado `100 90 830 815` | Header, hero | Header y nav de la landing sobre fondos claros, y emblema dentro de las cartas 3D |
| `src/assets/marca/orquidea-blanco.svg` | SVG monocromo blanco | Footer | Nav y píldora de CTA sobre fondos oscuros, y CTA final |
| `public/favicon.svg` | Copia del logo a color | Favicon | Sin cambios |
| `public/apple-touch-icon.png` | 180 px, desde `google-play-512.png` | Ícono de iOS | Sin cambios |
| `src/assets/marca/comite-la-orquidea.png` | PNG 1370 × 316 con **fondo blanco** | Footer, sobre una tarjeta blanca | Créditos del footer. Falta una versión vectorial o con fondo transparente. |
| `docs/branding/la-orquidea-negativo.svg` | SVG: cuadrado oscuro con el animal blanco y la flor rosa, de 1024 px | — | **Ícono de la app** en el CTA final (equivale al app icon con halo de Grail) |
| `docs/branding/la-orquidea-mono-oscuro.svg` | SVG monocromo negro | — | Marcas de agua y patrón de fondo de las cartas |
| `docs/branding/app-store-1024.png`, `google-play-512.png` | Íconos de la app | — | CTA final y Open Graph |

> `docs/` no se versiona: si se usa `la-orquidea-negativo.svg`, hay que copiarlo a `src/assets/marca/`.

### 1.4 Dependencias

| Librería | ¿Instalar? | Motivo |
|---|---|---|
| **GSAP + ScrollTrigger** | Ya instalado | Barridos de progreso con scroll (`scrub`), secciones fijas (`pin`), `quickTo` para el tilt. Reemplaza el motor propio de Grail (ver §2.1). |
| **Lenis** | Ya instalado | Grail también usa Lenis: la clase `lenis` está en `<html>` y existe `window.lenisVersion`. |
| **Framer Motion** | **No** | Es una librería para React y el proyecto no usa React. Grail tampoco la usa. Agregar React solo para esto suma unos 45 KB sin beneficio. |
| **three.js** | **No** | Grail lo usa (r185) para las cartas y el teléfono en escritorio, pero aquí se reproduce con CSS 3D (ver §4 y §5). Así se ahorran unos 150 KB gzip y las cartas son HTML accesible e indexable. |
| **Iconos Lucide** | Opcional: `@lucide/astro` | Iconos de las funciones (QR, mapa, sin señal, cámara). Alternativa: SVG en línea sin dependencia. |
| Rive, Lottie, Spline, motores de física | **No** | Grail usa Rive y física en Canvas para la sección de stats. No se replican: ver §3, sección 06. |

---

## 2. Hallazgos de la referencia

### 2.1 Stack de Grail (medido)

- **Aplicación:** React con bundle de Vite (`/assets/index-*.js`, 315 KB) y CSS Modules (clases `_nombre_hash_n`).
- **Scroll suave:** Lenis.
- **3D:** three.js r185, en un `<canvas>` fijo (`_scene_*`, `position: fixed`) que contiene **las cartas del hero y el teléfono de escritorio**. Hay 5 canvas en total: escena 3D, ondas de voz, 2 de stats con física y el fondo del footer.
- **No usa** GSAP, ScrollTrigger, Framer Motion ni springs. Toda la coreografía es:
  1. un bucle propio de `requestAnimationFrame` (39 llamadas en el bundle) que escribe **variables CSS de progreso entre 0 y 1** en el contenedor raíz (`.home-root`);
  2. CSS que consume esas variables con `calc()`;
  3. animaciones de entrada con `@keyframes` y una sola curva: `cubic-bezier(.22,1,.36,1)`.
- **Variables de progreso observadas** en el contenedor raíz: `--pillx`, `--ink`, `--dgrow`, `--hl`, `--phone`, `--vreveal`, `--vsheet`, `--vcard`, `--forge`, `--treveal`, `--dreveal`, `--afade`, `--s5off` y `--vout`.
- **Tipografía:**
  - **PP Pangaia** (display serif, peso 300, mayúsculas). Es de pago, de Pangram Pangram.
  - **Switzer** (sans, de 100 a 900). Es gratuita, de Fontshare.
- **Móvil:** el teléfono en three.js se reemplaza por una imagen (`_phone_*`) animada solo con CSS 3D a partir de `--phone`. **Ese es el modelo que se toma para Orquídea en todos los tamaños.**

### 2.2 Secciones de Grail (escritorio a 1536 × 782)

| # | Sección | Alto | Fondo | Mecánica |
|---|---|---|---|---|
| 00 | Hero "RECLAIM YOUR LIFE" | 100vh | Negro `#000` | Anillo cilíndrico de unas 20 cartas (de misión con texto y de patrón con emblema) que gira sobre el eje Y. Titular serif de 155 px (≈10vw) delante. Nota centrada arriba y botón "Join Waitlist" en el nav. |
| 01 | Problem | 100vh | Negro | Titular serif escalonado en 4 líneas con sangrías alternas, y párrafo gris `#B8B8B8` de 16 px |
| 02 | Timer | 100vh fijo | Lila `#ECD2F3` | Entra el teléfono (`--phone` de 0 a 1). Detrás, dígitos gigantes semitransparentes (47:58:31). Columnas de texto a izquierda y derecha. La carta de misión "vuela" hasta la pantalla. |
| 03 | Journey | 1240 px | Hoja `#F6F6F6`, radio de 24 px | **Hoja que entra girada** +7° y escalada a 0,84 hasta quedar plana, y sale a −7°. Lista de 5 filas: etiqueta, título en negrita, número, miniatura de foto y texto. Imagen en línea dentro del titular. |
| 04 | Voice | 100vh | Lila | Tipografía partida en columnas izquierda y derecha ("TELL / FUTURE / SELF" y "AND / SEEKERS / AFTER"). Teléfono centrado con un **bottom sheet** que sube dentro de la pantalla. |
| 05 | Totems | — | — | **Excluida** (criaturas GLB) |
| 06 | Stats | 100vh | Oscuro con textura | 4 columnas con contadores, en las que caen formas con física (Canvas) |
| 07 | Guilds | 1334 px | Blanco roto | **Rueda gigante** (unos 1750 px) que gira con el scroll, con 5 o 6 "rayos" y un emblema en la punta de cada uno, alrededor del titular centrado |
| 08 | Footer / Get in early | 100vh | Negro con rayos de luz | Ícono de la app con halo, texto corto, input gigante "YOUR EMAIL" con línea inferior y créditos en 3 columnas |

Elementos persistentes:
- **Colontítulos:** "About X" arriba a la izquierda y "Chapter 0N" arriba a la derecha, en 14 px con peso 500.
- **Píldora de CTA flotante:** `position: fixed` abajo. Se desplaza **en horizontal** con el progreso global (de x ≈ 480 px a 1415 px) y cambia de tema según la sección:
  - oscura: `rgba(24,24,24,.6)`;
  - clara: `#fff`;
  - lila: `rgba(96,42,86,.2)`.

---

## 3. Arquitectura de secciones adaptada a Orquídea

Se mantiene el ritmo de "capítulos" de Grail, pero con un tono de naturaleza, educación ambiental y comunidad. El público incluye adultos mayores y estudiantes, así que se prioriza la legibilidad.

| # | Sección (id) | Colontítulo | Tema | Mecánica (en Grail) | Contenido de Orquídea |
|---|---|---|---|---|---|
| 00 | `#inicio` | Orquídea · Capítulo 00 | Oscuro (`--green-900`) | Anillo de cartas 3D (hero) | Titular, subtítulo, CTA de descarga. **Las cartas son fichas reales del humedal** (§5). |
| 01 | `#por-que` | El problema · 01 | Oscuro | Titular escalonado (Problem) | La información biológica del humedal estaba dispersa y era difícil de consultar |
| 02 | `#fichas` | Fichas · 02 | Claro (`--green-50`) | Entrada del teléfono con dígitos gigantes detrás (Timer) | Teléfono con `SCREENSHOT_1` (Inicio). Detrás, la cifra gigante con el total de especies, **calculada de los datos exportados** (hoy 36 en staging; no es un número fijo). Una carta del anillo vuela hasta la pantalla y se convierte en `SCREENSHOT_3` (ficha). |
| 03 | `#en-el-sendero` | En el sendero · 03 | Hoja clara (`--neutro-white`) | Hoja girada con lista de filas (Journey) | 4 filas: Escanea el QR, Sigue el mapa, Sin señal, Reporta lo que ves. Cada una con miniatura (SCREENSHOT) y texto. |
| 04 | `#escanea` | Códigos QR · 04 | Claro | Tipografía partida con teléfono y sheet interno (Voice) | "ESCANEA / LA / ESTACIÓN" · "Y / CONOCE / LA ESPECIE". Teléfono con el video `VIDEO_QR`. |
| 05 | `#mapa` | Mapa · 05 | Oscuro | *(sustituye a Totems)* | Trazado del sendero en SVG que se dibuja con el scroll y las 3 estaciones que aparecen. Teléfono a un lado con `SCREENSHOT_6` (mapa). |
| 06 | `#biodiversidad` | Biodiversidad · 06 | Oscuro | Columnas con contadores (Stats), **sin física** | Una columna por categoría presente en los datos, con su conteo **calculado en la construcción** a partir de `src/data/fichas.json` (en staging hoy: Aves 20, Reptiles 5, Mamíferos 3, Plantas 3, Insectos 3, Anfibios 2). Si cambian las fichas, cambian las columnas y las cifras. Las barras crecen con el scroll y una miniatura de especie sube por columna. |
| 07 | `#comunidad` | Comunidad · 07 | Blanco roto | Rueda con emblemas (Guilds) | Rueda que gira con el scroll. Cada rayo lleva una "insignia" de categoría o una foto circular de avistamiento. En el centro: "COMPARTE LO QUE VES". Teléfono opcional con `SCREENSHOT_12`. |
| 08 | `#descargar` | Descarga · 08 | Oscuro con halo verde y rosa | Footer CTA | Ícono de la app con halo, "DESCÁRGALA ANTES DE TU VISITA", `BotonesDescarga`, el QR a `/descargar` (opcional), créditos y enlaces legales |

Elementos persistentes:
- **Nav de la landing:** logo y "Orquídea" a la izquierda; "Descargar" a la derecha, como píldora `--logo-flor`. Sustituye a `Header.astro` solo en `/` (§6).
- **Píldora de CTA flotante:** "Descargar para Android" con el logo blanco. Se desplaza con `--pillx` y cambia de tema por sección. En móvil queda centrada y fija.
- **Colontítulos por sección:** en español ("Fichas · 02").

---

## 4. Marco del teléfono (phone mockup)

### 4.1 Lo medido en Grail

- **Escritorio:** el teléfono está en la escena three.js y no se puede medir con CSS. Visualmente es un iPhone con Dynamic Island, bisel blanco grisáceo y sombra suave. Mide unos 220 × 410 px a 782 px de alto (≈52vh).
- **Móvil (CSS, medido):**

```css
/* Grail ._phone_jyfdu_134 (imagen PNG del marco con la pantalla incluida) */
position: fixed; top: 22vh; left: 50%;
height: 54vh; width: auto;
transform-origin: 50%;
transform:
  translateX(-50%)
  perspective(1400px)
  rotateY(calc((1 - var(--phone,0)) * -22deg))
  rotateX(calc((1 - var(--phone,0)) * 10deg))
  translateY(calc((1 - var(--phone,0)) * 7vh))
  scale(calc(.84 + .16 * var(--phone,0)));
opacity: var(--phone,0);
filter: blur(calc((1 - var(--phone,0)) * 14px));
will-change: transform, opacity, filter;
```

- **Progreso de `--phone`:** pasa de 0 a 1 entre los 1565 y los 2347 px de scroll, es decir, durante el último ~70 % de la sección que precede al Timer. Valores medidos: 0 en 1565, 0,52 en 1900 y 1 en 2347.
- **Vistas internas:** la pantalla cambia por estados. Hay un bottom sheet que sube ("WHAT WAS THAT LIKE?") y una carta que entra desde fuera. Las transiciones de estado usan `.5–.6s cubic-bezier(.22,1,.36,1)`, con `swapIn` y `stageIn` (subir de 12–14 px y fundido).

### 4.2 Especificación para Orquídea (CSS puro, sin imagen del marco)

El marco se construye con HTML y CSS para no depender de un PNG y para controlar la pantalla con capas.

```
.phone                 contenedor 3D (recibe --phone)
 ├─ .phone__frame      bisel: fondo --neutro-800, radio exterior, sombras
 │   ├─ .phone__island isla superior (píldora negra)
 │   └─ .phone__screen pantalla: overflow hidden, radio interior
 │        ├─ .screen-layer[data-state="inicio"]  <img SCREENSHOT_1>
 │        ├─ .screen-layer[data-state="ficha"]   <img SCREENSHOT_3>
 │        ├─ .screen-layer[data-state="qr"]      <video VIDEO_QR>
 │        └─ .screen-sheet                       bottom sheet animable
 └─ .phone__glare      reflejo diagonal (gradiente, opacidad baja)
```

| Propiedad | Valor |
|---|---|
| Proporción de la pantalla | **9 : 20** (las capturas miden 1080 × 2400) |
| Alto del marco | Escritorio `min(56vh, 560px)`; tablet `52vh`; móvil `min(62vh, 520px)` |
| Ancho del marco | `alto × 0.4625` (pantalla 9:20 más el bisel) |
| Bisel | `calc(alto * 0.018)` (unos 10 px a 560 px) |
| Radio exterior | `calc(alto * 0.085)` (unos 48 px) |
| Radio interior (pantalla) | `radio exterior − bisel` |
| Isla | Ancho del 28 % de la pantalla, alto del 3,2 % y `top` del 1,6 %, radio de 999 px, color `#000` |
| Color del bisel | `--neutro-800` (#152822) con borde interior `0 0 0 1px rgb(255 255 255 / .08)` |
| Sombra | `0 30px 60px -20px rgb(5 47 34 / .45), 0 12px 24px -12px rgb(5 47 34 / .3)` (en Grail: `0 20px 50px #00000080`) |
| Reflejo | `linear-gradient(115deg, rgb(255 255 255 / .14) 0%, transparent 38%)`, `mix-blend-mode: screen` |
| Entrada con scroll | La misma fórmula de Grail (§4.1) con `--phone` de 0 a 1 |
| Cambio de pantalla | Fundido y `translateY(12px → 0)` en `.5s var(--ease-out)`; la capa saliente se desvanece en `.25s` |
| Bottom sheet | `translateY(100% → 0)` con `.55s var(--ease-out)` y velo `rgb(0 0 0 / .35)` sobre la pantalla |
| Medios | `<picture>` AVIF/WebP desde `astro:assets` (anchos 360, 540 y 720) y `<video muted playsinline loop preload="none">` con póster |

---

## 5. Cartas 3D (fichas taxonómicas)

### 5.1 Lo observado en Grail (WebGL)

- Hay **unas 20 cartas** sobre un **anillo cilíndrico** con eje vertical que gira de forma continua. Las cartas lejanas se ven por detrás, con perspectiva fuerte.
- **Dos tipos de carta:**
  - **Misión:** fondo blanco, emblema pequeño, título en negrita de 4 líneas, texto y avatares.
  - **Patrón:** emblema gráfico a sangre.
- Las cartas tienen esquinas redondeadas (radio de ~6 %/3,4 % en la versión CSS: `border-radius: 6%/3.4%`), sin borde, y sombra solo por el contraste con el fondo negro.
- **Cursor:** la vista del anillo cambia con la posición del puntero (parallax suave). No se pudo separar cuánto se debe al cursor y cuánto al giro continuo.
- **Scroll:** al bajar, el anillo se queda en la escena fija y una carta de misión **vuela hasta la pantalla del teléfono** (sección 02).

### 5.2 Especificación para Orquídea (CSS 3D)

**Estructura:**

```
.ring-stage   perspective: 1400px; perspective-origin: 50% 45%
 └─ .ring     transform-style: preserve-3d; rotateX(var(--tiltX)) rotateY(var(--spin))
     └─ .card ×N   rotateY(i * 360/N deg) translateZ(var(--radius)); backface-visibility: visible
         ├─ .card__media  foto de la especie, 3:4, object-fit: cover
         ├─ .card__body   nombre común (Display), nombre científico (cursiva), chip de categoría y chip UICN
         └─ .card__emblem logo mono pequeño (marca de agua)
```

| Parámetro | Escritorio | Tablet | Móvil |
|---|---|---|---|
| Número de cartas (N) | 12 | 10 | 8 |
| Tamaño de la carta | 200 × 280 px | 170 × 238 | 132 × 185 |
| Radio del anillo | `N × ancho / (2π) × 1.25` (unos 480 px) | ≈ 340 px | ≈ 210 px |
| Perspectiva | 1400 px (el valor de Grail) | 1200 px | 900 px |
| Giro continuo (`--spin`) | 360° en 60 s | 360° en 60 s | 360° en 75 s |
| Tilt con el puntero | `rotateX ±8°`, `rotateY ±12°` adicionales, suavizado (ver `animation-style.md`) | Igual | **Desactivado** (`pointer: coarse`) |
| Radio de la carta | `border-radius: 6% / 4.3%` (unos 12 px) | Igual | Igual |
| Profundidad | Cartas de atrás con `filter: brightness(.55)` según `cos(ángulo)`; se calcula en JS y se escribe en `--depth` | Igual | Sin filtro, solo opacidad |

**Tipos de carta.** Las cartas **no copian el diseño de la ficha de la app**: son piezas propias de la landing, más llamativas. Los tres estilos se pueden ver en `docs/mocks/paleta.html`:
- **A · Herbario:** papel cálido (`--l-hoja`), foto enmarcada, número de catálogo ("N.º 03 · Aves"), sello UICN girado del color de la categoría y taxonomía (clase, orden, familia).
- **B · Inmersiva:** foto a sangre con degradado a `--l-noche`, chip de categoría, insignia UICN, nombre grande en la fuente display y franja del color de la categoría.
- **C · Patrón:** sin foto. Color de la categoría, textura y logo monocromo. Muestra el nombre de la categoría y su conteo calculado ("Aves · 20 fichas"). Va 1 de cada 4, como respiro visual.

Cada categoría tiene su color (`--cat-ave`, `--cat-planta`, `--cat-insecto`, `--cat-reptil`, `--cat-mamifero`, `--cat-anfibio`; ver `content-template.md` §1).

**Coreografía con el scroll** (la variable `--hero` pasa de 0 a 1 durante los primeros 100vh):
1. **Salida del hero:** el anillo baja (`translateY(+12vh)`), se inclina (`rotateX(+8° → +18°)`) y se reduce (`scale(1 → .86)`). El titular sube y se desvanece.
2. **Carta al teléfono** (sección 02, `--dock` de 0 a 1): la carta frontal (índice 0, **Barranquero andino**) se separa del anillo con `Flip` de GSAP. Se mide su rectángulo actual y el de `.phone__screen`, se interpola posición, escala y `rotateY → 0`, y al llegar a `--dock = 1` se funde con `SCREENSHOT_3`.
3. **Variante "abanico" para móvil:** en lugar del anillo, 5 cartas en abanico (`rotate(-18°…18°)`, `translateY` en arco). Con el scroll se cierran (`rotate → 0`) y se apilan detrás del teléfono.

**Hover o foco de una carta** (solo escritorio):
- `translateZ(+40px)`, `scale(1.04)` y sombra más fuerte.
- El giro del anillo se frena al 15 % mientras el puntero está encima.
- Con `focus-visible` se aplica el mismo efecto y se muestra el contorno de marca.

**Accesibilidad:**
- El anillo es una lista (`<ul role="list">`) de enlaces, con el texto real de cada ficha.
- Con `prefers-reduced-motion: reduce`: sin giro ni tilt, y el anillo se reemplaza por una cuadrícula de 2 × 3 estática.

---

## 6. Integración con las rutas existentes

1. **Solo cambia `/`.** `/descargar`, `/privacidad`, `/terminos`, `/soporte`, `/eliminar-cuenta` y `404` siguen con `Layout.astro` / `LegalLayout.astro`, `Header.astro` y `Footer.astro`, **sin Lenis ni GSAP**.
2. **Nuevo `src/layouts/LandingLayout.astro`:**
   - Reutiliza el `<head>` de `Layout.astro`. Conviene extraerlo a `src/components/Head.astro` para no duplicarlo.
   - Monta el nav de la landing, `<slot />` y el `Footer.astro` actual.
   - Carga `src/scripts/landing/*.ts` solo en esta página.
3. **Componentes nuevos** en `src/components/landing/`: `RingCards.astro`, `Phone.astro`, `ChapterLabel.astro`, `FloatingPill.astro`, `Sheet.astro`, `SplitHeadline.astro`, `TrailMap.astro`, `StatsColumns.astro`, `CommunityWheel.astro` y `FinalCta.astro`.
4. **Scripts** en `src/scripts/landing/`:
   - `smooth.ts`: Lenis más el puente con ScrollTrigger.
   - `progress.ts`: escribe las variables `--*` de 0 a 1 en `.landing-root`.
   - `ring.ts`: giro, tilt y profundidad del anillo.
   - `dock.ts`: Flip de la carta al teléfono.
   - `phone-states.ts`: cambio de capas de la pantalla.
5. **Datos:**
   - `src/data/app.ts` sigue siendo la fuente de nombre, versión y enlaces.
   - Nuevo `src/data/landing.ts`: textos por sección y slots de capturas, tomados de `content-template.md`.
   - Nuevo `scripts/exportar-fichas.mjs`, **que se ejecuta a mano** (no en cada build, porque staging puede estar dormido en Render y producción tendrá otros datos):
     1. Lee `GET /api/fichas-taxonomicas?pagina=N&tamano=50` (paginado; es público, no necesita token; comprobado en staging).
     2. Guarda en `src/data/fichas.json` solo los campos de la carta: nombre común, nombre científico, categoría, clase, orden, familia, UICN y nombre del archivo de la foto.
     3. Descarga la miniatura (480 × 720) de cada ficha a `src/assets/cartas/`, para que `astro:assets` la optimice y el sitio no dependa del bucket R2.
     4. Excluye fichas de prueba con una lista en el propio script (hoy "Buho Nocturno").
   - Las cifras (total y por categoría) y la lista de cartas se **calculan en la construcción** a partir de `fichas.json`. No hay números escritos a mano.
6. **Enlaces:**
   - La píldora y el nav apuntan a `/descargar`. El CTA final usa `BotonesDescarga` (respeta "Próximamente" y el APK pendiente).
   - El footer conserva los enlaces a `/privacidad`, `/terminos`, `/soporte` y `/eliminar-cuenta`.
7. **Anclas:** cada sección tiene un `id` (§3) para enlazar directamente, por ejemplo `/#mapa`.
8. **Sin JavaScript:** el contenido se lee completo y en orden. Las variables `--*` tienen un valor por defecto de 1 en CSS, así que todo queda visible y en su sitio si el script no carga.

---

## 7. Decisiones y riesgos

| Tema | Decisión | Riesgo o pendiente |
|---|---|---|
| Fuente display | PP Pangaia es de pago: **no se copia**. Elegida: **Fraunces** (OFL). | Autoalojarla con `@fontsource-variable/fraunces` |
| Fuente de texto | Elegida: **Nunito**, la que ya usa el proyecto | Autoalojarla con `@fontsource-variable/nunito` |
| Fotos de las cartas | Salen de las fichas de staging. No se sabe quién tomó cada foto ni con qué licencia. | El equipo de contenido debe registrar autor y licencia de cada foto usada en el hero; la landing tendrá un bloque "Créditos de fotos" |
| Rendimiento móvil | 8 cartas, sin tilt y videos con `preload="none"` | Probar en un Android de gama baja |
| Barra superior de la landing | Distinta de `Header.astro` | Mantener los mismos enlaces (Descargar, Soporte) para no perder la navegación |
