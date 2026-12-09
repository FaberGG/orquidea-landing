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
	fechaPublicacion: '2026-12-08' as string | null,
	/** Por ejemplo: "Android 8.0 o superior". */
	androidMinimo: 'Android 7.0 o superior' as string | null,

	apk: {
		/** Recomendado: URL de GitHub Releases. No subir el APK al repositorio. */
		url: 'https://github.com/FaberGG/orquidea-mobile-app/releases/download/v1.0.0/orquidea-v1.0.0.apk' as string | null,
		sha256: '9bcc515493d5a71f33dd69ecaf1013c0149ba3f278e9559426784f7ba31bd09a' as string | null,
		tamanoMB: 178.41 as number | null,
	},

	tiendas: {
		/** URL de la ficha en Google Play cuando esté publicada. */
		googlePlay: null as string | null,
		/** URL de la ficha en App Store cuando esté publicada. */
		appStore: null as string | null,
	},

	/**
	 * Permisos que pide la app (v1.0.0), según app.json de orquidea-mobile-app: pide cámara y
	 * ubicación mientras se usa, y bloquea micrófono y almacenamiento. Las fotos se eligen con el
	 * selector de Android, que no necesita permiso.
	 */
	permisosConfirmados: true,
	permisos: [
		{ nombre: 'Cámara', motivo: 'Escanear los códigos QR de las estaciones del sendero.' },
		{
			nombre: 'Ubicación',
			motivo:
				'Mostrarte en el mapa del sendero y, si tú lo eliges, marcar el lugar de un avistamiento. Solo mientras usas la app, y es opcional.',
		},
		{ nombre: 'Internet', motivo: 'Descargar el contenido y enviar tus reportes cuando hay señal.' },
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
