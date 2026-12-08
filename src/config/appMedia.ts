/**
 * Medios de la app que se muestran dentro de los teléfonos y miniaturas de la landing.
 *
 * Para usar una captura real, copia el archivo a `public/screenshots/` con el nombre de la
 * columna `archivo` (los nombres del guion de capturas). Al construir, si el archivo existe se
 * usa; si no, se muestra `AppScreenPlaceholder` con una maqueta de esa pantalla.
 * Formato: PNG 1080 × 2400 (9:20). Videos: MP4 H.264 sin audio, ≤ 2,5 MB.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export type Pantalla = 'inicio' | 'ficha' | 'qr' | 'mapa' | 'estacion' | 'comunidad' | 'reporte' | 'sinConexion';

interface Medio {
	/** Slot de content-template.md */
	slot: string;
	/** Nombre del archivo en public/screenshots/ */
	archivo: string;
	/** Video opcional (se reproduce en lugar de la imagen si existe) */
	video?: string;
	alt: string;
}

export const appMedia: Record<Pantalla, Medio> = {
	inicio: { slot: 'SCREENSHOT_1', archivo: 'C01-inicio.png', video: 'V01-explorar-fichas.mp4', alt: 'Pantalla de inicio de Orquídea con la lista de fichas' },
	ficha: { slot: 'SCREENSHOT_3', archivo: 'C03-ficha-barranquero.png', alt: 'Ficha del barranquero andino en la app' },
	qr: { slot: 'SCREENSHOT_5', archivo: 'C05-escaner-qr.png', video: 'V02-escanear-qr.mp4', alt: 'Escáner de códigos QR de la app' },
	mapa: { slot: 'SCREENSHOT_6', archivo: 'C06-mapa.png', video: 'V03-mapa.mp4', alt: 'Mapa del sendero con las estaciones' },
	estacion: { slot: 'SCREENSHOT_7', archivo: 'C07-mapa-estacion.png', alt: 'Estación del sendero abierta en el mapa' },
	comunidad: { slot: 'SCREENSHOT_12', archivo: 'C12-comunidad.png', alt: 'Reportes de avistamientos de la comunidad' },
	reporte: { slot: 'SCREENSHOT_13', archivo: 'C13-nuevo-reporte.png', video: 'V04-reportar.mp4', alt: 'Formulario para reportar un avistamiento' },
	sinConexion: { slot: 'SCREENSHOT_15', archivo: 'C15-ficha-sin-conexion.png', alt: 'Ficha abierta sin conexión, en modo avión' },
};

const existe = (archivo: string) => existsSync(join(process.cwd(), 'public', 'screenshots', archivo));

/** Devuelve las rutas públicas disponibles para una pantalla (null si aún no hay captura). */
export function resolverMedio(pantalla: Pantalla) {
	const m = appMedia[pantalla];
	return {
		...m,
		imagen: existe(m.archivo) ? `/screenshots/${m.archivo}` : null,
		video: m.video && existe(m.video) ? `/screenshots/${m.video}` : null,
	};
}
