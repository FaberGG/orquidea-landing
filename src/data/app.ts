/**
 * Datos de la app en un solo lugar.
 *
 * Para publicar una versión nueva del APK basta con editar este archivo:
 * versión, fecha, URL, SHA-256 y tamaño.
 *
 * Un valor `null` significa "pendiente": las páginas muestran la etiqueta
 * "Pendiente" en su lugar y el botón de descarga queda deshabilitado.
 */

export interface Permiso {
	nombre: string;
	motivo: string;
}

export const app = {
	/** Nombre oficial de la app. */
	nombre: 'Orquídea',
	/** Lugar al que pertenece la app. */
	humedal: 'Humedal La Orquídea',
	/** Frase corta para el hero. Pendiente de definir con el equipo. */
	eslogan: null as string | null,
	descripcionCorta:
		'Fichas de especies, mapa del sendero, códigos QR y reportes de avistamientos del Humedal La Orquídea, incluso sin señal.',
	packageId: 'com.humedalorquidea.app',
	organizacion: 'Comité Ambiental La Orquídea',
	desarrollador: 'Equipo Bachué · Universidad del Cauca',

	version: '1.0.0',
	versionCode: null as number | null,
	/** Formato AAAA-MM-DD. */
	fechaPublicacion: null as string | null,
	/** Por ejemplo: "Android 8.0 o superior". */
	androidMinimo: null as string | null,

	apk: {
		/** Recomendado: URL de GitHub Releases. No subir el APK al repositorio. */
		url: null as string | null,
		sha256: null as string | null,
		tamanoMB: null as number | null,
	},

	tiendas: {
		/** URL de la ficha en Google Play cuando esté publicada. */
		googlePlay: null as string | null,
		/** URL de la ficha en App Store cuando esté publicada. */
		appStore: null as string | null,
	},

	/**
	 * Permisos que pide la app. Lista provisional, sacada de las historias de usuario:
	 * hay que confirmarla con el AndroidManifest del APK de release.
	 */
	permisosConfirmados: false,
	permisos: [
		{ nombre: 'Cámara', motivo: 'Escanear los códigos QR del sendero y tomar fotos de avistamientos.' },
		{ nombre: 'Ubicación', motivo: 'Mostrar tu posición en el mapa y la estación más cercana. Es opcional.' },
		{ nombre: 'Fotos y archivos', motivo: 'Adjuntar una foto de la galería a un reporte.' },
		{ nombre: 'Internet', motivo: 'Descargar contenido y sincronizar reportes cuando hay señal.' },
	] satisfies Permiso[],

	contacto: {
		correoSoporte: null as string | null,
	},
};

/** Formatea una fecha AAAA-MM-DD en español (p. ej. "7 de diciembre de 2026"). */
export function formatearFecha(iso: string | null): string | null {
	if (!iso) return null;
	const [a, m, d] = iso.split('-').map(Number);
	return new Date(Date.UTC(a, m - 1, d)).toLocaleDateString('es-CO', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC',
	});
}
