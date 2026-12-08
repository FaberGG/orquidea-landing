# Plantilla de contenido — Landing de Orquídea

Completa este archivo antes de la fase de construcción.

- **Cómo llenarlo:**
  - Reemplaza cada `⟨…⟩` por el texto real.
  - Si una propuesta ya sirve, déjala y borra la marca `[propuesta]`.
  - Si no hay dato, escribe `PENDIENTE`: la landing mostrará el aviso amarillo de pendiente en lugar de inventar contenido.
- **Origen:** las secciones y los slots corresponden a [`reference-spec.md`](reference-spec.md) §3. Las animaciones están en [`animation-style.md`](animation-style.md).
- **Datos que no van aquí:** versión, APK, SHA-256, tiendas y permisos se editan en `src/data/app.ts`. Así se mantiene una sola fuente.

---

## 0. Decisiones globales

| Campo | Opciones | Tu elección                  |
|---|---|------------------------------|
| Fuente display (titulares grandes en mayúsculas) | `Fraunces` (serif orgánica, la más cercana al tono natural) · `Instrument Serif` (fina, editorial, la más cercana a Grail) · `Cormorant Garamond` (clásica). Todas OFL, autoalojadas. | Fraunces                     |
| Fuente de texto | `Nunito` (la actual; confirmar si es la de la app) · `Switzer` (gratuita, de Fontshare) | nunito                       |
| Tono del texto | Tú / usted | ⟨tú⟩ `[propuesta]`           |
| Idiomas | Solo español / español e inglés | ⟨solo español⟩ `[propuesta]` |
| Dominio final | — | aun no decidido              |
| Logo del comité | ¿Hay versión SVG o PNG con fondo transparente? | no                           |

---

## 1. Paleta de la landing

La base es la paleta de la app, ya presente en `src/styles/global.css`. Se agregan tokens propios de la landing para los temas de cada sección y un color por categoría de especie.

**Mock visual:** `docs/mocks/paleta.html` (local, fuera de git). Muestra las muestras con su contraste calculado, los cuatro fondos de sección, el hero con el anillo de cartas, los tres estilos de carta y las cifras por categoría, todo con los datos reales de staging. Ábrelo con doble clic o en `http://127.0.0.1:4399/docs/mocks/paleta.html` si el servidor local está activo.

### 1.1 Variables CSS (se agregan a `global.css`)

```css
:root {
  /* --- Marca (de la app; no cambiar) --- */
  --green-500: #0b6f50;   /* color de marca */
  --green-900: #052f22;
  --neutro-white: #f7f8f8;
  --neutro-900: #072219;

  /* --- Acentos (del logo y del logo del comité) --- */
  --logo-oscuro: #28341c;
  --logo-flor:   #f0a7c3;
  --orquidea:    #ca2f8b;

  /* --- Nuevos tokens de la landing [propuesta] --- */
  --l-noche:      #04140e;   /* fondo del hero y del capítulo 01, más profundo que green-900 */
  --l-bosque:     #052f22;   /* = green-900; secciones oscuras 05, 06 y 08 */
  --l-niebla:     #e7f1ee;   /* = green-50; secciones claras 02 y 04 (equivale al lila de Grail) */
  --l-hoja:       #f4f1ea;   /* blanco cálido; hoja del capítulo 03 y rueda del 07 */
  --l-musgo:      #8fb39a;   /* textos secundarios sobre fondo oscuro */
  --l-polen:      #f2c14e;   /* resaltado puntual (cifras, chips UICN LC) */
  --cat-ave:      #f2c14e;   /* categorías [propuesta]: chip, franja y carta Patrón */
  --cat-planta:   #86c98a;
  --cat-insecto:  #f4935a;
  --cat-reptil:   #e07a6a;
  --cat-mamifero: #c9a27e;
  --cat-anfibio:  #6cc6c9;
  --l-halo:       radial-gradient(60% 60% at 50% 40%, rgb(240 167 195 / .28), rgb(11 111 80 / .18) 45%, transparent 70%);

  /* --- Semánticos por tema --- */
  --t-dark-bg: var(--l-noche);   --t-dark-ink: #f7f8f8;   --t-dark-muted: var(--l-musgo);
  --t-tint-bg: var(--l-niebla);  --t-tint-ink: var(--neutro-900); --t-tint-muted: #3d514b;
  --t-sheet-bg: var(--l-hoja);   --t-sheet-ink: var(--neutro-900); --t-sheet-muted: #60766f;
  --cta-bg: var(--logo-flor);    --cta-ink: var(--logo-oscuro);
}
```

### 1.2 Equivalente para Tailwind v4 (solo si se instala Tailwind; hoy el proyecto no lo usa)

```css
@theme {
  --color-brand: #0b6f50;
  --color-noche: #04140e;
  --color-bosque: #052f22;
  --color-niebla: #e7f1ee;
  --color-hoja: #f4f1ea;
  --color-musgo: #8fb39a;
  --color-polen: #f2c14e;
  --color-flor: #f0a7c3;
  --color-orquidea: #ca2f8b;
  --color-logo: #28341c;
  --color-cat-ave: #f2c14e;
  --color-cat-planta: #86c98a;
  --color-cat-insecto: #f4935a;
  --color-cat-reptil: #e07a6a;
  --color-cat-mamifero: #c9a27e;
  --color-cat-anfibio: #6cc6c9;
  --font-display: "Fraunces", Georgia, serif;
  --font-sans: "Nunito", system-ui, sans-serif;
  --ease-out-orq: cubic-bezier(.22, 1, .36, 1);
}
```

¿Apruebas la paleta (incluidos los colores de categoría)? ⟨sí / cambios: …⟩

> Contraste verificado (AA): `#f7f8f8` sobre `--l-noche` es 17,8:1; `--l-musgo` sobre `--l-noche` es 8,2:1; `--logo-oscuro` sobre `--logo-flor` es 6,9:1; `--neutro-900` sobre `--l-niebla` es 14,5:1. Texto `--neutro-900` sobre los colores de categoría: de 5,7:1 (reptil) a 10:1 (ave).

---

## 2. Textos por sección

### 00 · Hero (`#inicio`)

| Campo | Texto |
|---|---|
| Titular (2–4 palabras, en mayúsculas) | ⟨CONOCE EL HUMEDAL⟩ `[propuesta]` |
| Nota superior (1 frase, ≤ 90 caracteres) | ⟨Fichas de especies, mapa y códigos QR del Humedal La Orquídea, en tu bolsillo.⟩ `[propuesta]` |
| Texto del botón principal | ⟨Descargar para Android⟩ `[propuesta]` |
| Texto secundario (opcional) | ⟨Gratis · Funciona sin señal⟩ `[propuesta]` |

### 01 · El problema (`#por-que`)

| Campo | Texto |
|---|---|
| Titular escalonado (4 líneas cortas) | ⟨EL HUMEDAL ESTÁ / LLENO DE VIDA. / CASI NADIE SABE / CÓMO SE LLAMA.⟩ `[propuesta]` |
| Párrafo (40–70 palabras) | ⟨…por qué existe la app: información dispersa, visitas guiadas limitadas, colegios que visitan el humedal…⟩ |

### 02 · Fichas (`#fichas`)

| Campo | Texto |
|---|---|
| Titular (2 líneas) | ⟨CADA ESPECIE, / UNA FICHA.⟩ `[propuesta]` |
| Cifra gigante de fondo | **Automática:** total de fichas exportadas (hoy 36 en staging). No se escribe a mano. |
| Texto junto a la cifra | ⟨especies⟩ `[propuesta]` |
| Columna izquierda (≤ 35 palabras) | ⟨Fotos, nombre común y científico, estado de conservación, qué come y qué papel cumple en el humedal.⟩ `[propuesta]` |
| Columna derecha (≤ 35 palabras) | ⟨Filtra por aves, plantas, insectos, reptiles, mamíferos o anfibios…⟩ `[propuesta]` |

### 03 · En el sendero (`#en-el-sendero`, hoja con 4 filas)

Titular: ⟨UNA VISITA / QUE TE RESPONDE.⟩ `[propuesta]` · Subtítulo: ⟨Así se usa durante el recorrido.⟩

| # | Etiqueta | Título (≤ 6 palabras) | Texto (≤ 30 palabras) | Miniatura |
|---|---|---|---|---|
| 01 | Paso | ⟨Escanea el código de la estación⟩ | ⟨…⟩ | `SCREENSHOT_5` |
| 02 | Paso | ⟨Ubícate en el mapa⟩ | ⟨…⟩ | `SCREENSHOT_6` |
| 03 | Paso | ⟨Consulta aunque no haya señal⟩ | ⟨…⟩ | `SCREENSHOT_15` |
| 04 | Paso | ⟨Cuenta lo que viste⟩ | ⟨…⟩ | `SCREENSHOT_13` |

### 04 · Códigos QR (`#escanea`, tipografía partida)

| Campo | Texto |
|---|---|
| Columna izquierda (3 palabras, una por línea) | ⟨ESCANEA / LA / ESTACIÓN⟩ `[propuesta]` |
| Columna derecha (3 palabras, una por línea) | ⟨Y / CONOCE / QUIÉN VIVE AHÍ⟩ `[propuesta]` |
| Párrafo izquierdo (≤ 45 palabras) | ⟨…dónde están los códigos y qué pasa al escanearlos…⟩ |
| Párrafo derecho (≤ 45 palabras) | ⟨…⟩ |
| Título del sheet dentro del teléfono | ⟨Estación: Mirador del humedal⟩ `[propuesta]` |

### 05 · Mapa (`#mapa`)

| Campo | Texto |
|---|---|
| Titular | ⟨EL SENDERO, / PASO A PASO.⟩ `[propuesta]` |
| Párrafo (≤ 50 palabras) | ⟨…⟩ |
| Estaciones (nombre, 1 línea cada una) | Entrada del sendero: ⟨…⟩ · Mirador del humedal: ⟨…⟩ · Borde del bosque: ⟨…⟩ `[confirmar los nombres finales]` |
| Longitud del sendero / duración del recorrido | ⟨… m⟩ / ⟨… min⟩ |

### 06 · Biodiversidad (`#biodiversidad`)

| Campo | Texto |
|---|---|
| Titular | ⟨LO QUE YA ESTÁ / EN LA APP.⟩ `[propuesta]` |
| Párrafo (≤ 40 palabras) | ⟨…⟩ |
| Cifras por categoría | **Automáticas:** una columna por categoría presente en `src/data/fichas.json`, con su conteo. Cambian solas cuando se vuelve a exportar. |
| ¿Mostrar las cifras o solo las categorías? | ⟨cifras / solo categorías⟩ |

### 07 · Comunidad (`#comunidad`)

| Campo | Texto |
|---|---|
| Frase superior | ⟨Reporta, comparte, aprende.⟩ `[propuesta]` |
| Titular central (3 líneas) | ⟨COMPARTE / LO QUE / VES.⟩ `[propuesta]` |
| Párrafo (≤ 45 palabras; mencionar la moderación del comité) | ⟨…⟩ |
| Elementos de la rueda | ⟨6 fotos de avistamientos (las de staging, CC0) / 6 íconos de categoría⟩ |

### 08 · Descarga y cierre (`#descargar`)

| Campo | Texto |
|---|---|
| Titular | ⟨DESCÁRGALA / ANTES DE TU VISITA.⟩ `[propuesta]` |
| Texto (≤ 35 palabras) | ⟨Descarga el contenido con wifi y recorre el humedal aunque no haya señal.⟩ `[propuesta]` |
| Nota bajo los botones | ⟨Android 8.0 o superior · ⟨tamaño⟩ MB⟩ (sale de `app.ts`) |
| ¿Mostrar un QR hacia `/descargar`? | ⟨sí / no⟩ |
| Créditos del footer | Comité Ambiental La Orquídea · Equipo Bachué · Universidad del Cauca · ⟨¿otros aliados o financiadores?⟩ |
| Correo de contacto | ⟨…⟩ (también va en `app.contacto.correoSoporte`) |

### Metadatos (SEO y vista previa al compartir)

| Campo | Texto |
|---|---|
| `<title>` | ⟨Orquídea · App del Humedal La Orquídea⟩ (actual) |
| Meta description (≤ 155 caracteres) | ⟨…⟩ |
| Imagen Open Graph (1200 × 630) | `OG_IMAGE` (ver §3) |

---

## 3. Slots de capturas y videos

- **Formato de origen:** PNG de 1080 × 2400 (9:20), como define `docs/guion-capturas.md`. Astro genera AVIF/WebP a 360, 540 y 720 px de ancho.
- **Nombres:** **`SCREENSHOT_n` = captura `Cn` del guion**.
- **Ubicación:** los archivos finales se copian a `src/assets/capturas/` con el nombre del guion.

| Slot | Captura del guion | Dónde aparece en la landing | Medida de origen | Medida mostrada (máx.) | ¿Obligatoria? |
|---|---|---|---|---|---|
| `SCREENSHOT_1` | C01 Inicio, filtro "Todos" | Teléfono, sección 02 (primer estado); vista previa OG | 1080 × 2400 | 252 × 560 | **Sí** |
| `SCREENSHOT_2` | C02 Inicio, filtro "Ave" | Teléfono, sección 02 (estado intermedio, opcional) | 1080 × 2400 | 252 × 560 | No |
| `SCREENSHOT_3` | C03 Ficha del Barranquero | Teléfono, sección 02 (final del vuelo de la carta) | 1080 × 2400 | 252 × 560 | **Sí** |
| `SCREENSHOT_4` | C04 Detalle de la ficha | Teléfono, sección 02 (scroll interno de la pantalla, opcional) | 1080 × 2400 | 252 × 560 | No |
| `SCREENSHOT_5` | C05 Escáner QR | Miniatura de la fila 01 (sección 03); póster de `VIDEO_QR` | 1080 × 2400 | 160 × 356 | **Sí** |
| `SCREENSHOT_6` | C06 Mapa | Fila 02 (sección 03); teléfono de la sección 05 | 1080 × 2400 | 252 × 560 | **Sí** |
| `SCREENSHOT_7` | C07 Mapa con la estación abierta | Teléfono de la sección 05 (segundo estado) | 1080 × 2400 | 252 × 560 | Recomendada |
| `SCREENSHOT_9` | C09 Componentes | Alternativa para la sección 06 | 1080 × 2400 | 252 × 560 | No |
| `SCREENSHOT_12` | C12 Comunidad | Teléfono de la sección 07 | 1080 × 2400 | 252 × 560 | **Sí** |
| `SCREENSHOT_13` | C13 Nuevo reporte | Fila 04 (sección 03) | 1080 × 2400 | 160 × 356 | **Sí** |
| `SCREENSHOT_14` | C14 Contenido sin conexión | Alternativa a la fila 03 | 1080 × 2400 | 160 × 356 | No |
| `SCREENSHOT_15` | C15 Ficha en modo avión | Fila 03 (sección 03) | 1080 × 2400 | 160 × 356 | **Sí** |
| `SCREENSHOT_16` | C16 Eliminar cuenta | Página `/eliminar-cuenta` (no está en la landing) | 1080 × 2400 | 280 × 622 | No |
| `VIDEO_QR` | V02 Escanear un QR | Teléfono de la sección 04 | 1080 × 2400, H.264 MP4 y WebM, ≤ 2,5 MB, sin audio | 252 × 560 | Recomendada |
| `VIDEO_FICHAS` | V01 Explorar fichas | Alternativa animada para la sección 02 | Igual | 252 × 560 | No |
| `VIDEO_MAPA` | V03 Mapa | Alternativa animada para la sección 05 | Igual | 252 × 560 | No |
| `APP_ICON` | `docs/branding/la-orquidea-negativo.svg` | Ícono con halo de la sección 08 | SVG | 128 × 128 | **Sí** (ya existe) |
| `OG_IMAGE` | Composición: logo, titular y `SCREENSHOT_1` | Vista previa al compartir | 1200 × 630 PNG | — | Se genera en la construcción |

C08, C10, C11 y C17 no se usan en la landing: quedan para las tiendas o para usos futuros.

---

## 4. Cartas 3D del hero (fichas taxonómicas)

12 cartas en escritorio, 10 en tablet y 8 en móvil.

- **Fuente de los datos (decidido):**
  1. Se exportan de staging con `scripts/exportar-fichas.mjs` (endpoint público `GET /api/fichas-taxonomicas`).
  2. El resultado se guarda en `src/data/fichas.json` y las fotos en `src/assets/cartas/`.
  3. Antes de publicar, se vuelve a ejecutar contra producción.
- **Diseño (decidido):** las cartas **no copian la ficha de la app**: tienen un diseño propio, más llamativo. Elige un estilo en `docs/mocks/paleta.html`:

| Estilo | Descripción | Tu elección |
|---|---|---|
| A · Herbario | Papel cálido, foto enmarcada, número de catálogo, sello UICN y taxonomía. La más "científica". | ⟨ ⟩ |
| B · Inmersiva | Foto a sangre, nombre grande, chip de categoría y franja de color. La más llamativa sobre fondo oscuro. | ⟨ ⟩ |
| Mezcla | B en el anillo del hero (impacto) y A en la carta que vuela al teléfono y en la sección 02 (detalle). Con C como respiro, 1 de cada 4. | ⟨ ⟩ `[propuesta]` |

- **Selección de cartas:** automática. Primero una por categoría y luego las demás, con el **Barranquero andino** al frente, porque es la carta que vuela al teléfono y coincide con `SCREENSHOT_3`. Si quieres fijar cuáles aparecen, escribe aquí los nombres en orden: ⟨…⟩
- **Fichas a excluir de la exportación:** ⟨Buho Nocturno (prueba)⟩ y ⟨…⟩

> **Créditos de las fotos (pendiente):** no sabemos quién tomó las fotos de las fichas de staging ni con qué licencia. Si vienen de iNaturalist con licencia CC BY o CC BY-SA, **es obligatorio dar crédito**. Pide al equipo de contenido el autor y la licencia de cada foto: la landing tendrá un bloque "Créditos de fotos" en el footer.
>
> | Ficha | Autor de la foto | Licencia |
> |---|---|---|
> | Barranquero andino | ⟨…⟩ | ⟨…⟩ |
> | ⟨las demás que salgan en el anillo⟩ | ⟨…⟩ | ⟨…⟩ |

---

## 5. Lista de verificación antes de construir

- [ ] §0: fuente display, fuente de texto y dominio elegidos.
- [ ] §1: paleta aprobada.
- [ ] §2: titulares y párrafos de las secciones 00–08 escritos o confirmados, y meta description.
- [ ] §3: capturas obligatorias (`SCREENSHOT_1`, `3`, `5`, `6`, `12`, `13` y `15`) copiadas a `src/assets/capturas/`.
- [ ] §4: estilo de carta elegido (A, B o Mezcla) y créditos de las fotos.
- [ ] `src/data/app.ts`: URL del APK, SHA-256, tamaño, versión, Android mínimo y correo de soporte (pueden quedar en `null`: la landing muestra "pendiente").
