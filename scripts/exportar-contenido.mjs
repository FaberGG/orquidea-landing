// Exporta las fichas taxonómicas y el mapa del sendero desde la API pública de la app.
// Uso:  npm run exportar                      (staging, por defecto)
//       ORQ_API=https://… npm run exportar    (otro entorno, p. ej. producción)
//
// Genera:
//   src/data/fichas.json      campos que usa la landing (cartas, cifras, pantallas de muestra)
//   src/data/mapa.json        trazado del sendero y estaciones
//   src/assets/cartas/*.jpg   miniatura (480 × 720) de cada ficha; Astro la optimiza al construir
//
// No necesita credenciales: los endpoints de lectura son públicos.
import { mkdir, writeFile, access, readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';

const API = (process.env.ORQ_API ?? 'https://orquidea-backend-staging.onrender.com').replace(/\/$/, '');
const RAIZ = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIR_DATOS = join(RAIZ, 'src', 'data');
const DIR_FOTOS = join(RAIZ, 'src', 'assets', 'cartas');

// Fichas de prueba que no deben aparecer en la landing (por nombre común).
const EXCLUIR = new Set(['Buho Nocturno']);

async function pedir(ruta, intentos = 4) {
  for (let i = 1; ; i++) {
    const r = await fetch(API + ruta, { headers: { Accept: 'application/json' } });
    if (r.ok) return r;
    // Render "duerme" el servicio gratuito: los 502/503 se resuelven reintentando.
    if (i >= intentos || ![502, 503, 504].includes(r.status)) throw new Error(`${ruta} → HTTP ${r.status}`);
    await new Promise((ok) => setTimeout(ok, 4000 * i));
  }
}

const existe = (p) => access(p).then(() => true, () => false);

async function fichas() {
  const todas = [];
  for (let pagina = 0; ; pagina++) {
    const d = await (await pedir(`/api/fichas-taxonomicas?pagina=${pagina}&tamano=50`)).json();
    todas.push(...d.contenido);
    if (pagina + 1 >= d.totalPaginas) break;
  }
  return todas
    .filter((f) => !EXCLUIR.has(f.vernacularName))
    .map((f) => ({
      id: f.id,
      nombre: f.vernacularName,
      cientifico: f.scientificName,
      categoria: f.categoria,
      clase: f.class,
      orden: f.order,
      familia: f.family,
      uicn: f.estadoConservacion ?? 'NE',
      gbif: f.scientificNameID ?? null,
      alimentacion: f.alimentacion,
      rol: f.rolEnHumedal,
      _miniatura: f.urlMiniatura ?? f.fotos?.[0]?.urlMiniatura ?? null,
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

async function mapa() {
  const m = await (await pedir('/api/mapa')).json();
  return {
    limites: m.limites,
    tramos: m.tramos.map((t) => ({ orden: t.orden, coordenadas: t.geometria.coordinates })),
    estaciones: m.estaciones.map((e) => ({
      nombre: e.nombre,
      descripcion: e.descripcion,
      lat: e.decimalLatitude,
      lon: e.decimalLongitude,
      fichas: (e.fichas ?? []).map((f) => f.vernacularName).filter((n) => !EXCLUIR.has(n)),
    })),
  };
}

await mkdir(DIR_FOTOS, { recursive: true });
console.log(`API: ${API}`);

const lista = await fichas();
let nuevas = 0;
for (const f of lista) {
  const destino = join(DIR_FOTOS, `${f.id}.jpg`);
  if (f._miniatura && !(await existe(destino))) {
    const r = await fetch(f._miniatura);
    if (!r.ok) { console.warn(`  sin foto: ${f.nombre} (HTTP ${r.status})`); continue; }
    await writeFile(destino, Buffer.from(await r.arrayBuffer()));
    nuevas++;
  }
  delete f._miniatura;
}
// Quita fotos de fichas que ya no existen.
const vigentes = new Set(lista.map((f) => `${f.id}.jpg`));
for (const archivo of await readdir(DIR_FOTOS)) if (!vigentes.has(archivo)) await unlink(join(DIR_FOTOS, archivo));

await writeFile(join(DIR_DATOS, 'fichas.json'), JSON.stringify({ exportado: new Date().toISOString(), fuente: API, fichas: lista }, null, 2) + '\n');
await writeFile(join(DIR_DATOS, 'mapa.json'), JSON.stringify(await mapa(), null, 2) + '\n');

const porCategoria = Object.entries(lista.reduce((m, f) => ((m[f.categoria] = (m[f.categoria] ?? 0) + 1), m), {}));
console.log(`Fichas: ${lista.length} (${porCategoria.map(([c, n]) => `${c} ${n}`).join(', ')})`);
console.log(`Fotos nuevas: ${nuevas}`);
