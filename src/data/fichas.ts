/**
 * Fichas taxonómicas exportadas de la app (`npm run exportar`, ver scripts/exportar-contenido.mjs).
 * Todas las cifras de la landing se calculan aquí: no hay números escritos a mano.
 */
import type { ImageMetadata } from 'astro';
import datos from './fichas.json';
import creditos from './creditos-fotos.json';

const fotos = import.meta.glob<{ default: ImageMetadata }>('../assets/cartas/*.jpg', { eager: true });

export type Categoria = 'AVE' | 'PLANTA' | 'INSECTO' | 'REPTIL' | 'MAMIFERO' | 'ANFIBIO';

export const CATEGORIAS: Record<Categoria, { singular: string; plural: string; color: string }> = {
	AVE: { singular: 'Ave', plural: 'Aves', color: 'var(--cat-ave)' },
	PLANTA: { singular: 'Planta', plural: 'Plantas', color: 'var(--cat-planta)' },
	INSECTO: { singular: 'Insecto', plural: 'Insectos', color: 'var(--cat-insecto)' },
	REPTIL: { singular: 'Reptil', plural: 'Reptiles', color: 'var(--cat-reptil)' },
	MAMIFERO: { singular: 'Mamífero', plural: 'Mamíferos', color: 'var(--cat-mamifero)' },
	ANFIBIO: { singular: 'Anfibio', plural: 'Anfibios', color: 'var(--cat-anfibio)' },
};

export const UICN: Record<string, string> = {
	LC: 'Preocupación menor',
	NT: 'Casi amenazada',
	VU: 'Vulnerable',
	EN: 'En peligro',
	CR: 'En peligro crítico',
	DD: 'Datos insuficientes',
	NE: 'No evaluada',
};

export interface Ficha {
	id: string;
	nombre: string;
	cientifico: string;
	categoria: Categoria;
	clase: string | null;
	orden: string | null;
	familia: string | null;
	uicn: string;
	alimentacion: string | null;
	rol: string | null;
	/** Enlace a la especie en GBIF, si la ficha lo tiene. */
	gbif?: string | null;
	foto?: ImageMetadata;
	/** Fotos de la ficha en la app; la primera es la de la carta. Vacío si faltan los créditos. */
	creditos: CreditoFoto[];
}

export interface CreditoFoto {
	autor: string;
	licencia: 'CC BY' | 'CC BY-SA' | 'CC0';
	observacion: string;
}

export const LICENCIAS: Record<CreditoFoto['licencia'], string> = {
	'CC BY': 'https://creativecommons.org/licenses/by/4.0/deed.es',
	'CC BY-SA': 'https://creativecommons.org/licenses/by-sa/4.0/deed.es',
	CC0: 'https://creativecommons.org/publicdomain/zero/1.0/deed.es',
};

const creditosPorFicha = creditos.fotos as Record<string, CreditoFoto[]>;

export const fichas: Ficha[] = (datos.fichas as Omit<Ficha, 'foto' | 'creditos'>[]).map((f) => ({
	...f,
	categoria: (f.categoria in CATEGORIAS ? f.categoria : 'AVE') as Categoria,
	foto: fotos[`../assets/cartas/${f.id}.jpg`]?.default,
	creditos: creditosPorFicha[f.id] ?? [],
}));

export const totalFichas = fichas.length;

/** Categorías presentes en los datos, de la más numerosa a la menos. */
export const conteoPorCategoria = Object.entries(
	fichas.reduce<Record<string, number>>((m, f) => ((m[f.categoria] = (m[f.categoria] ?? 0) + 1), m), {}),
)
	.map(([categoria, n]) => ({ categoria: categoria as Categoria, n, ...CATEGORIAS[categoria as Categoria] }))
	.sort((a, b) => b.n - a.n);

export const conteo = (c: Categoria) => conteoPorCategoria.find((x) => x.categoria === c)?.n ?? 0;

const DESTACADA = 'Barranquero andino';
/** La carta que vuela al teléfono. Coincide con SCREENSHOT_3 (C03 del guion de capturas). */
export const fichaDestacada = fichas.find((f) => f.nombre === DESTACADA) ?? fichas[0];

/**
 * Cartas del hero: la destacada primero, luego una por categoría y después el resto,
 * alternando categorías para que la espiral se vea variada.
 */
export function seleccionarCartas(n: number): Ficha[] {
	const conFoto = fichas.filter((f) => f.foto);
	const resto = conFoto.filter((f) => f !== fichaDestacada);
	const colas = new Map<Categoria, Ficha[]>();
	for (const f of resto) colas.set(f.categoria, [...(colas.get(f.categoria) ?? []), f]);
	const orden: Ficha[] = fichaDestacada?.foto ? [fichaDestacada] : [];
	while (orden.length < n && [...colas.values()].some((c) => c.length)) {
		for (const cola of colas.values()) if (cola.length && orden.length < n) orden.push(cola.shift()!);
	}
	return orden;
}

export const exportado = datos.exportado;
