/**
 * Trazado del sendero y estaciones, exportados de la app (`npm run exportar`).
 * `proyectar` convierte coordenadas a un lienzo SVG manteniendo la proporción real.
 */
import datos from './mapa.json';

export interface Estacion {
	nombre: string;
	descripcion: string;
	lat: number;
	lon: number;
	fichas: string[];
}

export const estaciones: Estacion[] = datos.estaciones;

/** Orden de recorrido: el de la estación más cercana al inicio del trazado primero. */
const tramos = [...datos.tramos].sort((a, b) => a.orden - b.orden);
const puntos = tramos.flatMap((t) => t.coordenadas as [number, number][]);

export function proyectar(ancho: number, margen = 0.12) {
	const [minLon, minLat, maxLon, maxLat] = datos.limites;
	const kx = Math.cos(((minLat + maxLat) / 2) * (Math.PI / 180));
	const w = (maxLon - minLon) * kx;
	const h = maxLat - minLat;
	const escala = (ancho * (1 - 2 * margen)) / Math.max(w, h);
	const alto = h * escala + ancho * 2 * margen;
	const x0 = (ancho - w * escala) / 2;
	const y0 = ancho * margen;
	const p = (lon: number, lat: number) => [x0 + (lon - minLon) * kx * escala, y0 + (maxLat - lat) * escala] as const;

	const camino = puntos.map(([lon, lat], i) => `${i ? 'L' : 'M'}${p(lon, lat).map((v) => v.toFixed(2)).join(' ')}`).join(' ');

	// Posición de cada estación a lo largo del trazado (0–1), para aparecer cuando el dibujo llega a ella.
	const largo: number[] = [0];
	for (let i = 1; i < puntos.length; i++) {
		const [ax, ay] = p(...puntos[i - 1]);
		const [bx, by] = p(...puntos[i]);
		largo.push(largo[i - 1] + Math.hypot(bx - ax, by - ay));
	}
	const total = largo.at(-1) || 1;
	const enCamino = (e: Estacion) => {
		const [ex, ey] = p(e.lon, e.lat);
		let mejor = 0;
		let dist = Infinity;
		puntos.forEach((pt, i) => {
			const [x, y] = p(...pt);
			const d = Math.hypot(x - ex, y - ey);
			if (d < dist) [dist, mejor] = [d, i];
		});
		return largo[mejor] / total;
	};

	const marcas = estaciones
		.map((e) => ({ ...e, xy: p(e.lon, e.lat), t: enCamino(e) }))
		.sort((a, b) => a.t - b.t);

	return { ancho, alto, camino, marcas, inicio: p(...puntos[0]), fin: p(...puntos.at(-1)!) };
}
