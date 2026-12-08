/**
 * Transición del capítulo 01 al 02 (medida en grail-app.com, que la hace con WebGL):
 * la carta se dobla y da una vuelta completa mientras el color del capítulo 02 se
 * expande desde el centro como una mancha de tinta.
 *
 * CSS 3D no puede curvar una superficie, así que aquí se usa WebGL directamente
 * (dos shaders pequeños, sin librerías). Si WebGL no está disponible, landing.ts
 * usa un respaldo en CSS: la carta gira sin doblarse y el color entra en círculo.
 */

type GL = WebGLRenderingContext;

function compilar(gl: GL, vs: string, fs: string) {
	const p = gl.createProgram()!;
	for (const [tipo, src] of [
		[gl.VERTEX_SHADER, vs],
		[gl.FRAGMENT_SHADER, fs],
	] as const) {
		const s = gl.createShader(tipo)!;
		gl.shaderSource(s, src);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
		gl.attachShader(p, s);
	}
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'programa');
	return p;
}

function contexto(canvas: HTMLCanvasElement, profundidad: boolean) {
	return canvas.getContext('webgl', {
		alpha: true,
		premultipliedAlpha: true,
		antialias: true,
		depth: profundidad,
		powerPreference: 'low-power',
	}) as GL | null;
}

/** Ajusta el lienzo al tamaño de la ventana. Devuelve true si cambió. */
function ajustar(canvas: HTMLCanvasElement, escala: number) {
	const w = Math.round(innerWidth * escala);
	const h = Math.round(innerHeight * escala);
	if (canvas.width === w && canvas.height === h) return false;
	canvas.width = w;
	canvas.height = h;
	return true;
}

// ---------------------------------------------------------------------------
// Carta que se dobla
// ---------------------------------------------------------------------------

const VS_CARTA = `
attribute vec2 a;
uniform vec2 uTam, uRes, uCentro;
uniform float uDoble, uGiro, uIncl, uF;
varying vec2 vUv;
varying float vLuz;
void main() {
	vUv = a;
	float x = (a.x - 0.5) * uTam.x;
	float y = (a.y - 0.5) * uTam.y;
	// Curvatura mayor arriba: la carta se enrolla como un cono, igual que en la referencia.
	float c = uDoble * 3.14159 / uTam.x * mix(1.75, 0.45, a.y);
	vec3 p = vec3(x, y, 0.0);
	vec3 n = vec3(0.0, 0.0, 1.0);
	if (c > 1e-4) {
		float t = x * c;
		p = vec3(sin(t) / c, y, (cos(t) - 1.0) / c);
		n = vec3(sin(t), 0.0, cos(t));
	}
	float cy = cos(uGiro), sy = sin(uGiro);
	p = vec3(cy * p.x + sy * p.z, p.y, -sy * p.x + cy * p.z);
	n = vec3(cy * n.x + sy * n.z, n.y, -sy * n.x + cy * n.z);
	float cx = cos(uIncl), sx = sin(uIncl);
	p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
	n = vec3(n.x, cx * n.y - sx * n.z, sx * n.y + cx * n.z);
	vLuz = abs(n.z);
	vec2 s = p.xy + uCentro;
	float w = (uF - p.z) / uF;
	gl_Position = vec4(s.x * 2.0 / uRes.x, -s.y * 2.0 / uRes.y, -p.z / 4000.0 * w, w);
}`;

const FS_CARTA = `
precision mediump float;
uniform sampler2D uFrente, uDorso;
uniform highp vec2 uTam;
varying vec2 vUv;
varying float vLuz;
void main() {
	// Esquinas redondeadas como .cara (border-radius: 6% / 4.3%).
	vec2 r = vec2(0.06, 0.043);
	vec2 q = max(abs(vUv - 0.5) - (0.5 - r), 0.0) / r;
	float px = 1.2 / (r.x * uTam.x);
	float a = 1.0 - smoothstep(1.0 - px, 1.0 + px, length(q));
	vec4 c = gl_FrontFacing ? texture2D(uFrente, vUv) : texture2D(uDorso, vec2(1.0 - vUv.x, vUv.y));
	float luz = mix(0.55, 1.0, vLuz);
	gl_FragColor = vec4(c.rgb * luz * a, a);
}`;

export interface Pliegue {
	listo: Promise<void>;
	dibujar(o: { cx: number; cy: number; w: number; h: number; doble: number; giro: number; incl: number }): void;
	limpiar(): void;
}

export function crearPliegue(canvas: HTMLCanvasElement, carta: HTMLElement): Pliegue | null {
	const gl = contexto(canvas, true);
	if (!gl) return null;
	let prog: WebGLProgram;
	try {
		prog = compilar(gl, VS_CARTA, FS_CARTA);
	} catch (e) {
		console.warn('[orquidea] shader de la carta:', e);
		return null;
	}
	const dpr = Math.min(devicePixelRatio || 1, 2);

	// Malla de 40 × 40 celdas en coordenadas 0–1 (v = 0 arriba).
	const N = 40;
	const vert = new Float32Array((N + 1) * (N + 1) * 2);
	for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++) (vert[k++] = i / N), (vert[k++] = j / N);
	const ind = new Uint16Array(N * N * 6);
	for (let j = 0, k = 0; j < N; j++)
		for (let i = 0; i < N; i++) {
			const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
			ind.set([a, b, c, b, d, c], k);
			k += 6;
		}
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, vert, gl.STATIC_DRAW);
	gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW);
	gl.useProgram(prog);
	const loc = gl.getAttribLocation(prog, 'a');
	gl.enableVertexAttribArray(loc);
	gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
	const u = (n: string) => gl.getUniformLocation(prog, n);
	const U = {
		tam: u('uTam'), res: u('uRes'), centro: u('uCentro'),
		doble: u('uDoble'), giro: u('uGiro'), incl: u('uIncl'), f: u('uF'),
	};
	gl.uniform1i(u('uFrente'), 0);
	gl.uniform1i(u('uDorso'), 1);
	gl.uniform1f(U.f, 1400);
	gl.enable(gl.DEPTH_TEST);
	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	// La malla va en sentido horario en pantalla (el eje y está invertido).
	gl.frontFace(gl.CW);

	const textura = (unidad: number, origen: HTMLCanvasElement) => {
		const t = gl.createTexture();
		gl.activeTexture(gl.TEXTURE0 + unidad);
		gl.bindTexture(gl.TEXTURE_2D, t);
		gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, origen);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	};

	let hayTexturas = false;
	const listo = (async () => {
		const [frente, dorso] = await texturasDeCarta(carta, 3);
		textura(0, frente);
		textura(1, dorso);
		hayTexturas = true;
	})();

	let visible = false;
	return {
		listo,
		dibujar(o) {
			if (!hayTexturas) return;
			if (ajustar(canvas, dpr)) gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(U.res, innerWidth, innerHeight);
			gl.uniform2f(U.tam, o.w, o.h);
			gl.uniform2f(U.centro, o.cx, o.cy);
			gl.uniform1f(U.doble, o.doble);
			gl.uniform1f(U.giro, o.giro);
			gl.uniform1f(U.incl, o.incl);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
			gl.drawElements(gl.TRIANGLES, ind.length, gl.UNSIGNED_SHORT, 0);
			if (!visible) canvas.style.visibility = 'visible';
			visible = true;
		},
		limpiar() {
			if (!visible) return;
			canvas.style.visibility = 'hidden';
			visible = false;
		},
	};
}

// ---------------------------------------------------------------------------
// Texturas: se dibujan a partir de la carta del DOM, con sus mismas medidas,
// para que el cambio entre la carta HTML y la de WebGL no se note.
// ---------------------------------------------------------------------------

/** Posición de un elemento relativa a la carta, sin las transformaciones de la escena. */
function caja(el: HTMLElement, raiz: HTMLElement) {
	let x = 0, y = 0;
	let e: HTMLElement | null = el;
	while (e && e !== raiz) {
		x += e.offsetLeft;
		y += e.offsetTop;
		e = e.offsetParent as HTMLElement | null;
	}
	return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function redondo(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, r);
	ctx.fill();
}

function fuente(el: Element) {
	const cs = getComputedStyle(el);
	return { css: `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, size: parseFloat(cs.fontSize), alto: parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2, color: cs.color };
}

/** Escribe un texto con saltos de línea como lo haría el navegador en ese ancho. */
function parrafo(ctx: CanvasRenderingContext2D, el: HTMLElement, raiz: HTMLElement, mayus = false) {
	const b = caja(el, raiz);
	const f = fuente(el);
	ctx.font = f.css;
	ctx.fillStyle = f.color;
	ctx.textBaseline = 'middle';
	let texto = el.textContent?.trim() ?? '';
	if (mayus) texto = texto.toUpperCase();
	const lineas: string[] = [];
	let actual = '';
	for (const p of texto.split(/\s+/)) {
		const prueba = actual ? `${actual} ${p}` : p;
		if (ctx.measureText(prueba).width > b.w + 0.5 && actual) {
			lineas.push(actual);
			actual = p;
		} else actual = prueba;
	}
	if (actual) lineas.push(actual);
	const alto = lineas.length > 1 ? b.h / lineas.length : Math.max(b.h, f.alto);
	lineas.forEach((l, i) => ctx.fillText(l, b.x, b.y + alto * (i + 0.5)));
}

function imagen(src: string) {
	return new Promise<HTMLImageElement>((ok, mal) => {
		const im = new Image();
		im.onload = () => ok(im);
		im.onerror = mal;
		im.src = src;
	});
}

async function texturasDeCarta(carta: HTMLElement, escala: number) {
	await document.fonts.ready;
	const w = carta.offsetWidth, h = carta.offsetHeight;
	const lienzo = () => {
		const c = document.createElement('canvas');
		c.width = Math.round(w * escala);
		c.height = Math.round(h * escala);
		const ctx = c.getContext('2d')!;
		ctx.scale(escala, escala);
		return [c, ctx] as const;
	};

	// Frente
	const frenteEl = carta.querySelector<HTMLElement>('.frente')!;
	const [cf, f] = lienzo();
	f.fillStyle = getComputedStyle(frenteEl).backgroundColor;
	f.fillRect(0, 0, w, h);
	const foto = frenteEl.querySelector<HTMLImageElement>('img');
	if (foto) {
		// Copia sin srcset: en la <img> original el tamaño natural viene corregido por densidad
		// y drawImage recortaría mal. La imagen ya está en caché.
		const im = await imagen(foto.currentSrc || foto.src);
		const r = Math.max(w / im.naturalWidth, h / im.naturalHeight);
		const sw = w / r, sh = h / r;
		f.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
	}
	const g = f.createLinearGradient(0, 0, 0, h);
	g.addColorStop(0.38, 'rgba(4,20,14,0)');
	g.addColorStop(1, 'rgba(4,20,14,0.92)');
	f.fillStyle = g;
	f.fillRect(0, 0, w, h);
	for (const sel of ['.chip', '.uicn', '.franja']) {
		const el = frenteEl.querySelector<HTMLElement>(sel);
		if (!el) continue;
		const b = caja(el, carta);
		f.fillStyle = getComputedStyle(el).backgroundColor;
		redondo(f, b.x, b.y, b.w, b.h, Math.min(b.w, b.h) / 2);
		if (sel !== '.franja') {
			const ft = fuente(el);
			f.font = ft.css;
			f.fillStyle = ft.color;
			f.textAlign = 'center';
			f.textBaseline = 'middle';
			const cs = getComputedStyle(el);
			if ('letterSpacing' in f) (f as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
			const t = cs.textTransform === 'uppercase' ? el.textContent!.trim().toUpperCase() : el.textContent!.trim();
			f.fillText(t, b.x + b.w / 2, b.y + b.h / 2 + ft.size * 0.04);
			f.textAlign = 'start';
			if ('letterSpacing' in f) (f as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
		}
	}
	for (const sel of ['.nombre', '.cientifico']) {
		const el = frenteEl.querySelector<HTMLElement>(sel);
		if (el) parrafo(f, el, carta);
	}

	// Dorso
	const dorsoEl = carta.querySelector<HTMLElement>('.dorso')!;
	const [cd, d] = lienzo();
	const csD = getComputedStyle(dorsoEl);
	d.fillStyle = csD.backgroundColor;
	d.fillRect(0, 0, w, h);
	// Textura: anillos desde la esquina superior derecha (repeating-radial-gradient de .dorso::before).
	const em = parseFloat(getComputedStyle(carta).fontSize);
	d.strokeStyle = 'rgba(7,34,25,0.16)';
	d.lineWidth = 2;
	for (let r = 1; r < Math.hypot(w, h); r += em * 0.9) {
		d.beginPath();
		d.arc(w, 0, r, 0, Math.PI * 2);
		d.stroke();
	}
	const logo = dorsoEl.querySelector<SVGSVGElement>('.dorso-logo');
	if (logo) {
		// Un SVG no tiene offsetLeft: se ubica como lo hace el CSS (padding 9 %, ancho 46 %, arriba a la derecha).
		const pad = w * 0.09, ancho = w * 0.46;
		const vb0 = logo.viewBox.baseVal;
		const copia = logo.cloneNode(true) as SVGSVGElement;
		copia.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
		copia.setAttribute('width', String(Math.round(ancho * 4)));
		copia.setAttribute('height', String(Math.round(ancho * 4 * (vb0 && vb0.width ? vb0.height / vb0.width : 1))));
		const svg = new XMLSerializer().serializeToString(copia);
		const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
		try {
			const im = await imagen(url);
			const vb = logo.viewBox.baseVal;
			const alto = ancho * (vb && vb.width ? vb.height / vb.width : im.naturalHeight / im.naturalWidth || 1);
			d.drawImage(im, w - pad - ancho, pad, ancho, alto);
		} catch {
			/* sin logo */
		} finally {
			URL.revokeObjectURL(url);
		}
	}
	for (const sel of ['.dorso-cat', '.dorso-n']) {
		const el = dorsoEl.querySelector<HTMLElement>(sel);
		if (el) parrafo(d, el, carta, sel === '.dorso-cat');
	}
	return [cf, cd] as const;
}

// ---------------------------------------------------------------------------
// Mancha de tinta
// ---------------------------------------------------------------------------

const VS_PLANO = `attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FS_TINTA = `
precision highp float;
uniform vec2 uRes, uC;
uniform float uP, uInv;
uniform vec3 uCol, uBorde;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ruido(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
	float v = 0.0, a = 0.5;
	for (int i = 0; i < 5; i++) { v += a * ruido(p); p *= 2.03; a *= 0.5; }
	return v;
}
void main() {
	float m = min(uRes.x, uRes.y) * 0.5;
	vec2 p = (gl_FragCoord.xy - uC) / m;
	float r = length(p);
	vec2 dir = p / max(r, 1e-4);
	// Invertida: un hueco que se cierra desde los bordes de la pantalla.
	float pp = mix(uP, (1.0 - uP) * 0.62, uInv);
	float borde = pp * 4.2;
	// Lóbulos grandes según el ángulo y bordes deshilachados finos.
	float lobulos = fbm(dir * 1.6 + 3.1);
	float fino = fbm(p * 5.0 + 7.7);
	float d = r - borde * (0.62 + 0.55 * lobulos) + (fino - 0.5) * 0.38 * min(borde, 1.3);
	float aa = 2.5 / m;
	float a = 1.0 - smoothstep(-aa, aa, d);
	// Salpicaduras justo fuera del borde.
	float gotas = step(0.8, fbm(p * 13.0 + 1.3)) * (1.0 - smoothstep(0.0, 0.22 * borde + 0.02, d));
	a = max(a, gotas);
	// Al principio, un halo suave detrás de la carta.
	float halo = exp(-r * r / (0.05 + borde * borde * 0.6)) * smoothstep(0.0, 0.06, uP) * (1.0 - smoothstep(0.12, 0.3, uP));
	a = max(a, halo * 0.85 * (1.0 - uInv));
	a = mix(a, 1.0 - a, uInv);
	vec3 col = mix(uBorde, uCol, smoothstep(0.0, 0.12, mix(-d, d, uInv)));
	gl_FragColor = vec4(col * a, a);
}`;

export interface Tinta {
	dibujar(p: number, cx: number, cy: number): void;
	limpiar(): void;
}

const rgb = (hex: string) => {
	const n = parseInt(hex.replace('#', ''), 16);
	return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
};

/** `invertir`: en vez de crecer desde el centro, el color entra desde los bordes y cierra un hueco. */
export function crearTinta(canvas: HTMLCanvasElement, color: string, borde: string, invertir = false): Tinta | null {
	const gl = contexto(canvas, false);
	if (!gl) return null;
	let prog: WebGLProgram;
	try {
		prog = compilar(gl, VS_PLANO, FS_TINTA);
	} catch (e) {
		console.warn('[orquidea] shader de la tinta:', e);
		return null;
	}
	// A media resolución: el borde es irregular y no necesita más detalle.
	const escala = Math.min(devicePixelRatio || 1, 2) * 0.5;
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	gl.useProgram(prog);
	const loc = gl.getAttribLocation(prog, 'a');
	gl.enableVertexAttribArray(loc);
	gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
	const u = (n: string) => gl.getUniformLocation(prog, n);
	const U = { res: u('uRes'), c: u('uC'), p: u('uP') };
	gl.uniform3f(u('uCol'), ...rgb(color));
	gl.uniform3f(u('uBorde'), ...rgb(borde));
	gl.uniform1f(u('uInv'), invertir ? 1 : 0);
	let visible = false;
	return {
		dibujar(p, cx, cy) {
			if (ajustar(canvas, escala)) gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(U.res, canvas.width, canvas.height);
			// Centro en píxeles del lienzo (y hacia arriba en WebGL).
			gl.uniform2f(U.c, (innerWidth / 2 + cx) * escala, (innerHeight / 2 - cy) * escala);
			gl.uniform1f(U.p, p);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			if (!visible) canvas.style.visibility = 'visible';
			visible = true;
		},
		limpiar() {
			if (!visible) return;
			canvas.style.visibility = 'hidden';
			visible = false;
		},
	};
}
