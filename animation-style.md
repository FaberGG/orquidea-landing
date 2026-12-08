# Motion DNA — Landing de Orquídea

Este documento recoge cómo se mueve la referencia (https://grail-app.com/, medida el 8 de diciembre de 2026) y la traduce a GSAP, Lenis y CSS para Orquídea.

Cada valor está marcado así:
- **[medido]:** leído del CSS computado o de muestras con el scroll.
- **[observado]:** visto en pantalla, sin un número exacto.
- **[propuesto]:** decisión para Orquídea.

---

## 1. Principios

1. **Una sola curva para todo:** `cubic-bezier(.22, 1, .36, 1)` [medido]. Es una "expo out" con arranque rápido y frenado largo, y aparece en todas las animaciones de entrada, transiciones de estado y hovers de Grail.
2. **El scroll mueve variables, no elementos:** un bucle escribe progresos entre 0 y 1 (`--phone`, `--ink`, `--pillx`…) en el contenedor raíz, y el CSS los convierte en transformaciones con `calc()` [medido].
3. **Entradas cortas y salidas casi invisibles:** se entra en 0,5–0,8 s subiendo y con fundido, y se sale con fundido de 0,25–0,35 s.
4. **Profundidad con blur y escala, no con sombras pesadas:** los elementos lejanos están desenfocados (hasta 14 px) y a escala 0,84 [medido].
5. **Calma (propio de Orquídea):** el público es amplio, así que las amplitudes son un 15–20 % menores que en Grail cuando hay riesgo de mareo, por ejemplo en las rotaciones grandes [propuesto].

---

## 2. Curvas y tokens

```css
:root {
  /* [medido] curva principal de Grail */
  --ease-out: cubic-bezier(.22, 1, .36, 1);
  /* [medido] curva de la variable --landing-transition de Grail (estilo hoja de iOS) */
  --ease-sheet: cubic-bezier(.32, .72, 0, 1);
  /* [propuesto] para pulsos y vaivenes infinitos */
  --ease-float: cubic-bezier(.45, 0, .55, 1); /* equivale a ease-in-out */

  --dur-xs: .2s;   /* hover de color o fondo         [medido .15–.2s] */
  --dur-sm: .35s;  /* píldoras, layout pequeño       [medido .35s] */
  --dur-md: .5s;   /* cambio de pantalla, swapIn     [medido .5s] */
  --dur-lg: .72s;  /* subida de titulares            [medido .62–.8s] */
  --dur-xl: 1.1s;  /* transiciones de escena         [medido 1.1–1.2s] */
}
```

GSAP: `gsap.registerEase` o `CustomEase.create("orq-out", ".22,1,.36,1")` y `CustomEase.create("orq-sheet", ".32,.72,0,1")`. Para los barridos con scroll (`scrub`) se usa `ease: "none"`: la suavidad la da Lenis.

---

## 3. Catálogo de animaciones de entrada (keyframes medidos)

| Nombre en Grail | Keyframes | Duración / curva / retardo | Uso en Orquídea |
|---|---|---|---|
| `wordRise` | `translateY(118%) → 0` (la palabra sube dentro de una máscara con `overflow: hidden`) | `.78s var(--ease-out) both` | Titulares display palabra por palabra (SplitText, `stagger: .06`) |
| `s2rise` / `rise` / `s5headRise` | `opacity 0 → 1`, `translateY(Δ) → 0` | `.62–.8s var(--ease-out) forwards`; el segundo bloque con `.82s` de retardo | Párrafos y subtítulos (Δ = 24 px) |
| `swapIn` | `opacity 0, translateY(12px) → 1, 0` | `.5s var(--ease-out) both` | Cambio de capa en la pantalla del teléfono |
| `stageIn` | `opacity 0, translateY(14px) → 1, none` | `.6s var(--ease-out) both` | Bloques de cada sección al activarse |
| `statsRise` / `statsFade` | `translateY → 0`; fundido con `.55s` de retardo | `.78s` / `.7s var(--ease-out)` | Columnas de biodiversidad |
| `guildsFade` | `opacity 1, translate(-50%) translateY(0)` | `.6s var(--ease-out) 50ms` | Titular central de la rueda de comunidad |
| `footRise` | `opacity 1, translateY(0)` | `.5s var(--ease-out)` | Bloque del CTA final |
| `bubbleFloat` | `translateY(0 → -5px → 0)` | `3.4s ease-in-out infinite` | Flotación de la píldora y de las cartas "patrón" en reposo |

Los disparadores son `IntersectionObserver` o `ScrollTrigger` con `start: "top 80%"`, `once: true`.

---

## 4. Sistema de progreso con el scroll

### 4.1 Arquitectura

```
Lenis (scroll suave) ──► ScrollTrigger.update (en cada frame de Lenis)
                           │
      ScrollTrigger por sección (scrub: true, sin pin salvo donde se indica)
                           │ onUpdate: self.progress
                           ▼
      .landing-root.style.setProperty('--phone', p)   ← progreso entre 0 y 1, con clamp
                           │
                           ▼
      CSS: transform: … calc((1 - var(--phone)) * -22deg) …
```

Configuración de Lenis [propuesto: Grail usa Lenis, pero sus opciones no se pudieron leer]:

```js
new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1, smoothWheel: true, syncTouch: false })
// puente: lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0)
```

### 4.2 Variables y rangos

En la tabla, "Inicio" y "Fin" siguen la notación de ScrollTrigger (elemento y viewport). Las medidas de Grail son a 782 px de alto de viewport.

| Variable | Sección | Inicio → Fin (ScrollTrigger) | Lo que mueve | Medido en Grail |
|---|---|---|---|---|
| `--hero` | 00 | `top top` → `bottom top` | Salida del anillo y del titular (§5.3) | — [propuesto] |
| `--ink` | 01 | `top 60%` → `center center` | Revelado del titular por líneas: `clip-path: inset(0 calc((1 - var(--ink)) * 100%) 0 0)` por línea, con desfase | 0,06 en 1565 px; 0,85 en 1900 px [medido] |
| `--phone` | 01 → 02 | `top 100%` de la sección 02 → `top 0%` | Entrada del teléfono (§6) | 0 en 1565, 0,52 en 1900, 1 en 2347 px [medido] |
| `--dgrow` | 02 | Igual que `--phone`, adelantado un 10 % | Cifra gigante detrás del teléfono: `scale(.9 + .1*v)` y `opacity: .12*v` | Llega a 1 antes que `--phone` [medido] |
| `--hl` | 02 | Igual que `--phone` | Resaltado de palabras clave del texto lateral | [medido, rango similar] |
| `--dock` | 02 | `top 0%` → `top -60%` (**pin** de la sección 02 durante 60vh) | Vuelo de la carta del anillo a la pantalla (§5.4) | [observado, en WebGL en Grail] |
| `--sheet-in` | 03 | Hoja `top 110%` → `top 0%` | Hoja: `rotate(calc((1 - v) * 7deg)) scale(calc(.84 + .16 * v))` | 7° y 0,84 en 2300 px; 4,74° y 0,892 en 2600; 2,95° y 0,932 en 2800; 1,16° y 0,973 en 3000; 0° y 1 en 3160 [medido, lineal] |
| `--sheet-out` | 03 | Hoja `bottom 100%` → `bottom 0%` | Salida: `rotate(calc(v * -7deg)) scale(calc(1 - .16 * v))` | −0,46° y 0,99 en 3700; −3,14° y 0,928 en 4000; −7° y 0,84 en 5000 [medido] |
| `--vsheet` | 04 | Sección `top 30%` → `center center` | Bottom sheet dentro del teléfono: `translateY(calc((1 - v) * 100%))` | [medido, nombre de la variable] |
| `--trail` | 05 | Sección `top 70%` → `bottom 60%` | Dibujo del sendero: `stroke-dashoffset: calc((1 - v) * var(--len))`. Las estaciones aparecen en v = 0,2, 0,55 y 0,9. | — [propuesto] |
| `--bars` | 06 | Sección `top 60%` → `center center` | Altura de las barras por categoría (`scaleY(v)` con desfase por columna) | — [propuesto, sustituye la física] |
| `--wheel` | 07 | Sección `top bottom` → `bottom top` | Rueda: `rotate(calc(-20deg + v * 60deg))` | Rueda a 33,49° a media sección; rayos a 15°, 51°, 87°, 123° (paso de 36°) [medido] |
| `--pillx` | Global | Documento `0` → `max` | Posición horizontal de la píldora: `left: calc(12vw + var(--pillx) * 76vw)` | 481 px en 2300 → 1415 px en 9000 px (unos 0,157 px por px de scroll), lineal [medido] |

Reglas:
- Todas las variables tienen un **valor por defecto de 1 en CSS** (`var(--phone, 1)`), para que sin JavaScript todo quede visible y en su sitio.
- `clamp(0, p, 1)` siempre.
- No se escribe una variable si el cambio es menor que 0,001 (`if (Math.abs(p - last) < .001) return`).

---

## 5. Cartas 3D

### 5.1 Reglas CSS obligatorias

```css
.ring-stage { perspective: 1400px; perspective-origin: 50% 45%; }          /* [medido: 1400px] */
.ring       { transform-style: preserve-3d; will-change: transform;
              transform: rotateX(var(--tiltX, 0deg)) rotateY(calc(var(--spin, 0deg) + var(--tiltY, 0deg))); }
.card       { position: absolute; inset: 0; margin: auto;
              width: var(--card-w); height: var(--card-h);
              transform: rotateY(calc(var(--i) * (360deg / var(--n)))) translateZ(var(--radius));
              backface-visibility: visible;            /* las de atrás se ven, como en Grail */
              border-radius: 6% / 4.3%;                /* [medido en Grail: 6%/3.4% sobre un formato más alto] */
              filter: brightness(calc(.55 + .45 * var(--depth, 1))); }
/* Nunca: overflow:hidden u opacity < 1 en .ring (rompe preserve-3d en Safari/Chrome). */
/* El recorte de la foto va en .card__media, no en .card. */
```

### 5.2 Giro y tilt con el puntero

Grail no usa springs. El suavizado es por interpolación (lerp) dentro de `requestAnimationFrame` [observado]. En GSAP se reproduce con `quickTo`:

| Parámetro | Valor [propuesto] | Equivalente en spring (si se migrara a Motion) |
|---|---|---|
| Giro continuo | `--spin += 360 / 60 * dt` (60 s por vuelta); se reduce al 15 % con hover | — |
| Tilt X/Y | Puntero normalizado entre −1 y 1 → `tiltX = -py * 8deg`, `tiltY = px * 12deg` | — |
| Suavizado del tilt | `gsap.quickTo(ring, '--tiltX', { duration: .9, ease: 'power3.out' })`, o lerp con factor de 0,08 por frame a 60 fps | `stiffness: 120, damping: 20, mass: 1` |
| Hover de la carta | `translateZ(40px) scale(1.04)` en `.42s var(--ease-out)` [medido: `transform .42s`] | `stiffness: 300, damping: 26, mass: .8` |
| Vuelta al reposo | Al salir el puntero, tilt → 0 en `1.2s power3.out` | `stiffness: 90, damping: 18` |
| Profundidad | `depth = (cos(ángulo_carta + spin) + 1) / 2` → `--depth`, actualizado en el mismo frame | — |

En `@media (pointer: coarse)` no hay tilt: solo giro continuo y, como alternativa, giro arrastrando con `Observer` de GSAP (`onDrag: spin += dx * .2`).

### 5.3 Salida del hero (`--hero`)

```css
.ring-stage { transform: translateY(calc(var(--hero,0) * 12vh)) scale(calc(1 - .14 * var(--hero,0)));
              opacity: calc(1 - .6 * var(--hero,0)); }
.ring       { /* se suma a --tiltX */ --tiltX-scroll: calc(8deg + 10deg * var(--hero,0)); }
.hero-title { transform: translateY(calc(var(--hero,0) * -8vh)); opacity: calc(1 - var(--hero,0) * 1.4); }
```

### 5.4 Carta al teléfono (`--dock`, con pin)

1. Cuando la sección 02 se fija, se toma con `Flip.getState(card0)`, se mueve la carta del anillo a la capa `.phone__screen-dock` y se ejecuta `Flip.from(state, { scale: true, absolute: true, ease: "none" })` dentro de un timeline con `scrub`.
2. Sobre `--dock`:
   - de 0 a 0,7: posición y escala hasta el rectángulo de la pantalla, con `rotateY` y `rotateX` → 0;
   - de 0,7 a 1: fundido cruzado de la carta a `SCREENSHOT_3` (`opacity` en `.25s`, como en el swap de Grail).
3. Al volver hacia arriba se recorre el timeline al revés, porque `scrub` es reversible.
4. Mientras la carta está en el teléfono, el resto del anillo sigue girando con `opacity: .35`.

### 5.5 Abanico en móvil (menos de 768 px)

| Carta | Ángulo | `translateY` | `z-index` |
|---|---|---|---|
| 0 (centro) | 0° | 0 | 5 |
| ±1 | ±9° | 14 px | 4 |
| ±2 | ±18° | 48 px | 3 |

- Con el scroll (`--hero`), los ángulos tienden a 0 y las cartas se apilan con un desfase de 6 px.
- Al entrar el teléfono, se ocultan detrás (`translateZ(-1px)`, `scale(.9)`).
- `transform-origin: 50% 120%`: el abanico gira desde abajo.

---

## 6. Teléfono

```css
.phone {
  --p: var(--phone, 1);
  transform-origin: 50%;
  transform:
    perspective(1400px)                                  /* [medido] */
    rotateY(calc((1 - var(--p)) * -22deg))               /* [medido] */
    rotateX(calc((1 - var(--p)) * 10deg))                /* [medido] */
    translateY(calc((1 - var(--p)) * 7vh))               /* [medido] */
    scale(calc(.84 + .16 * var(--p)));                   /* [medido] */
  opacity: var(--p);
  filter: blur(calc((1 - var(--p)) * 14px));            /* [medido] */
  will-change: transform, opacity, filter;
}
/* Calma: en móvil se reducen las rotaciones a -16deg / 7deg y el blur a 8px [propuesto] */
```

Estados de la pantalla:
- Las capas se cambian con `data-state` y **no** con `scrub`. Al cruzar umbrales de ScrollTrigger se dispara una transición de `.5s var(--ease-out)`, igual que `swapIn` y `stageIn` en Grail.
- Umbrales [propuesto]:
  - Sección 02: `inicio` y luego `ficha` (`--dock` = 1).
  - Sección 04: `qr` (video). El sheet sube con `--vsheet`.
  - Sección 05: `mapa`.
  - Sección 07: `comunidad`.
- Los videos se reproducen solo cuando la capa está activa y visible (`video.play()` en `onEnter`, `pause()` en `onLeave`).

---

## 7. Píldora de CTA flotante

```css
.floating-pill {
  position: fixed; bottom: 24px; left: calc(12vw + var(--pillx, .5) * 76vw); translate: -50% 0;
  border-radius: 84px;                                   /* [medido] */
  padding: 6px 6px 6px 16px;                             /* [medido] */
  backdrop-filter: blur(16px);                           /* [medido] */
  transition: background .35s, color .35s, translate .35s, scale .2s;   /* [medido: .35s / .2s] */
}
.floating-pill[data-theme="dark"]  { background: rgb(5 47 34 / .6);  color: #fff; }        /* Grail: rgba(24,24,24,.6) */
.floating-pill[data-theme="light"] { background: #fff;               color: var(--neutro-900); }
.floating-pill[data-theme="tint"]  { background: rgb(11 111 80 / .14); color: var(--green-800); } /* Grail: rgba(96,42,86,.2) */
.floating-pill:active { scale: .97; }
@media (max-width: 768px) { .floating-pill { left: 50%; } }   /* centrada en móvil */
```

- El tema (`data-theme`) se cambia con un ScrollTrigger por sección (`onToggle`).
- El botón interior es una píldora `--logo-flor` (Grail: `#ECD2F3`, 15 px, peso 600, padding 12 × 22 px, radio de 999 px [medido]).

---

## 8. Tipografía en movimiento

| Elemento | Grail [medido] | Orquídea [propuesto] |
|---|---|---|
| Hero | PP Pangaia 300, `uppercase`, `font-size ≈ 10.1vw` (155 px a 1536), `line-height .88`, `letter-spacing -.01em` | Fuente display elegida, `clamp(56px, 10vw, 168px)`, `line-height .9`, `-.01em` |
| Titular de capítulo | `clamp(46px, 6vw, 92px)`, `line-height .86` | `clamp(40px, 6vw, 96px)`, `line-height .9` |
| Títulos medianos | `clamp(32px, 5.86vw, 72px)`, `line-height .88` | Igual |
| Cuerpo | Switzer 16 px, `line-height 1.24`, gris `#B8B8B8` sobre negro | 17–18 px, `line-height 1.55`, `--neutro-200` sobre oscuro. **Más grande que Grail**, por legibilidad. |
| Colontítulo | 14 px, peso 500 | 14 px, peso 600, `letter-spacing .02em` |

- Titular escalonado (sección 01): líneas con sangrías alternas (`padding-left: 0 / 18% / 6% / 24%`) [observado].
- Imagen en línea dentro del titular (sección 03): imagen de `1em` de alto y `1.4em` de ancho, con radio de 8 px. En Orquídea es una mini foto de especie entre palabras.

---

## 9. Movimiento reducido, móvil y rendimiento

- **`prefers-reduced-motion: reduce`** (Grail lo implementa [medido]):
  - sin Lenis (scroll nativo), sin giro ni tilt, sin `scrub`;
  - todas las variables `--*` fijas en 1;
  - las entradas se convierten en fundidos de `.2s`;
  - el anillo pasa a una cuadrícula estática y los videos no se reproducen solos (póster con un botón de reproducir).
- **Breakpoints:** 560, 720, 768, 1000 y 1279 px de ancho, y 760 y 820 px de alto (los de Grail [medido]). En Orquídea se usan 560, 768 y 1280, más la regla de alto `max-height: 760px`, que reduce el teléfono a 48vh.
- **Solo se animan** `transform`, `opacity` y `filter: blur`. Nunca `top`, `left`, `width` ni `height` durante el scroll. La excepción es `left` en la píldora, que Grail anima con transición (`transition: left .35s` [medido]); en Orquídea se usa `translate` en su lugar.
- **Presupuesto:** 60 fps en escritorio y 45 fps o más en un Android de gama media. Lighthouse móvil de 85 o más en rendimiento.
- Con `IntersectionObserver` se pausa el giro del anillo cuando el hero no está visible.
