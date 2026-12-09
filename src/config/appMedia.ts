/**
 * Medios de la app que se muestran dentro de los teléfonos y miniaturas de la landing.
 *
 * Para usar una captura real, copia el archivo a `public/screenshots/` con el nombre de la
 * columna `archivo` (los nombres del guion de capturas). Al construir, si el archivo existe se
 * usa; si no, se muestra `AppScreenPlaceholder` con una maqueta de esa pantalla.
 * Formato: WebP 540 × 1200 (9:20) con la barra de estado del teléfono ya cubierta; la landing dibuja
 * una barra limpia encima. Videos: MP4 H.264 sin audio, 540 × 1200, ≤ 2,5 MB.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

export type Pantalla =
	| 'inicio'
	| 'ficha'
	| 'qr'
	| 'mapa'
	| 'estacion'
	| 'comunidad'
	| 'reporte'
	| 'sinConexion'
	| 'miCuenta'
	| 'eliminarCuenta';

interface Medio {
	/** Slot de content-template.md */
	slot: string;
	/** Nombre del archivo en public/screenshots/ */
	archivo: string;
	/** Video opcional (se reproduce en lugar de la imagen si existe) */
	video?: string;
	alt: string;
	/** La parte de arriba de la captura es oscura (foto): la barra de estado va en blanco. */
	barraClara?: boolean;
}

export const appMedia: Record<Pantalla, Medio> = {
	inicio: { slot: 'SCREENSHOT_1', archivo: 'C01-inicio.webp', video: 'V01-explorar-fichas.mp4', alt: 'Pantalla de inicio de Orquídea con la lista de fichas' },
	ficha: { slot: 'SCREENSHOT_3', archivo: 'C03-ficha-barranquero.webp', alt: 'Ficha del barranquero andino en la app', barraClara: true },
	qr: { slot: 'SCREENSHOT_5', archivo: 'C05-escaner-qr.webp', video: 'V02-escanear-qr.mp4', alt: 'Escáner de códigos QR de la app' },
	mapa: { slot: 'SCREENSHOT_6', archivo: 'C06-mapa.webp', video: 'V03-mapa.mp4', alt: 'Mapa del sendero con las estaciones' },
	estacion: { slot: 'SCREENSHOT_7', archivo: 'C07-mapa-estacion.webp', alt: 'Estación del sendero abierta en el mapa' },
	comunidad: { slot: 'SCREENSHOT_12', archivo: 'C12-comunidad.webp', alt: 'Reportes de avistamientos de la comunidad' },
	reporte: { slot: 'SCREENSHOT_13', archivo: 'C13-nuevo-reporte.webp', video: 'V04-reportar.mp4', alt: 'Formulario para reportar un avistamiento' },
	sinConexion: { slot: 'SCREENSHOT_15', archivo: 'C15-ficha-sin-conexion.webp', alt: 'Ficha abierta sin conexión, en modo avión', barraClara: true },
	miCuenta: { slot: 'SCREENSHOT_16A', archivo: 'C16a-mi-cuenta.webp', alt: 'Pantalla Mi cuenta con el botón Eliminar cuenta' },
	eliminarCuenta: { slot: 'SCREENSHOT_16', archivo: 'C16-eliminar-cuenta.webp', alt: 'Ventana para confirmar la eliminación de la cuenta con la contraseña' },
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
