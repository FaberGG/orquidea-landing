/**
 * Motor de movimiento de la landing (animation-style.md).
 * Igual que la referencia: un solo bucle lee el scroll (suavizado por Lenis) y escribe
 * variables de progreso 0–1 en el elemento que las usa; el CSS las convierte en transformaciones.
 *
 * Línea de tiempo del principio (V = alto de la ventana, P = inicio del capítulo 01):
 *   0–0,45 V    el header sale con el scroll; el titular (con su franja) sube, se encoge y se desvanece.
 *   hasta P−0,9V la espiral sigue girando sola, sin recogerse.
 *   P−0,9–P−0,2V se recoge en abanico mientras sube el texto (visible bajo la primera línea).
 *   P−0,15–P+0,35V ya tapado por el texto, el abanico se reduce a una carta.
 *   F0         la carta ya salió de debajo del texto; F0 = final del capítulo 01.
 *   F0 + 0,6 V la carta se dobla y da una vuelta (WebGL) mientras entra la tinta del capítulo 02.
 *   +0,55–1 V  el teléfono aparece alrededor de la carta; +1–1,3 V la carta entra en la pantalla.
 *   Después, el capítulo 02 queda fijo y la hoja del capítulo 03 sube por encima.
 *
 * Transiciones siguientes:
 *   03 → 04  la hoja sale girando y descubre el capítulo 04, fijo debajo; sus textos entran entonces.
 *   04 → 05  los textos suben, el teléfono se encoge y desenfoca, y el verde entra desde los bordes.
 *   05 → 06  el mapa queda fijo, se encoge y se apaga mientras el capítulo 06 sube encima.
 *   06 → 07 → 08  el panel de la comunidad entra girado sobre el 06 fijo y sale girado descubriendo el final.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import 'lenis/dist/lenis.css';
import { crearPliegue, crearTinta } from './pliegue';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.querySelector<HTMLElement>('.landing');

// La pantalla final queda fija debajo del panel de la comunidad. Si no cabe en la pantalla
// (teléfonos bajos), deja de ser fija para que se pueda recorrer entera.
const cierre = document.querySelector<HTMLElement>('#descargar');
if (cierre) {
	const ajustarCierre = () => cierre.classList.toggle('alto', cierre.scrollHeight > window.innerHeight + 1);
	ajustarCierre();
	window.addEventListener('resize', ajustarCierre);
	new ResizeObserver(ajustarCierre).observe(cierre);
}

if (raiz && !reducido) iniciar(raiz);
else document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]').forEach((v) => (v.preload = 'metadata'));

function iniciar(raiz: HTMLElement) {
	document.documentElement.classList.add('anima');

	const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
	gsap.ticker.add((t) => lenis.raf(t * 1000));
	gsap.ticker.lagSmoothing(0);

	const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
	const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
	const tramo = (s: number, a: number, b: number) => clamp((s - a) / (b - a));
	const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
	const salida = (t: number) => 1 - (1 - t) * (1 - t);
	const $ = <T extends Element = HTMLElement>(s: string) => raiz.querySelector<T>(s)!;

	const header = document.querySelector<HTMLElement>('.header.flotante');
	const cabeza = $('.hero-cabeza');
	const pildora = $('.pildora');
	const escena = $('.escena');
	const espiral = $('.espiral');
	const todas = [...espiral.querySelectorAll<HTMLElement>('.carta-escena')];
	const pantallaFichas = $('.tel-fichas .pantalla');
	const hoja = $('.hoja');
	const aves = $('.en-linea');
	const filas = [...hoja.querySelectorAll<HTMLElement>('.fila')];
	const marcas = [...raiz.querySelectorAll<HTMLElement>('[data-t]')];
	const secciones = [...raiz.querySelectorAll<HTMLElement>('section[data-tema]')];
	// Entradas que dispara la línea de tiempo (no el IntersectionObserver): están tapadas cuando entran en pantalla.
	const grupo = (n: string) => [...raiz.querySelectorAll<HTMLElement>(`[data-grupo="${n}"]`)];
	const grupoFichas = grupo('fichas');
	const grupoQr = grupo('qr');
	const grupoMapa = grupo('mapa');
	const sec = (id: string) => $(`#${id}`);
	const secFichas = sec('fichas'), secQr = sec('escanea'), secMapa = sec('mapa'), secBio = sec('biodiversidad');
	const secComunidad = sec('comunidad'), secCierre = sec('descargar');
	const pila = $('.pila');
	const rueda = $('.rueda');

	// WebGL para el doblez de la carta y la tinta; si no hay WebGL, respaldo en CSS.
	const pliegue = crearPliegue($<HTMLCanvasElement>('.lienzo-carta'), todas[0]);
	const tinta = crearTinta($<HTMLCanvasElement>('.tinta'), '#e7f1ee', '#c3ddd2');
	const tintaQr = crearTinta($<HTMLCanvasElement>('.tinta-qr'), '#052f22', '#0e5a40', true);
	let pliegueListo = false;
	pliegue?.listo.then(() => (pliegueListo = true)).catch((e) => console.warn('[orquidea] carta WebGL no disponible:', e));
	if (!tinta) document.documentElement.classList.add('sin-gl');

	// Medidas (se recalculan al cambiar el tamaño de la página).
	let vh = 0, vw = 0, docH = 0, movil = false;
	let cartas: HTMLElement[] = [];
	let cw = 200, R = 440, dy = 30, porVuelta = 10, escalaUna = 1, yUna = 0;
	let F0 = 0, S3 = 0, finHoja = 0;
	let topesFila: number[] = [];
	const pos: Record<string, { top: number; alto: number }> = {};

	const absTop = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY;

	function medir() {
		vh = window.innerHeight;
		vw = window.innerWidth;
		docH = document.documentElement.scrollHeight;
		movil = vw < 768;
		const n = movil ? 12 : todas.length;
		cartas = todas.slice(0, n);
		todas.forEach((c, i) => (c.style.display = i < n ? '' : 'none'));
		cw = parseFloat(getComputedStyle(espiral).getPropertyValue('--carta-w')) || 200;
		R = movil ? Math.min(vw * 0.6, 260) : clamp(vw * 0.4, 420, 680);
		// Espiral abierta: más separación vertical entre cartas.
		dy = movil ? vh * 0.052 : vh * 0.068;
		porVuelta = movil ? 8 : 10;
		escalaUna = (pantallaFichas.offsetWidth * 0.86) / cw;
		// Centro del teléfono dentro del bloque fijo (que mide lo mismo que la ventana).
		const tel = $('.tel-fichas');
		yUna = tel.offsetTop + tel.offsetHeight / 2 - vh / 2;
		secFichas.style.setProperty('--ycarta', `${yUna.toFixed(1)}px`);
		for (const id of ['inicio', 'por-que', 'fichas', 'en-el-sendero', 'escanea']) {
			const el = sec(id);
			pos[id] = { top: absTop(el), alto: el.offsetHeight };
		}
		// Del 05 en adelante hay secciones fijas (sticky): su posición se suma desde la pila, que no lo es.
		let y = absTop(pila);
		for (const id of ['mapa', 'biodiversidad', 'comunidad', 'descargar']) {
			const el = sec(id);
			// El margen negativo del mapa ya lo tiene la pila (se colapsa con ella).
			if (id !== 'mapa') y += parseFloat(getComputedStyle(el).marginTop) || 0;
			pos[id] = { top: y, alto: el.offsetHeight };
			y += el.offsetHeight;
		}
		// Cada una queda fija cuando su borde inferior llega al fondo de la pantalla.
		for (const el of [secMapa, secBio]) el.style.setProperty('--tope', `${Math.min(0, vh - el.offsetHeight).toFixed(0)}px`);
		pila.style.setProperty('--fin-mapa', `${(pos.biodiversidad.top - pos.mapa.top).toFixed(0)}px`);
		F0 = pos['por-que'].top + pos['por-que'].alto;
		S3 = pos['en-el-sendero'].top;
		const padHoja = hoja.offsetTop; // padding superior de la sección
		finHoja = S3 + padHoja + hoja.offsetHeight; // = inicio del 04 + 100vh
		topesFila = filas.map((f) => S3 + padHoja + f.offsetTop);
	}

	// Posición de cada carta en el abanico: 0, +1, −1, +2, −2…
	const ranura = (i: number) => (i === 0 ? 0 : i % 2 ? (i + 1) / 2 : -i / 2);

	// Tilt con el puntero (solo escritorio), suavizado.
	let px = 0, py = 0, tx = 0, ty = 0;
	if (matchMedia('(pointer: fine)').matches) {
		window.addEventListener('pointermove', (e) => {
			px = (e.clientX / vw) * 2 - 1;
			py = (e.clientY / vh) * 2 - 1;
		});
	}

	let giro = 0;
	let ultimo = performance.now();
	const t0 = ultimo;
	let escenaVisible = true;
	// Cada variable se escribe solo en el elemento que la usa: una variable heredable en la raíz
	// obligaría a recalcular el estilo de toda la página en cada cuadro.
	const cache = new WeakMap<HTMLElement, Record<string, string>>();
	const poner = (el: HTMLElement, nombre: string, v: number) => {
		const s = v.toFixed(4);
		const vistos = cache.get(el) ?? {};
		if (vistos[nombre] === s) return;
		vistos[nombre] = s;
		cache.set(el, vistos);
		el.style.setProperty(nombre, s);
	};
	const clase = (el: Element | null, nombre: string, v: boolean) => {
		if (el && el.classList.contains(nombre) !== v) el.classList.toggle(nombre, v);
	};

	function cuadro(ahora: number) {
		const dt = Math.min(0.05, (ahora - ultimo) / 1000);
		ultimo = ahora;
		const s = lenis.scroll;

		// ---- 00 Al empezar el scroll, el header sale de la pantalla y el titular sube y se encoge.
		// Va un poco más lento que el scroll: termina a 0,45 V.
		const salidaInicio = tramo(s, 0, vh * 0.45);
		if (header) {
			poner(header, '--salida', salidaInicio);
			clase(header, 'oculto', salidaInicio > 0.9);
		}
		poner(cabeza, '--salida', salidaInicio);

		// ---- Fases de la escena ----
		const intro = suave(clamp((ahora - t0) / 1600));
		// La espiral sigue sola hasta que sube el texto del capítulo 01 (P = su inicio).
		const P = pos['por-que'].top;
		const p1 = suave(tramo(s, P - vh * 0.9, P - vh * 0.2)); // espiral → abanico, bajo la primera línea
		const p2 = suave(tramo(s, P - vh * 0.15, P + vh * 0.35)); // abanico → una carta, ya tapada
		const vuelta = tramo(s, F0, F0 + vh * 0.6); // doblez y giro
		const ink = tramo(s, F0 + vh * 0.02, F0 + vh * 0.62); // tinta del capítulo 02
		const phone = tramo(s, F0 + vh * 0.55, F0 + vh * 1.0);
		const dock = tramo(s, F0 + vh * 1.0, F0 + vh * 1.3);
		poner(secFichas, '--phone', phone);
		poner(secFichas, '--tintap', ink);
		poner(secFichas, '--lleno', tinta ? (ink >= 1 ? 1 : 0) : ink);
		const activo = ink > 0.55;
		for (const el of grupoFichas) clase(el, 'visto', activo);

		// Tinta (WebGL): solo se dibuja mientras crece; luego la sustituye el fondo CSS.
		if (tinta) {
			if (ink > 0 && ink < 1) tinta.dibujar(Math.pow(ink, 1.15), 0, yUna);
			else tinta.limpiar();
		}

		const mostrar = dock < 1;
		if (mostrar !== escenaVisible) {
			escena.style.visibility = mostrar ? 'visible' : 'hidden';
			escenaVisible = mostrar;
		}

		// La carta doblada de WebGL reemplaza a la carta HTML durante la vuelta.
		const conGL = pliegue !== null && pliegueListo;
		const enGL = conGL && vuelta > 0 && vuelta < 1;
		if (enGL) {
			const w = cw * escalaUna;
			const curva = Math.sin(Math.PI * vuelta);
			pliegue!.dibujar({
				cx: 0, cy: yUna, w, h: w * 1.4,
				doble: Math.pow(curva, 0.8) * 0.95,
				giro: suave(vuelta) * Math.PI * 2,
				incl: curva * 0.22,
			});
		} else pliegue?.limpiar();

		if (mostrar) {
			giro += dt * (360 / 55) * (1 - clamp(p1 * 6));
			tx = lerp(tx, px, 0.06);
			ty = lerp(ty, py, 0.06);
			const libre = 1 - p1;
			espiral.style.transform = `translateZ(${(-R * 0.8 * libre).toFixed(1)}px) rotateX(${(-7 - ty * 8) * libre}deg) rotateY(${tx * 12 * libre}deg)`;

			const n = cartas.length;
			const r = R * (0.35 + 0.65 * intro);
			const yEspiral = vh * 0.06;
			const yAbanico = -vh * 0.04;
			const escAbanico = movil ? 0.8 : 0.74;
			// Sin WebGL la carta gira igual, pero sin doblarse.
			const giroCSS = conGL ? 0 : suave(vuelta) * 360;
			for (let i = 0; i < n; i++) {
				const theta = i * (360 / porVuelta) + giro;
				const thN = ((theta % 360) + 540) % 360 - 180; // (−180, 180]
				const rad = (theta * Math.PI) / 180;
				const zH = r * Math.cos(rad);
				// Espiral
				const hx = r * Math.sin(rad), hy = (i - (n - 1) / 2) * dy + yEspiral, hz = zH;
				// Abanico
				const k = ranura(i), a = Math.abs(k);
				const fx = k * cw * 0.42 * escAbanico, fy = yAbanico + a * a * 7, fz = -a * 40;
				const fry = -k * 12, frz = k * 3, fo = a <= 3 ? 1 : 0;
				// Una carta (a la medida de la pantalla del teléfono)
				const ux = 0, uy = yUna, uz = -a * 2, uo = i === 0 ? 1 : 0;

				let x = lerp(hx, fx, p1), y = lerp(hy, fy, p1), z = lerp(hz, fz, p1);
				let ry = lerp(thN, fry, p1), rz = lerp(0, frz, p1), sc = lerp(1, escAbanico, p1);
				let o = lerp(intro, fo, p1);
				x = lerp(x, ux, p2); y = lerp(y, uy, p2); z = lerp(z, uz, p2);
				ry = lerp(ry, 0, p2); rz = lerp(rz, 0, p2); sc = lerp(sc, escalaUna, p2);
				o = lerp(o, uo, p2) * (i === 0 ? 1 - dock : 1);
				if (i === 0) {
					ry += giroCSS;
					if (enGL) o = 0;
				}

				const c = cartas[i];
				c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
				// Profundidad: las cartas del fondo se funden con la noche (opacidad = sin repintar).
				const sombra = (1 - p1) * clamp((r - zH) / (2 * r)) * 0.6;
				c.style.setProperty('--o', (o * (1 - sombra)).toFixed(3));
			}
		}

		// ---- 03 La hoja sube sobre el capítulo 02, que queda fijo ----
		const hin = tramo(s, S3 - vh, S3);
		poner(hoja, '--hin', hin);
		// Sale girando mientras su borde inferior cruza la pantalla y descubre el capítulo 04.
		const hout = tramo(s, finHoja - vh, finHoja);
		poner(hoja, '--hout', hout);
		clase(hoja, 'saliendo', hout > 0);
		poner(secFichas, '--tapa', hin);
		// Cada fila llega desde la derecha y tenue, como en la referencia.
		for (let i = 0; i < filas.length; i++) {
			const arribaFila = topesFila[i] - s;
			poner(filas[i], '--r', salida(tramo(vh * 0.97 - arribaFila, 0, vh * 0.42)));
		}

		// ---- 04 QR: fijo bajo la hoja; sus textos entran al descubrirse ----
		const q = pos.escanea;
		for (const el of grupoQr) clase(el, 'visto', hout > 0.62);
		const vs = tramo(s, q.top + vh * 1.15, q.top + vh * 1.6);
		poner(secQr, '--vs', suave(vs));
		poner(secQr, '--est', vs > 0 ? 1 : 0);
		// 04 → 05: al final del tramo fijo los textos suben, el teléfono se encoge y entra el verde.
		const finQr = q.top + q.alto - vh;
		const sal = tramo(s, finQr - vh * 0.85, finQr);
		const absorbe = tramo(sal, 0.2, 0.85);
		poner(secQr, '--sal', suave(sal));
		clase(secQr, 'saliendo', sal > 0);
		if (tintaQr) {
			if (absorbe > 0 && absorbe < 1) tintaQr.dibujar(Math.pow(absorbe, 0.8), 0, 0);
			else tintaQr.limpiar();
		}
		poner(secQr, '--lleno45', tintaQr ? (absorbe >= 1 ? 1 : 0) : absorbe);
		// El capítulo 05 (montado encima, transparente) aparece en su sitio cuando el verde ya cubrió.
		poner(secMapa, '--llega', tramo(sal, 0.86, 1));
		for (const el of grupoMapa) clase(el, 'visto', sal > 0.86);

		// ---- 05 Sendero que se dibuja ----
		const m = pos.mapa;
		// Se dibuja desde que el mapa aparece hasta que el capítulo 06 empieza a subir.
		const trail = tramo(s, m.top - vh * 0.1, pos.biodiversidad.top - vh);
		poner(secMapa, '--trail', trail);
		for (const el of marcas) clase(el, 'visible', trail >= Number(el.dataset.t) - 0.001);

		// ---- 05 → 06: el mapa fijo se encoge y se apaga mientras sube el capítulo 06 ----
		const b6 = pos.biodiversidad;
		poner(secMapa, '--sale', tramo(s, b6.top - vh, b6.top));
		clase(secMapa, 'tapado', s > b6.top + 2);

		// ---- 07 El panel de la comunidad entra girado sobre el 06, que queda fijo ----
		const c7 = pos.comunidad;
		poner(secComunidad, '--cin', tramo(s, c7.top - vh, c7.top));
		clase(secBio, 'tapado', s > c7.top + 2);
		poner(rueda, '--rueda', tramo(s, c7.top - vh, c7.top + c7.alto));

		// ---- 08 El panel sale girado y destapa la pantalla final, fija debajo ----
		// La pantalla final no se pinta hasta que el panel cubre todo; si no, se vería por las
		// esquinas del panel mientras entra girado, en lugar del capítulo 06.
		clase(secCierre, 'tapado', s < c7.top);
		const fin = tramo(s, docH - vh * 2, docH - vh);
		poner(secCierre, '--fin', fin);
		poner(secComunidad, '--fin', fin);
		clase(secComunidad, 'saliendo', fin > 0);

		// ---- Píldora: posición, tema y salida en la pantalla final ----
		poner(pildora, '--pillx', clamp(s / Math.max(1, docH - vh)));
		clase(pildora, 'oculta', s > docH - vh * 1.25);
		const tp = temaEn(s + vh - 50, ink, absorbe);
		if (pildora.dataset.tema !== tp) pildora.dataset.tema = tp;
	}

	function temaEn(y: number, ink: number, absorbe: number) {
		let tema = 'oscuro';
		for (const el of secciones) {
			const p = pos[el.id];
			if (p && y >= p.top && y < p.top + p.alto) {
				tema = el.dataset.tema ?? 'oscuro';
				// El capítulo 02 es claro solo cuando la tinta ya lo cubrió.
				if (el.id === 'fichas' && ink < 0.6 && y < F0 + vh) tema = 'oscuro';
				// El 04 pasa a oscuro cuando el verde del 05 lo cubre.
				if (el.id === 'escanea' && absorbe > 0.6) tema = 'oscuro';
			}
		}
		return tema;
	}

	medir();
	new ResizeObserver(() => medir()).observe(document.body);
	window.addEventListener('resize', medir);
	gsap.ticker.add(() => cuadro(performance.now()));

	// Entradas de elementos (animation-style.md §3), columnas de biodiversidad y videos.
	const io = new IntersectionObserver(
		(entradas) => {
			for (const e of entradas) {
				const el = e.target as HTMLElement;
				if (el instanceof HTMLVideoElement) {
					if (e.isIntersecting) el.play().catch(() => {});
					else el.pause();
				} else if (e.isIntersecting) {
					el.classList.add('visto', 'visible');
					io.unobserve(el);
				}
			}
		},
		{ rootMargin: '0px 0px -12% 0px' },
	);
	raiz.querySelectorAll('[data-entra]:not([data-grupo]), .columnas, video[data-autoplay]').forEach((el) => io.observe(el));

	// Tres aves que se turnan rápido en el titular del capítulo 03, solo mientras se ven.
	const totalAves = aves.children.length;
	let ave = 0;
	let reloj = 0;
	new IntersectionObserver(([e]) => {
		window.clearInterval(reloj);
		if (e.isIntersecting && totalAves > 1)
			reloj = window.setInterval(() => {
				ave = (ave + 1) % totalAves;
				aves.dataset.i = String(ave);
			}, 650);
	}).observe(aves);

	// Anclas internas con scroll suave.
	raiz.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
		a.addEventListener('click', (e) => {
			e.preventDefault();
			lenis.scrollTo(a.getAttribute('href')!);
		}),
	);
}
