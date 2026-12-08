/**
 * Textos de la landing (`/`). Son las propuestas de content-template.md §2:
 * cuando el equipo de contenido las confirme o cambie, se editan aquí.
 */
import type { Pantalla } from '../config/appMedia';

export const textos = {
	hero: {
		nota: 'Fichas de especies, mapa y códigos QR del Humedal La Orquídea, en tu bolsillo.',
		titulo: ['Conoce el', 'humedal'],
		boton: 'Descargar para Android',
		secundario: 'Gratis · Funciona sin señal',
	},
	problema: {
		colontitulo: 'El problema',
		titulo: ['El humedal está', 'lleno de vida.', 'Casi nadie sabe', 'cómo se llama.'],
		cuerpo:
			'Aves, ranas, mariposas y árboles conviven a pocos pasos de la ciudad, pero la información sobre ellos estaba dispersa o en manos de unos pocos. Orquídea reúne lo que el Comité Ambiental sabe del humedal para que cualquier visitante, estudiante o vecino pueda reconocer lo que ve.',
	},
	fichas: {
		colontitulo: 'Fichas',
		titulo: ['Cada especie,', 'una ficha.'],
		cifra: 'especies',
		izquierda: 'Fotos, nombre común y científico, estado de conservación, qué come y qué papel cumple en el humedal.',
		derecha: 'Filtra por aves, plantas, insectos, reptiles, mamíferos o anfibios y encuentra en segundos lo que acabas de ver.',
	},
	sendero: {
		colontitulo: 'En el sendero',
		titulo: ['Una visita', 'que te responde.'],
		subtitulo: 'Así se usa durante el recorrido.',
		filas: [
			{ titulo: 'Escanea el código de la estación', texto: 'Cada estación del sendero tiene un código QR. Escanéalo y la app te muestra las especies que viven ahí.', pantalla: 'qr' },
			{ titulo: 'Ubícate en el mapa', texto: 'El trazado del sendero, las estaciones y tu posición, para no perderte nada del recorrido.', pantalla: 'mapa' },
			{ titulo: 'Consulta aunque no haya señal', texto: 'Descarga el contenido antes de salir y abre cualquier ficha en modo avión.', pantalla: 'sinConexion' },
			{ titulo: 'Cuenta lo que viste', texto: 'Toma una foto y reporta el avistamiento. El comité lo revisa antes de publicarlo.', pantalla: 'reporte' },
		] satisfies { titulo: string; texto: string; pantalla: Pantalla }[],
	},
	qr: {
		colontitulo: 'Códigos QR',
		izquierda: ['Escanea', 'la', 'estación'],
		derecha: ['y conoce', 'quién', 'vive ahí'],
		textoIzquierda: 'Los códigos están en las estaciones del sendero. Apunta la cámara desde la app y no necesitas escribir nada.',
		textoDerecha: 'Al escanear se abre la estación con su descripción y las fichas de las especies que puedes encontrar en ese punto.',
	},
	mapa: {
		colontitulo: 'Mapa',
		titulo: ['El sendero,', 'paso a paso.'],
		cuerpo: 'El recorrido real del humedal, con cada estación marcada. Toca una estación para ver qué especies buscar en ella.',
	},
	biodiversidad: {
		colontitulo: 'Biodiversidad',
		titulo: ['Lo que ya está', 'en la app.'],
		cuerpo: 'El comité sigue sumando fichas. Estas cifras se actualizan cada vez que se exporta el contenido de la app.',
	},
	comunidad: {
		colontitulo: 'Comunidad',
		frase: 'Reporta, comparte, aprende.',
		titulo: ['Comparte', 'lo que', 'ves.'],
		cuerpo: 'Cada avistamiento que reportas ayuda a conocer mejor el humedal. El Comité Ambiental revisa los reportes antes de publicarlos para la comunidad.',
	},
	cierre: {
		colontitulo: 'Descarga',
		titulo: ['Descárgala', 'antes de tu visita.'],
		cuerpo: 'Descarga el contenido con wifi y recorre el humedal aunque no haya señal.',
	},
};
