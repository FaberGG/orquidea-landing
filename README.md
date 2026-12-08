# Landing — App Orquídea

Sitio web para presentar y distribuir **Orquídea**, la app móvil del **Humedal La Orquídea** (Popayán, Cauca). La app es del **Comité Ambiental La Orquídea** y la desarrolló el **equipo Bachué** (Ingeniería de Sistemas, Universidad del Cauca) en el curso Proyecto I.

La app reúne fichas taxonómicas de las especies del humedal, el mapa georreferenciado del sendero, códigos QR en las estaciones, reportes ciudadanos de avistamientos y un modo sin conexión.

Por ahora se distribuye como **APK para Android**. La publicación en **Google Play** y **App Store** está prevista para más adelante.

## Estado

- Esqueleto del sitio listo: todas las rutas existen y el sitio compila.
- La página `/` tiene una primera implementación completa: espiral 3D de fichas que se recoge al hacer scroll y termina dentro del teléfono, y 9 capítulos. Las decisiones de diseño están en `design-decisions.md`, el análisis de la referencia en `reference-spec.md` y `animation-style.md`, y los textos por completar en `content-template.md`.
- Los teléfonos muestran maquetas de la app mientras no estén las capturas reales (ver "Capturas de la app").
- `/privacidad`, `/terminos`, `/soporte` y `/eliminar-cuenta` son **plantillas** que debe completar la persona responsable.
- El logo, el ícono y la paleta de la app ya se usan en la web.
- Faltan las capturas y los videos (ver `docs/guion-capturas.md`, local) y el APK de release.

La lista completa de pendientes y el análisis de viabilidad están en `docs/checklist-landing.md`. Ese documento es local y no se versiona: pídeselo al equipo.

## Tecnologías

- [Astro](https://docs.astro.build) 7: sitio estático.
- [Lenis](https://lenis.darkroom.engineering) para el scroll suave y [GSAP](https://gsap.com) (solo su reloj de animación). La espiral de cartas es CSS 3D; el doblez de la carta y la mancha de tinta del capítulo 02 usan WebGL directo (`src/scripts/pliegue.ts`, sin librerías), con respaldo en CSS si el navegador no tiene WebGL.
- Fuentes autoalojadas con Fontsource: Fraunces (titulares) y Nunito (texto).

## Requisitos

- **Node.js 22.23.4 o superior.** Astro 7.4 no arranca con versiones anteriores.
- El repositorio incluye un archivo `.nvmrc`. Con [fnm](https://github.com/Schniz/fnm) basta con ejecutar `fnm use`; con nvm, `nvm use`.

## Comandos

Ejecutar desde la raíz del proyecto:

| Comando | Acción |
|---|---|
| `npm install` | Instala las dependencias |
| `npx astro dev --background` | Inicia el servidor de desarrollo en segundo plano (`http://localhost:4321`) |
| `npx astro dev status` / `logs` / `stop` | Consulta, muestra los registros o detiene el servidor en segundo plano |
| `npm run dev` | Inicia el servidor de desarrollo en primer plano |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve `dist/` localmente para revisarlo antes de publicar |
| `npm run exportar` | Descarga fichas, fotos y mapa desde la API de la app (staging por defecto; otra con `ORQ_API=https://…`) |

## Rutas y dónde se edita cada una

Astro crea cada ruta a partir del nombre del archivo en `src/pages/`.

| Ruta | Archivo | Tipo | Qué contiene |
|---|---|---|---|
| `/` | `src/pages/index.astro` | Página Astro | Landing con la escena 3D de cartas y 9 capítulos. Textos en `src/data/landing.ts`; movimiento en `src/scripts/landing.ts` |
| `/descargar` | `src/pages/descargar.astro` | Página Astro | Enlace al APK, versión, fecha, SHA-256, requisitos, permisos y cómo instalar desde fuentes desconocidas |
| `/privacidad` | `src/pages/privacidad.md` | **Plantilla en Markdown** | Política de tratamiento de datos (Ley 1581 de 2012) |
| `/terminos` | `src/pages/terminos.md` | **Plantilla en Markdown** | Términos de uso |
| `/soporte` | `src/pages/soporte.astro` | **Plantilla Astro** | Contacto, horario, tiempos de respuesta, período de soporte y preguntas frecuentes |
| `/eliminar-cuenta` | `src/pages/eliminar-cuenta.astro` | **Plantilla Astro** | Cómo borrar la cuenta desde la app o sin ella, qué datos se borran y en qué plazo |
| `/creditos` | `src/pages/creditos.astro` | Página Astro | Autor y licencia de cada foto de las fichas y fuentes de los datos. Se genera desde `src/data/creditos-fotos.json` |
| Cualquier ruta inexistente | `src/pages/404.astro` | Página Astro | Página de error |

### Cómo completar las plantillas

Todo lo que falta está marcado como **"Pendiente"**. Para encontrarlo, busca `Pendiente` en `src/`. En el sitio aparece como un recuadro o una etiqueta amarilla.

**`privacidad.md` y `terminos.md`**

- Son Markdown normal y usan el layout `src/layouts/LegalLayout.astro`, indicado en el frontmatter.
- Reemplaza cada bloque `> Pendiente: ...` por el texto definitivo. Los `>` (citas) se ven como recuadros amarillos.
- Cuando el texto esté aprobado, completa en el frontmatter:
  - `version`, por ejemplo `"1.0"`
  - `vigencia`, con formato `AAAA-MM-DD`
  - `borrador: false`, que quita el aviso de borrador

**`soporte.astro` y `eliminar-cuenta.astro`**

- Son HTML dentro de un archivo Astro.
- Reemplaza cada `<Pendiente>...</Pendiente>` por el contenido definitivo.
- En `soporte.astro`, las preguntas frecuentes están en el arreglo `preguntas`, al inicio del archivo. Escribe la `respuesta` de cada una y agrega o quita entradas según haga falta.
- El correo de soporte no se escribe en la página: se configura en `src/data/app.ts`.

## Datos de la app y del APK

Los datos que cambian con cada versión están en **un solo archivo**: [`src/data/app.ts`](src/data/app.ts).

- Nombre, eslogan y descripción
- Versión, fecha de publicación y Android mínimo
- URL, SHA-256 y tamaño del APK
- Enlaces a Google Play y App Store
- Permisos que pide la app
- Correo de soporte

Un valor `null` se muestra en el sitio como "Pendiente". Mientras `apk.url` sea `null`, el botón de descarga aparece deshabilitado. Cuando `tiendas.googlePlay` o `tiendas.appStore` tengan una URL, el botón "Próximamente" se convierte en un enlace.

Para publicar una versión nueva del APK:

1. Sube el APK firmado a **GitHub Releases**. No lo agregues al repositorio ni a `public/`.
2. Calcula el SHA-256 del archivo:
   - Windows: `certutil -hashfile app.apk SHA256`
   - Linux o macOS: `sha256sum app.apk`
3. Actualiza `version`, `fechaPublicacion`, `apk.url`, `apk.sha256` y `apk.tamanoMB` en `src/data/app.ts`.
4. Compila y despliega el sitio.

## Fichas, mapa y cifras

La landing no escribe a mano ninguna cifra ni especie: todo sale de `src/data/fichas.json` y `src/data/mapa.json`, que genera `npm run exportar` (script `scripts/exportar-contenido.mjs`). Ese comando también descarga la miniatura de cada ficha a `src/assets/cartas/`. Vuelve a ejecutarlo cuando el comité agregue fichas y, antes de publicar, contra la API de producción. Las fichas de prueba se excluyen con la lista `EXCLUIR` del script. Los créditos de las fotos no vienen de la API: si se agrega una ficha, agrega el autor, la licencia y el enlace de sus fotos en `src/data/creditos-fotos.json` (la página `/creditos` marca como pendientes las que falten).

## Capturas de la app

Copia las capturas finales a `public/screenshots/` con los nombres de `src/config/appMedia.ts` (los del guion de capturas, por ejemplo `C01-inicio.png` o `V02-escanear-qr.mp4`). Al compilar, cada pantalla usa la captura si existe; si no, muestra la maqueta de `src/components/landing/AppScreenPlaceholder.astro`.

## Estructura

```text
├── docs/                          Solo local, ignorado por git (.gitignore)
│   ├── checklist-landing.md       Pendientes, assets por pedir y análisis de viabilidad
│   ├── cliente/                   Historias de usuario y propuesta de desarrollo
│   └── capturas-aplicacion-mobil/ Capturas de referencia (no son las finales)
├── public/
│   └── screenshots/               Capturas y videos reales de la app (ver arriba)
├── scripts/
│   └── exportar-contenido.mjs     Exporta fichas, fotos y mapa desde la API
└── src/
    ├── components/
    │   ├── landing/               Carta (frente y dorso), Telefono, AppScreen y AppScreenPlaceholder
    │   ├── Header.astro           Encabezado y navegación
    │   ├── Footer.astro           Pie con enlaces legales y créditos
    │   ├── BotonesDescarga.astro  Botón del APK y avisos de las tiendas
    │   ├── Pendiente.astro        Recuadro de contenido pendiente
    │   └── Valor.astro            Muestra un dato o "Pendiente" si es null
    ├── assets/
    │   ├── cartas/                Fotos de las fichas (generadas por npm run exportar)
    │   └── marca/                 Logo de la app (SVG: color, blanco, monocromo e ícono) y logo del comité (PNG)
    ├── config/
    │   └── appMedia.ts            Qué captura va en cada pantalla de teléfono
    ├── data/
    │   ├── app.ts                 Datos de la app y del APK
    │   ├── fichas.ts / .json      Fichas exportadas y cifras calculadas
    │   ├── mapa.ts / .json        Trazado del sendero y estaciones
    │   └── landing.ts             Textos de la landing
    ├── layouts/
    │   ├── Layout.astro           Layout base: head, encabezado y pie
    │   └── LegalLayout.astro      Layout de las páginas en Markdown
    ├── pages/                     Una página por ruta (ver tabla de arriba)
    ├── scripts/
    │   └── landing.ts             Scroll suave y coreografía de la landing
    └── styles/
        └── global.css             Paleta de la app (green-500 es el color de marca), acentos de la web y estilos base
```

## Despliegue

`npm run build` genera HTML estático en `dist/`, que se puede publicar en cualquier hosting estático: Cloudflare Pages, Netlify, Vercel o GitHub Pages.

Todavía falta decidir:

- el dominio;
- quién administra el hosting cuando termine el curso.

Cuando haya dominio, configúralo como `site` en `astro.config.mjs`.
