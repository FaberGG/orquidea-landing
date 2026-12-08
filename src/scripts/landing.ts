/**
 * Motor de movimiento de la landing (animation-style.md).
 * Igual que la referencia: un solo bucle lee el scroll (suavizado por Lenis) y escribe
 * variables de progreso 0–1 en `.landing`; el CSS las convierte en transformaciones.
 * La espiral de cartas se calcula aquí carta por carta.
 */
import Lenis from 'lenis';
import { gsap } from 'gsap';
import 'lenis/dist/lenis.css';

const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.querySelector<HTMLElement>('.landing');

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
	const $ = <T extends Element = HTMLElement>(s: string) => raiz.querySelector<T>(s)!;

	const header = document.querySelector<HTMLElement>('.header.flotante');
	const pildora = $('.pildora');
	const escena = $('.escena');
	const espiral = $('.espiral');
	const todas = [...espiral.querySelectorAll<HTMLElement>('.carta-escena')];
	const pantallaFichas = $('.tel-fichas .pantalla');
	const hoja = $('.hoja');
	const marcas = [...raiz.querySelectorAll<HTMLElement>('[data-t]')];
	const secciones = [...raiz.querySelectorAll<HTMLElement>('section[data-tema]')];
	const sec = (id: string) => $(`#${id}`);

	// Medidas (se recalculan al cambiar el tamaño de la página).
	let vh = 0, vw = 0, docH = 0, movil = false;
	let cartas: HTMLElement[] = [];
	let cw = 200, R = 440, dy = 30, porVuelta = 10, escalaUna = 1, yUna = 0;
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
		dy = movil ? 30 : 38;
		porVuelta = movil ? 8 : 10;
		escalaUna = (pantallaFichas.offsetWidth * 0.86) / cw;
		// Centro del teléfono dentro del bloque fijo (que mide lo mismo que la ventana).
		const tel = $('.tel-fichas');
		yUna = tel.offsetTop + tel.offsetHeight / 2 - vh / 2;
		for (const id of ['inicio', 'por-que', 'fichas', 'en-el-sendero', 'escanea', 'mapa', 'biodiversidad', 'comunidad']) {
			const el = sec(id);
			pos[id] = { top: absTop(el), alto: el.offsetHeight };
		}
		pos.hoja = { top: absTop(hoja), alto: hoja.offsetHeight };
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
	const secFichas = sec('fichas'), secQr = sec('escanea'), secMapa = sec('mapa');
	const rueda = $('.rueda');

	function cuadro(ahora: number) {
		const dt = Math.min(0.05, (ahora - ultimo) / 1000);
		ultimo = ahora;
		const s = lenis.scroll;

		// ---- Fases de la escena (medidas en la referencia) ----
		const intro = suave(clamp((ahora - t0) / 1600));
		const p1 = suave(tramo(s, 0, vh * 0.6)); // espiral → abanico
		const p2 = suave(tramo(s, vh * 0.55, vh * 1.15)); // abanico → una carta
		const fichas = pos.fichas;
		const ini = fichas.top + vh * 0.55; // el teléfono empieza a aparecer
		const phone = tramo(s, ini, ini + vh * 0.7);
		const dock = tramo(s, ini + vh * 0.7, ini + vh * 1.0);
		poner(secFichas, '--phone', phone);

		const mostrar = dock < 1;
		if (mostrar !== escenaVisible) {
			escena.style.visibility = mostrar ? 'visible' : 'hidden';
			escenaVisible = mostrar;
		}

		if (mostrar) {
			giro += dt * (360 / 55) * (1 - clamp(p1 * 6));
			tx = lerp(tx, px, 0.06);
			ty = lerp(ty, py, 0.06);
			const libre = 1 - p1;
			espiral.style.transform = `translateZ(${(-R * 0.8 * libre).toFixed(1)}px) rotateX(${(-7 - ty * 8) * libre}deg) rotateY(${tx * 12 * libre}deg)`;

			const n = cartas.length;
			const r = R * (0.35 + 0.65 * intro);
			const yEspiral = vh * 0.06;
			const yAbanico = -vh * 0.06;
			const escAbanico = movil ? 0.8 : 0.74;
			for (let i = 0; i < n; i++) {
				const theta = i * (360 / porVuelta) + giro;
				let thN = ((theta % 360) + 540) % 360 - 180; // (−180, 180]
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

				const c = cartas[i];
				c.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
				// Profundidad: las cartas del fondo se funden con la noche (opacidad = sin repintar).
				const sombra = libre * clamp((r - zH) / (2 * r)) * 0.6;
				c.style.setProperty('--o', (o * (1 - sombra)).toFixed(3));
			}
		}

		// ---- 03 Hoja que entra y sale girada ----
		const h = pos.hoja;
		poner(hoja, '--hin', tramo(s, h.top - vh * 1.05, h.top - vh * 0.05));
		poner(hoja, '--hout', tramo(s, h.top + h.alto - vh * 0.5, h.top + h.alto + vh * 0.3));

		// ---- 04 QR: entrada del teléfono y hoja de la estación ----
		const q = pos.escanea;
		poner(secQr, '--pq', tramo(s, q.top - vh * 0.7, q.top));
		const vs = tramo(s, q.top + vh * 0.45, q.top + vh * 0.9);
		poner(secQr, '--vs', suave(vs));
		poner(secQr, '--est', vs > 0 ? 1 : 0);

		// ---- 05 Sendero que se dibuja ----
		const m = pos.mapa;
		const trail = tramo(s, m.top - vh * 0.4, m.top + m.alto - vh * 1.1);
		poner(secMapa, '--trail', trail);
		for (const el of marcas) {
			const v = trail >= Number(el.dataset.t) - 0.001;
			if (el.classList.contains('visible') !== v) el.classList.toggle('visible', v);
		}

		// ---- 07 Rueda ----
		const c7 = pos.comunidad;
		poner(rueda, '--rueda', tramo(s, c7.top - vh, c7.top + c7.alto));

		// ---- Píldora y header: posición y tema según la sección visible ----
		poner(pildora, '--pillx', clamp(s / Math.max(1, docH - vh)));
		const tp = temaEn(s + vh - 50, phone);
		if (pildora.dataset.tema !== tp) pildora.dataset.tema = tp;
		if (header) {
			const th = temaEn(s + 36, phone);
			if (header.dataset.tema !== th) header.dataset.tema = th;
			const fondo = s > vh * 0.9;
			if (header.classList.contains('con-fondo') !== fondo) header.classList.toggle('con-fondo', fondo);
		}
	}

	function temaEn(y: number, phone: number) {
		let tema = 'oscuro';
		for (const el of secciones) {
			const p = pos[el.id];
			if (p && y >= p.top && y < p.top + p.alto) {
				tema = el.dataset.tema ?? 'oscuro';
				// Las fichas se superponen al capítulo 01: son claras solo cuando su fondo ya apareció.
				if (el.id === 'fichas' && phone < 0.5 && y < p.top + vh) tema = 'oscuro';
			}
		}
		return tema;
	}

	medir();
	new ResizeObserver(() => medir()).observe(document.body);
	window.addEventListener('resize', medir);
	gsap.ticker.add(() => cuadro(performance.now()));

	// Columnas de biodiversidad y videos: al entrar en pantalla.
	const io = new IntersectionObserver(
		(entradas) => {
			for (const e of entradas) {
				const el = e.target as HTMLElement;
				if (el instanceof HTMLVideoElement) {
					if (e.isIntersecting) el.play().catch(() => {});
					else el.pause();
				} else if (e.isIntersecting) el.classList.add('visible');
			}
		},
		{ threshold: 0.35 },
	);
	raiz.querySelectorAll('.columnas, video[data-autoplay]').forEach((el) => io.observe(el));

	// Anclas internas con scroll suave.
	raiz.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
		a.addEventListener('click', (e) => {
			e.preventDefault();
			lenis.scrollTo(a.getAttribute('href')!);
		}),
	);
}
