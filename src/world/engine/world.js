// The open world: land, sky, sea, grass, town and Willy, drawn with three.js.
import * as T from 'three';
import { builders } from './buildings.js';
import { makeHero } from './hero.js';
import { Kit, hex } from './kit.js';
import { paintCloud, paintGround, paintLeaves, paintRock } from './paint.js';
import { COMMON, FRAGCOORD, SURF, VERTCOORD } from './shading.js';
import { CN, CZ, HALF, N, STOPS, fbm, mix, noise, rawH, rnd, sm } from './terrain.js';

const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/**
 * Builds the island and everything on it. Building takes a second or more, so it hands the
 * page back to the browser between steps; aborting `signal` stops it and frees the GPU.
 */
export async function makeWorld({ canvas: cv, map: mapCv, still = false, lite = false, model: bytes, skin: atlasImg, signal }) {
	let rest = performance.now();
	const breathe = async () => {
		if (performance.now() - rest < 12) return;
		await new Promise((r) => setTimeout(r));
		signal?.throwIfAborted();
		rest = performance.now();
	};
	T.ColorManagement.enabled = false;
	const V = (x, y, z) => new T.Vector3(x, y, z),
		sun = V(0.7, 0.6, 0.3).normalize();
	const gl = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', stencil: false });
	gl.outputColorSpace = T.LinearSRGBColorSpace;
	gl.setClearColor('#9ed4f2');
	gl.autoClear = false;
	const sc = new T.Scene(),
		cam = new T.PerspectiveCamera(46, 1.6, 0.15, 4000);
	const FS = lite ? 2048 : 4096,
		HS = lite ? 1024 : 1536,
		depthRT = (s) => {
			const r = new T.WebGLRenderTarget(s, s, {
				format: T.RedFormat,
				minFilter: T.NearestFilter,
				magFilter: T.NearestFilter,
				generateMipmaps: false
			});
			r.depthTexture = new T.DepthTexture(s, s, T.UnsignedIntType);
			r.depthTexture.minFilter = r.depthTexture.magFilter = T.NearestFilter;
			return r;
		},
		rF = depthRT(FS),
		rH = depthRT(HS),
		cF = new T.OrthographicCamera(-1, 1, 1, -1, 1, 1100),
		cH = new T.OrthographicCamera(-3.2, 3.2, 3.2, -3.2, 1, 60),
		mF = new T.Matrix4(),
		mH = new T.Matrix4();
	const U = {
		uSun: { value: sun },
		uT: { value: 0 },
		uEye: { value: cam.position },
		sF: { value: rF.depthTexture },
		sH: { value: rH.depthTexture },
		mF: { value: mF },
		mH: { value: mH },
		uTexel: { value: new T.Vector2(1 / FS, 1 / HS) }
	};

	// the land: height, slope and colour
	const cell = (2 * HALF) / (N - 1),
		cc = (2 * HALF) / (CN - 1),
		H = new Float32Array(N * N);
	for (let j = 0; j < N; j++) {
		await breathe();
		for (let i = 0; i < N; i++) H[j * N + i] = rawH(-HALF + i * cell, CZ - HALF + j * cell);
	}
	const at = (x, z) => {
		const u = Math.max(0, Math.min(N - 1.001, (x + HALF) / cell)),
			v = Math.max(0, Math.min(N - 1.001, (z - CZ + HALF) / cell)),
			i = u | 0,
			j = v | 0,
			a = u - i,
			b = v - j;
		return mix(mix(H[j * N + i], H[j * N + i + 1], a), mix(H[(j + 1) * N + i], H[(j + 1) * N + i + 1], a), b);
	};
	const slope = (x, z) => Math.hypot(at(x + 1.4, z) - at(x - 1.4, z), at(x, z + 1.4) - at(x, z - 1.4)) / 2.8;
	const pathX = (z) => mix(-2, STOPS[0].x + 4, sm(-8, -78, z)) + Math.sin(z * 0.09) * 5 * sm(-4, -20, z);
	const HOMES = [
		[-23, -31, 0.85, { w: 7.4, d: 6, f: 2, roof: '#c9573f' }],
		[8.5, -40, -1.0, { w: 6.4, d: 5.6, f: 1, roof: '#4f7f9b', wall: '#f3ead8', ac: '#c9573f' }],
		[-34, -46, 1.1, { w: 6.4, d: 5.6, f: 1, roof: '#d08a3c', ac: '#4f7f9b' }],
		[-55, -78, 1.0, { w: 7.6, d: 6.4, f: 3, roof: '#c9573f', shop: 1, ac: '#d8604a' }],
		[-60, -94, 1.5, { w: 7, d: 6, f: 2, roof: '#3f7f82', wall: '#f2d9b8', shop: 1, ac: '#3f8a8a' }],
		[-54, -110, 2.1, { w: 7.4, d: 6, f: 3, roof: '#d08a3c', wall: '#f7efe0' }],
		[-5, -76, -1.0, { w: 7.4, d: 6, f: 2, roof: '#3f7f82', shop: 1, ac: '#3f8a8a' }],
		[-6, -94, -1.6, { w: 7.2, d: 6, f: 3, roof: '#c9573f', wall: '#f2d9b8', ac: '#4f7f9b' }],
		[-12, -112, -2.2, { w: 7, d: 6, f: 2, roof: '#d08a3c', shop: 1, ac: '#d8604a' }],
		[70, -224, -1.0, { w: 7.4, d: 6.2, f: 3, roof: '#4f7f9b', wall: '#eef0ea', ac: '#33586e' }],
		[73, -240, -1.55, { w: 7.2, d: 6, f: 2, roof: '#5d7a5b', shop: 1, ac: '#5d7a5b' }],
		[66, -256, -2.1, { w: 7, d: 6, f: 3, roof: '#c9573f', wall: '#eadfce' }],
		[20, -222, 0.9, { w: 7, d: 6, f: 2, roof: '#4f7f9b', shop: 1, ac: '#d8604a' }],
		[16, -240, 1.5, { w: 7.4, d: 6, f: 3, roof: '#5d7a5b', wall: '#eef0ea', ac: '#33586e' }],
		[206, -222, -1.2, { w: 7.6, d: 6, f: 2, roof: '#c9573f', wall: '#fbf6ea', ac: '#5d7a5b' }],
		[-128, -236, -0.9, { w: 7.4, d: 6, f: 1, roof: '#c96a45', wall: '#fbf1dd', ac: '#3f8a8a' }]
	];
	const G1 = hex('#83b750'),
		G2 = hex('#5a9a4d'),
		G3 = hex('#b4c763'),
		GO = hex('#d9b95a'),
		SE = hex('#4a9358'),
		SA = hex('#efdcae'),
		PA = hex('#dcc394'),
		clear = (x, z, r) => HOMES.some((h) => Math.hypot(x - h[0], z - h[1]) < 5.4 + r);
	await breathe();
	const trees = [];
	for (let i = 0; i < 5200 && trees.length < 370; i++) {
		const x = (rnd(i) - 0.5) * 590,
			z = CZ + (rnd(i + 5000) - 0.5) * 590,
			h = at(x, z);
		if (
			h < 2.6 ||
			slope(x, z) > 0.5 ||
			Math.hypot(x, z) < 24 ||
			clear(x, z, 3.4) ||
			(Math.abs(x - pathX(z)) < 6 && z < 5 && z > -95) ||
			STOPS.some((s) => Math.hypot(x - s.x, z - s.z) < 27 || Math.hypot(x - s.x - s.ox, z - s.z - s.oz) < 15)
		)
			continue;
		if (noise(x * 0.03 + 70, z * 0.03) < 0.5 && rnd(i + 900) > 0.14) continue;
		if (Math.abs(x - 6) < 20 && z > -70 && z < 0) continue;
		if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < 6)) continue;
		trees.push({
			x,
			z,
			h,
			s: 0.85 + rnd(i + 77) * 0.7,
			pine: Math.hypot(x - 44, z + 260) < 95 ? 1 : 0,
			gold: Math.hypot(x + 152, z + 262) < 80
		});
	}
	[
		[-15, -11, 1.25],
		[20, -19, 1.35],
		[27, -7, 1],
		[-29, -20, 1.1],
		[16, -50, 1.2]
	].forEach(([x, z, s]) => trees.push({ x, z, h: at(x, z), s, pine: 0 }));
	const C = new Uint8Array(CN * CN * 4);
	for (let j = 0; j < CN; j++) {
		await breathe();
		for (let i = 0; i < CN; i++) {
			const x = -HALF + i * cc,
				z = CZ - HALF + j * cc,
				h = at(x, z),
				k = (j * CN + i) * 4;
			if (h < -2) {
				C.set([190, 175, 130, 0], k);
				continue;
			}
			const n = fbm(x * 0.03 + 9, z * 0.03),
				n2 = noise(x * 0.21, z * 0.21);
			let c = lerp3(lerp3(G2, G1, sm(0.3, 0.52, n)), G3, sm(0.5, 0.74, n + (n2 - 0.5) * 0.16)),
				m = 1;
			c = lerp3(c, SE, 0.75 * sm(105, 60, Math.hypot(x - 44, z + 260)));
			c = lerp3(c, GO, 0.85 * sm(100, 58, Math.hypot(x + 152, z + 262)));
			const f = sm(64, 52, Math.max(Math.abs(x - 178), Math.abs(z + 236)));
			if (f) c = lerp3(c, (Math.floor((x - 100) / 26) + Math.floor((z + 300) / 32)) % 2 ? GO : G3, f * 0.85);
			const be = sm(2, 1.1, h + (n - 0.5));
			c = lerp3(c, SA, be);
			m *= 1 - sm(2.6, 1.6, h);
			const wob = (noise(x * 0.7, z * 0.7) - 0.5) * 1.6;
			const lay = (p) => {
				c = lerp3(c, PA, p * 0.95);
				m *= 1 - p;
			};
			if (z < 2 && z > -96) lay(sm(2.2, 1.2, Math.abs(x - pathX(z)) + wob) * sm(-1, -6, z));
			STOPS.forEach((q) => lay(sm(16.5, 14, Math.hypot(x - q.x, z - q.z) + wob * 1.5)));
			HOMES.forEach((q) => {
				const d = Math.max(Math.abs(x - q[0]), Math.abs(z - q[1]));
				if (d < 9) {
					const s = Math.sin(q[2]),
						o = Math.cos(q[2]),
						fx = q[0] + s * 4.6,
						fz = q[1] + o * 4.6;
					lay(Math.max(sm(3.3, 2.1, Math.hypot(x - fx, z - fz) + wob * 0.7), sm(5.2, 4, Math.hypot(x - q[0], z - q[1]) + wob * 0.6)));
				}
			});
			C[k] = c[0] * 255;
			C[k + 1] = c[1] * 255;
			C[k + 2] = c[2] * 255;
			C[k + 3] = m * 255;
		}
	}
	await breathe();
	const HX = new Float32Array(N * N * 4);
	for (let j = 0; j < N; j++)
		for (let i = 0; i < N; i++) {
			const q = (a, b) => H[Math.max(0, Math.min(N - 1, j + b)) * N + Math.max(0, Math.min(N - 1, i + a))],
				x = q(-1, 0) - q(1, 0),
				z = q(0, -1) - q(0, 1),
				y = 2 * cell,
				l = Math.hypot(x, y, z),
				k = (j * N + i) * 4;
			HX[k] = H[j * N + i];
			HX[k + 1] = x / l;
			HX[k + 2] = y / l;
			HX[k + 3] = z / l;
		}
	const tex = (d, n, m, type, o = {}) => {
			const t = new T.DataTexture(d, n, m, T.RGBAFormat, type || T.UnsignedByteType);
			Object.assign(t, o);
			t.needsUpdate = true;
			return t;
		},
		tH = tex(HX, N, N, T.FloatType),
		tC = tex(C, CN, CN, 0, { magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }),
		aniso = gl.capabilities.getMaxAnisotropy(),
		tile = {
			wrapS: T.RepeatWrapping,
			wrapT: T.RepeatWrapping,
			magFilter: T.LinearFilter,
			minFilter: T.LinearMipmapLinearFilter,
			generateMipmaps: true,
			anisotropy: aniso
		};
	await breathe();
	const tG = Object.assign(new T.CanvasTexture(paintGround()), tile),
		[rk, rs] = paintRock(),
		tR = tex(rk, rs, rs, 0, tile);
	Object.assign(U, { tH: { value: tH }, tC: { value: tC }, tG: { value: tG }, tR: { value: tR } });
	const FIELD = `uniform sampler2D tH, tC; vec2 fuv(vec2 p){ return (vec2(p.x + ${HALF}., p.y - ${CZ}. + ${HALF}.) / ${cc.toFixed(6)} + .5) / ${CN}.; } vec4 gf(vec2 p){ vec2 q = clamp(vec2(p.x + ${HALF}., p.y - ${CZ}. + ${HALF}.) / ${cell.toFixed(6)}, vec2(0.), vec2(${N - 2}.)); ivec2 i = ivec2(floor(q)); vec2 f = fract(q); return mix(mix(texelFetch(tH, i, 0), texelFetch(tH, i + ivec2(1,0), 0), f.x), mix(texelFetch(tH, i + ivec2(0,1), 0), texelFetch(tH, i + ivec2(1,1), 0), f.x), f.y); }\n`;
	const ROCK = `uniform sampler2D tR; vec3 rock(vec3 w, inout vec3 N, float s){ vec2 a = abs(N.xz); float k = smoothstep(-.15, .15, a.x - a.y); vec3 p = texture(tR, vec2(w.z, w.y)*s).rgb, q = texture(tR, vec2(w.x, w.y)*s + .37).rgb, e = texture(tR, w.xz*s + .71).rgb; float up = smoothstep(.72, .9, abs(N.y)); vec3 t = mix(mix(q, p, k), e, up), d = t*2. - 1.; vec3 A = mix(mix(vec3(1.,0.,0.), vec3(0.,0.,1.), k), vec3(1.,0.,0.), up), B = mix(vec3(0.,1.,0.), vec3(0.,0.,1.), up); N = normalize(N + (A*d.x + B*d.y)*.85); float m = vn(w.xz*.07 + w.y*.05); vec3 c = mix(vec3(.68,.61,.53), vec3(.56,.55,.58), m); return c * (.52 + .95*t.b); }\n`;
	const SM = (vs, fs, o = {}) => {
		const { u, ...r } = o;
		return new T.ShaderMaterial({
			glslVersion: T.GLSL3,
			uniforms: { ...U, ...u },
			vertexShader: VERTCOORD + COMMON + vs,
			fragmentShader: 'out vec4 O;' + FRAGCOORD + COMMON + fs,
			...r
		});
	};
	const castF = new T.Scene(),
		castH = new T.Scene();
	castF.matrixWorldAutoUpdate = castH.matrixWorldAutoUpdate = false;
	const mesh = (g, m, o, cast) => {
		const q = new T.Mesh(g, m);
		q.frustumCulled = false;
		if (o) q.renderOrder = o;
		sc.add(q);
		if (cast) {
			const s = new T.Mesh(g, cast);
			s.frustumCulled = false;
			castF.add(s);
		}
		return q;
	};
	const solidCast = SM('void main(){ gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', 'void main(){ O = vec4(1.); }', {
		side: T.DoubleSide
	});

	mesh(
		new T.SphereGeometry(1800, 32, 20),
		SM(
			'out vec3 d; void main(){ d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + uEye, 1.); }',
			'in vec3 d; void main(){ vec3 n = normalize(d); float y = max(n.y, 0.); vec3 c = mix(vec3(.74,.90,.96), vec3(.38,.70,.94), smoothstep(0., .22, y)); c = mix(c, vec3(.13,.40,.80), smoothstep(.12, .72, y)); float s = max(dot(n, uSun), 0.); c += vec3(1.,.86,.6) * (pow(s, 7.) * .28 + pow(s, 60.) * .4 + smoothstep(.9993, .9996, s)*3.); vec2 sp = n.xz / (y + .22); float w = vn(vec2(sp.x*1.3 + sp.y*.5 + uT*.012, sp.y*7.)) * vn(vec2(sp.x*4. + 9., sp.y*17.)); c = mix(c, vec3(1.), smoothstep(.34, .7, w) * smoothstep(.16,.3,y) * .5); O = vec4(c, 1.); }',
			{ side: T.BackSide, depthWrite: false, depthTest: false }
		),
		-10
	);
	await breathe();
	// clouds, far ridges and the snow mountain
	const cl = [1, 2, 3].map((s) => {
			const t = new T.CanvasTexture(paintCloud(s));
			t.generateMipmaps = true;
			return t;
		}),
		clouds = [];
	[
		[-0.62, 1.15, 0],
		[-0.18, 0.8, 1],
		[0.3, 1.35, 2],
		[0.85, 1, 0],
		[1.5, 1.2, 1],
		[2.2, 0.9, 2],
		[2.9, 1.3, 0],
		[-1.25, 1.1, 2],
		[-1.9, 1.2, 1],
		[-2.6, 0.9, 0]
	].forEach(([a, s, k], i) => {
		const m = mesh(
			new T.PlaneGeometry(1180 * s, 590 * s),
			new T.MeshBasicMaterial({ map: cl[k], transparent: true, depthWrite: false, opacity: 0.97 }),
			-9
		);
		m.userData = { a, y: 175 * s - 26 + (i % 3) * 14 };
		clouds.push(m);
	});
	const ridge = (R, h, c, c2, seed, o) => {
		const p = [],
			q = [],
			A = 220;
		for (let i = 0; i < A; i++) {
			const f = (k) => {
					const a = (k / A) * 6.2832,
						y = h * (0.25 + fbm(Math.cos(a) * 5 + seed, Math.sin(a) * 5) ** 2 * 2.4);
					return [Math.sin(a) * R, y, -Math.cos(a) * R + CZ];
				},
				a = f(i),
				b = f(i + 1);
			const A0 = [a[0], -20, a[2]],
				B0 = [b[0], -20, b[2]];
			[A0, B0, b, A0, b, a].forEach((v) => {
				p.push(...v);
				q.push(...(v[1] < 0 ? hex(c2) : hex(c)));
			});
		}
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
		g.setAttribute('color', new T.Float32BufferAttribute(q, 3));
		mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), o);
	};
	ridge(1200, 120, '#8fc0e2', '#c9e6f3', 3, -8);
	{
		const g = new T.ConeGeometry(330, 250, 90, 26, true),
			P = g.attributes.position,
			c = [];
		for (let i = 0; i < P.count; i++) {
			const x = P.getX(i),
				y = P.getY(i),
				z = P.getZ(i),
				a = Math.atan2(z, x),
				t = (y + 125) / 250,
				w = 1 + (noise(a * 5 + 20, t * 5) - 0.5) * 0.4;
			const yy = t > 0.93 ? 108 : y;
			P.setXYZ(i, x * w * (1 - 0.3 * Math.sin(t * 3.1)), yy, z * w);
			const lit = x * 0.72 - z * 0.42 + (noise(a * 9, t * 9) - 0.5) * 260 > 0,
				snow = t + (noise(a * 13, 3) - 0.5) * 0.34 > 0.5;
			c.push(...hex(snow ? (lit ? '#ffffff' : '#b9d6f0') : lit ? '#96c4e3' : '#7fb0d6'));
		}
		g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
		const m = mesh(g, new T.MeshBasicMaterial({ vertexColors: true, depthWrite: true }), -7);
		m.position.set(230, 96, -980);
	}
	ridge(820, 62, '#79b3cf', '#b9dfe9', 9, -6);

	await breathe();
	mesh(
		new T.PlaneGeometry(3600, 3600, 1, 1).rotateX(-Math.PI / 2),
		SM(
			'out vec3 w; void main(){ w = position + vec3(uEye.x, 0., uEye.z); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
			FIELD +
				`in vec3 w; void main(){ vec2 a = abs(w.xz - vec2(0., ${CZ}.)); float dep = max(a.x, a.y) < ${HALF - 3}. ? -gf(w.xz).x : 9.; float D = length(w - uEye), fine = exp(-D*.012); vec2 q = w.xz; float n1 = vn(q*.32 + uT*vec2(.35,.2)), n2 = vn(q*.85 - uT*vec2(.4,.5)), n3 = vn(q*2.7 + uT*vec2(.7,-.5)); vec2 g = vec2(n1 - .5 + (n2 - .5)*.6 + (n3 - .5)*.35*fine, vn(q*.32 + 40. - uT*.25) - .5 + (vn(q*.85 + 9. + uT*.5) - .5)*.6 + (vn(q*2.7 + 7. - uT*.6) - .5)*.35*fine);
    float cl = mix(.07, .34, exp(-D*.022)); vec3 N = normalize(vec3(g.x*cl, 1., g.y*cl)), v = normalize(w - uEye), r = reflect(v, N); vec3 c = mix(vec3(.50,.89,.80), vec3(.13,.62,.72), smoothstep(.1, 3.6, dep)); c = mix(c, vec3(.05,.36,.60), smoothstep(3., 9., dep)*.85); c *= mix(1., .92 + .16*n2, fine); float fr = .06 + .8*pow(1. - max(dot(-v, N), 0.), 3.5); vec3 sky = mix(vec3(.80,.93,.98), vec3(.30,.60,.90), smoothstep(0., .5, max(r.y, 0.))); float sh = cloudShade(q) * (dep > 8. ? 1. : sunFar(w, vec3(0.,1.,0.))); c = mix(c * mix(.72, 1.04, sh), sky, fr); float s = max(dot(r, uSun), 0.); c += vec3(1.,.95,.8) * (smoothstep(.985, .998, s) * 1.5 + pow(s, 30.)*.18) * sh;
    float ca = smoothstep(.07, .0, abs(vn(q*.9 + g*1.5 + uT*.2) - .5)) * smoothstep(3.2, .3, dep) * fine; c += ca * vec3(.25,.30,.24); float e = dep + sin(uT*.8 + n1*7.)*.24 + (n2 - .5)*.5; float foam = smoothstep(.55, .12, e) + smoothstep(.12, .0, abs(e - 1.0 - .25*sin(uT*.6 + n1*4.))) * .55 * step(.42, n3); c = mix(c, vec3(.98,1.,.98) * mix(.8, 1.03, sh), clamp(foam, 0., 1.) * .92); O = vec4(air(c, w), 1.); }`
		),
		0
	);

	{
		const S = N - 1,
			g = new T.PlaneGeometry(2 * HALF, 2 * HALF, S, S).rotateX(-Math.PI / 2).translate(0, 0, CZ),
			P = g.attributes.position,
			Q = g.attributes.normal;
		for (let i = 0; i < P.count; i++) {
			P.setY(i, H[i]);
			Q.setXYZ(i, HX[i * 4 + 1], HX[i * 4 + 2], HX[i * 4 + 3]);
		}
		mesh(
			g,
			SM(
				'out vec3 w, n; void main(){ w = position; n = normal; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
				FIELD +
					ROCK +
					`uniform sampler2D tG; in vec3 w, n; void main(){ vec3 N = normalize(n), N0 = N; vec4 t = texture(tC, fuv(w.xz)); float a = texture(tG, w.xz*.17).r, b = texture(tG, mat2(.8,.6,-.6,.8)*w.xz*.043).r; vec3 c = t.rgb; float gr = (a - .5)*.62 + (b - .5)*.5; vec3 gc = c * (1. + gr*.62); vec3 e = texture(tR, w.xz*.23).rgb; vec3 pc = c * (.60 + .82*e.b) ; c = mix(pc, gc, smoothstep(.3, .7, t.a + gr*.5)); N = normalize(N + vec3(e.x - .5, 0., e.y - .5)*(1. - t.a)*.7);
      float rk = smoothstep(.80, .68, N0.y + gr*.16) * smoothstep(-.5, 1.2, w.y); if (rk > 0.) { vec3 M = N0; vec3 rc = rock(w, M, .085); rc = mix(rc, rc*vec3(.80,.86,.80), smoothstep(3., .5, w.y)*.7); float moss = smoothstep(.62, .78, M.y + gr*.3); rc = mix(rc, t.rgb*.92, moss*.7); c = mix(c, rc, rk); N = normalize(mix(N, M, rk)); } c *= mix(vec3(.70,.66,.56), vec3(1.), smoothstep(-.15, .55, w.y));
      float sh = sunFar(w, N0) * cloudShade(w.xz) * sunHero(w, N0); O = vec4(air(light(c, N, sh), w), 1.); }`
			),
			0,
			solidCast
		);
	}

	await breathe();
	// grass: a dense ring close by and a wider, coarser one beyond, both lit exactly like the ground under them
	const tuft = (nb, spread, wd, seg = 2) => {
		const p = [],
			ix = [];
		for (let b = 0; b < nb; b++) {
			const a = b * 2.4 + rnd(b + 60),
				x = (rnd(b + 3) - 0.5) * spread,
				z = (rnd(b + 8) - 0.5) * spread,
				h = 0.62 + rnd(b + 14) * 0.55,
				lx = Math.cos(a + 1.2) * (0.16 + rnd(b + 20) * 0.3),
				lz = Math.sin(a + 1.2) * (0.16 + rnd(b + 20) * 0.3),
				o = p.length / 3;
			for (let s = 0; s < seg; s++) {
				const v = s / seg,
					w = wd * (1 - v * 0.45);
				[-1, 1].forEach((q) => p.push(x + Math.cos(a) * w * q + lx * v * v, v * h, z + Math.sin(a) * w * q + lz * v * v));
			}
			p.push(x + lx, h, z + lz);
			for (let s = 0; s < seg - 1; s++) ix.push(o + s * 2, o + s * 2 + 1, o + s * 2 + 2, o + s * 2 + 2, o + s * 2 + 1, o + s * 2 + 3);
			const e = o + (seg - 1) * 2;
			ix.push(e, e + 1, e + 2);
		}
		return [p, ix];
	};
	const inst = ([pos, ix], arr) => {
		const g = new T.InstancedBufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
		if (ix) g.setIndex(ix);
		g.setAttribute('of', new T.InstancedBufferAttribute(new Float32Array(arr), 4));
		g.instanceCount = arr.length / 4;
		return g;
	};
	const who = { value: V(0, 0, 0) },
		ring = (box, n, sd) => {
			const a = [];
			for (let i = 0; i < n; i++) a.push(rnd(i + sd) * box, rnd(i + sd + 0.5) * box, rnd(i + sd + 0.25), rnd(i + sd + 0.75));
			return a;
		};
	const GV = (box, hgt, wide = '1.', extra = '') =>
		FIELD +
		`uniform vec2 uF; uniform vec3 uP; in vec4 of; out vec3 w, c, nn; out float tip, sh, k; void main(){ vec2 p = ${box ? `mod(of.xy - uF, ${box}.) - ${box / 2}. + uF` : 'of.xy'}; vec4 t = textureLod(tC, fuv(p), 0.), f = gf(p); float r = ${box ? `length(p - uF) / ${box / 2}.` : '0.'}; float s = ${box ? 'smoothstep(.35,.8,t.a) * smoothstep(1., .6, r) * smoothstep(.74,.84,f.z)' : '1.'} * (${hgt}); s *= smoothstep(.9, 2.6, length(vec3(p.x, f.x, p.y) - uEye)); float a = of.z * 6.28; vec3 q = position; q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz * (${wide}); q.y *= s; q.xz *= min(1., s*2.4); tip = position.y; float g = vn(p*.085 + vec2(uT*.85, uT*.35)), g2 = vn(p*.6 + uT*1.3); vec2 b = p + q.xz; b += (vec2(.42,.18) * (g - .2) + vec2(.10,.05)*(g2 - .5) + .02*sin(uT*3.5 + of.w*20.)) * tip * tip * s * 1.7; vec2 e = b - uP.xz; float ne = smoothstep(.95, .1, length(e)) * smoothstep(1.2, 0., abs(uP.y - f.x)); b += normalize(e + .001) * ne * tip * .3; q.y *= 1. - ne*.6; w = vec3(b.x, f.x + q.y - .03, b.y); c = t.rgb; k = g; nn = normalize(f.yzw); sh = sunFar(vec3(p.x, f.x + .15, p.y), nn) * cloudShade(p); ${extra} gl_Position = s < .03 ? vec4(2.,2.,2.,1.) : projectionMatrix * viewMatrix * vec4(w, 1.); }`;
	const GF =
		'in vec3 w, c, nn; in float tip, sh, k; void main(){ float t = clamp(tip, 0., 1.); vec3 q = c * mix(vec3(.66,.74,.70), vec3(1.13,1.11,1.0), t); float s = sh * mix(1., sunHero(w, nn), .9); q = light(q, nn, s); vec3 v = normalize(w - uEye); q += c * vec3(1.,.95,.5) * t * s * (.03 + .40*pow(max(dot(v, uSun), 0.), 3.)); q += vec3(.10,.10,.04) * smoothstep(.55,.9,k) * t * s; O = vec4(air(q, w), 1.); }';
	const HG = '.20 + .20*of.w + .34*vn(p*.16 + 5.)*vn(p*.045 + 2.)',
		f1 = { value: new T.Vector2() },
		f2 = { value: new T.Vector2() },
		f3 = { value: new T.Vector2() };
	const near = mesh(
			inst(tuft(6, 0.34, 0.0155, 3), ring(40, 44000, 0)),
			SM(GV(40, HG, '1. + .4*of.w'), GF, { side: T.DoubleSide, u: { uF: f1, uP: who } })
		),
		wide = mesh(
			inst(tuft(5, 1.0, 0.05), ring(170, 60000, 9000)),
			SM(GV(170, HG + ' + .05', '1. + .3*of.w', 's *= 1.;'), GF, { side: T.DoubleSide, u: { uF: f2, uP: who } })
		);
	{
		const p = [],
			P = (n, r, y, up) => {
				for (let i = 0; i < n; i++) {
					const a = (i / n) * 6.2832,
						q = (R, d, h) => [Math.cos(a + d) * R, y + h, Math.sin(a + d) * R],
						A = q(0, 0, 0),
						B = q(r * 0.7, -0.42, up * 0.7),
						Cc = q(r, 0, up * 0.75),
						D = q(r * 0.7, 0.42, up * 0.7);
					p.push(...A, ...B, ...Cc, ...A, ...Cc, ...D);
				}
			};
		P(5, 0.085, 1, 0.05);
		for (let i = 0; i < 5; i++) {
			const a = i * 1.2566;
			p.push(0, 1.045, 0, Math.cos(a) * 0.024, 1.03, Math.sin(a) * 0.024, Math.cos(a + 1.2566) * 0.024, 1.03, Math.sin(a + 1.2566) * 0.024);
		}
		p.push(-0.008, 0, 0, 0.008, 0, 0, 0, 1, 0);
		const n0 = 30,
			n1 = 45,
			id = p.filter((_, i) => i % 3 === 0).map((_, i) => (i < n0 ? 1 : i < n1 ? 2 : 0));
		const a = [];
		for (let i = 0; i < 2600; i++) {
			const h = i % 90,
				x = rnd(h + 400) * 60,
				z = rnd(h + 900) * 60,
				R = Math.sqrt(rnd(i + 0.4)) * 3.4,
				A = rnd(i + 0.1) * 6.28;
			a.push(x + Math.cos(A) * R, z + Math.sin(A) * R, rnd(h * 3 + 0.3), rnd(i + 0.6));
		}
		const g = inst([p], a);
		g.setAttribute('pt', new T.Float32BufferAttribute(id, 1));
		mesh(
			g,
			SM(
				'in float pt; out float part;' + GV(60, '.34 + .2*of.w', '.8 + .7*of.w', 'k = of.z; part = pt;'),
				'in float part; in vec3 w, c, nn; in float tip, sh, k; void main(){ vec3 q = part < .5 ? c*.8 : part > 1.5 ? vec3(1.,.78,.25) : k < .4 ? vec3(1.,.98,.94) : k < .62 ? vec3(1.,.80,.28) : k < .82 ? vec3(.55,.62,1.) : vec3(1.,.55,.50); q = light(q, vec3(0.,1.,0.), sh*sunHero(w, nn))*1.02; O = vec4(air(q, w), 1.); }',
				{ side: T.DoubleSide, u: { uF: f3, uP: who } }
			)
		);
	}
	{
		const a = [];
		for (let r = 0; r < 26; r++)
			for (let i = 0; i < 100; i++) {
				const x = 178 - 50 + i * 1.0,
					z = -236 - 48 + r * 3.7 + (rnd(i + r) - 0.5) * 0.4;
				if (Math.hypot(x - 178, z + 236) > 20 && Math.hypot(x - 164, z + 206) > 11 && !clear(x, z, 1) && at(x, z) > 3)
					a.push(x, z, rnd(i * 3 + r), rnd(i + r * 7));
			}
		mesh(
			inst(tuft(12, 0.5, 0.04, 3), a),
			SM(
				GV(0, '1.7 + .5*of.w', '1.4'),
				'in vec3 w, c, nn; in float tip, sh, k; void main(){ vec3 q = mix(vec3(.36,.52,.20), vec3(.98,.80,.36), smoothstep(.25,.9,tip)); O = vec4(air(light(q, nn, sh*mix(.6,1.,tip)), w), 1.); }',
				{ side: T.DoubleSide, u: { uF: f3, uP: who } }
			)
		);
	}

	await breathe();
	// buildings
	const K = new Kit(),
		B = builders(K, at),
		[TP, SE2, CM, SJ] = STOPS;
	HOMES.forEach((h) => B.house(...h));
	B.taipei(TP.x, TP.z);
	B.needle(SE2.x, SE2.z);
	B.barn(CM.x, CM.z);
	B.dome(SJ.x, SJ.z);
	STOPS.forEach((s) => B.marker(s.x + s.ox + 3.2, s.z + s.oz - 3.4));
	B.marker(5.2, -6.5);
	B.sign(-5.2, -6.5, 0.35);
	[-14, -30, -46, -62].forEach((z, i) => B.lamp(pathX(z) + (i % 2 ? 3 : -3), z));
	[
		[-20, -73],
		[-48, -73],
		[-20, -110],
		[-48, -110],
		[28, -216],
		[60, -216]
	].forEach((q) => B.lamp(...q));
	const run = (f, a, b, d) => {
		const p = [];
		for (let i = 0; i <= Math.abs(b - a) / d; i++) p.push(f(a + Math.sign(b - a) * i * d));
		return p;
	};
	B.fence(run((z) => [pathX(z) + 3.4, z], -17, -36, 2.3));
	B.fence(run((z) => [pathX(z) - 3.4, z], -8, -24, 2.3));
	B.fence(run((x) => [x, -184.5 - (x % 3) * 0.1], 168, 194, 2.4));
	{
		const pal = (x, z, L) => {
			const y = at(x, z);
			K.add(
				B.TUBE(
					[
						[x, y - 0.5, z],
						[x + 0.5, y + L * 0.5, z],
						[x + 1.5, y + L, z]
					],
					0.24,
					16,
					9
				),
				'#a98460',
				{ m: 2 }
			);
			for (let i = 0; i < 11; i++)
				for (let s = -1; s < 2; s += 2) {
					const g = new T.PlaneGeometry(4.6, 0.62, 9, 1).translate(2.3, s * 0.31, 0).rotateX(-Math.PI / 2),
						P = g.attributes.position;
					for (let k = 0; k < P.count; k++) {
						const u = P.getX(k),
							v = P.getZ(k),
							w = Math.sin(Math.min(1, (u / 4.6) * 0.93 + 0.05) * 3.1);
						P.setZ(k, v * w);
						P.setY(k, 0.95 * Math.sin(u * 0.62) - u * u * 0.115 - Math.abs(v * w) * 0.5);
					}
					g.computeVertexNormals();
					K.add(g, i % 2 ? '#4c9a4c' : '#69b053', { p: [x + 1.5, y + L, z], r: [0, i * 0.571 + x, 0] });
				}
		};
		[
			[-138, -248, 9],
			[-168, -250, 11],
			[-134, -276, 10],
			[-172, -276, 9],
			[-124, -262, 12],
			[-160, -244, 8]
		].forEach((q) => pal(...q));
	}
	const cards = [],
		puffs = (x, y, z, s, blobs, n, sz, hue, cy) =>
			blobs.forEach(([ox, oy, oz, r], b) => {
				const m = Math.round(n * r * r);
				for (let k = 0; k < m; k++) {
					const f = 1 - 2 * ((k + 0.5) / m),
						a = k * 2.4 + b,
						q = Math.sqrt(1 - f * f),
						rr = r * (0.86 + rnd(k + b * 9 + x) * 0.2),
						nx = Math.cos(a) * q,
						nz = Math.sin(a) * q;
					cards.push(
						x + (ox + nx * rr) * s,
						y + (oy + f * rr * 0.8) * s,
						z + (oz + nz * rr) * s,
						sz * (0.8 + rnd(k + x) * 0.5) * s,
						nx * 0.8 + ox * 0.18,
						f * 0.9 + (oy - cy) * 0.2,
						nz * 0.8 + oz * 0.18,
						hue
					);
				}
			});
	await breathe();
	trees.forEach((t, i) => {
		const y = t.h - 0.3,
			s = t.s,
			R = (n) => rnd(i * 7 + n);
		if (t.pine) {
			K.add(B.CY(0.12 * s, 0.34 * s, 9 * s, 9), '#7a5544', { p: [t.x, y + 4.4 * s, t.z], m: 2 });
			for (let k = 0; k < 9; k++) {
				const r = (2.7 - k * 0.27) * s,
					hh = (1.9 + k * 0.95) * s;
				for (let a = 0; a < 11 - k; a++) {
					const q = (a / (11 - k)) * 6.283 + k * 0.7 + i;
					for (let e = 0; e < 2; e++) {
						const f = e ? 0.5 : 0.92;
						cards.push(
							t.x + Math.cos(q) * r * f,
							y + hh - f * 0.55 * s,
							t.z + Math.sin(q) * r * f,
							(1.15 - k * 0.06) * s,
							Math.cos(q) * 0.8,
							0.55 - e * 0.1,
							Math.sin(q) * 0.8,
							4
						);
					}
				}
			}
			cards.push(t.x, y + 10.2 * s, t.z, 0.7 * s, 0, 1, 0, 4);
			return;
		}
		const lean = (R(1) - 0.5) * 0.8,
			bl = [
				[lean, 6.1, 0, 2.05],
				[1.75 + lean, 4.9, 0.7, 1.5],
				[-1.7 + lean, 5.0, -0.6, 1.6],
				[0.2, 4.7, -1.8, 1.4],
				[-0.3, 4.9, 1.8, 1.35]
			];
		K.add(
			B.TUBE(
				[
					[t.x, y - 0.3, t.z],
					[t.x + lean * 0.3 * s, y + 1.8 * s, t.z + 0.1 * s],
					[t.x + lean * s * 0.8, y + 4.2 * s, t.z],
					[t.x + lean * s, y + 6 * s, t.z]
				],
				0.27 * s,
				12,
				9
			),
			'#8a634e',
			{ m: 2 }
		).add(B.CY(0.3 * s, 0.52 * s, 0.9 * s, 9), '#8a634e', { p: [t.x, y + 0.2, t.z], m: 2 });
		bl.slice(1).forEach(([a, b, c]) =>
			K.add(
				B.TUBE(
					[
						[t.x + lean * 0.5 * s, y + 2.7 * s, t.z],
						[t.x + (a * 0.5 + lean * 0.3) * s, y + (b - 1.1) * s, t.z + c * 0.5 * s],
						[t.x + a * 0.9 * s, y + b * s, t.z + c * 0.9 * s]
					],
					0.11 * s,
					7,
					6
				),
				'#7d5946',
				{ m: 2 }
			)
		);
		puffs(t.x, y, t.z, s, bl, 15, 1.05, t.gold ? 1.9 : R(5) < 0.08 ? 2.9 : R(6), 5.2);
	});
	for (let i = 0, n = 0; i < 1600 && n < 150; i++) {
		const near0 = i < 200,
			x = near0 ? (rnd(i + 11) - 0.5) * 80 : (rnd(i + 11) - 0.5) * 560,
			z = near0 ? -rnd(i + 12) * 90 + 12 : CZ + (rnd(i + 12) - 0.5) * 560,
			h = at(x, z);
		if (
			h < 2.6 ||
			slope(x, z) > 0.6 ||
			Math.hypot(x, z) < 9 ||
			Math.abs(x - pathX(z)) < 4 ||
			clear(x, z, 0.6) ||
			STOPS.some((s) => Math.hypot(x - s.x, z - s.z) < 19 || Math.hypot(x - s.x - s.ox, z - s.z - s.oz) < 9)
		)
			continue;
		n++;
		puffs(
			x,
			h,
			z,
			0.55 + rnd(i) * 0.4,
			[
				[0, 0.5, 0, 1],
				[1, 0.35, 0.3, 0.75],
				[-0.8, 0.3, -0.4, 0.7]
			],
			20,
			0.62,
			rnd(i + 3) < 0.2 ? 2.9 : rnd(i + 4),
			0.3
		);
	}
	await breathe();
	// boulders
	const rocks = new Kit();
	{
		const ico = (x, y, z, s, sd) => {
			const g = new T.IcosahedronGeometry(1, 3),
				P = g.attributes.position,
				m = {};
			for (let i = 0; i < P.count; i++) {
				let [a, b, c] = [P.getX(i), P.getY(i), P.getZ(i)];
				for (let q = 0; q < 9; q++) {
					const u = rnd(sd + q) * 6.28,
						f = rnd(sd + q + 30) * 1.6 - 0.6,
						k = Math.sqrt(Math.max(0, 1 - f * f)),
						n = [Math.cos(u) * k, f, Math.sin(u) * k],
						d = a * n[0] + b * n[1] + c * n[2],
						L = 0.66 + rnd(sd + q + 60) * 0.16;
					if (d > L) {
						const e = (d - L) * 0.9;
						a -= n[0] * e;
						b -= n[1] * e;
						c -= n[2] * e;
					}
				}
				P.setXYZ(i, a, b, c);
			}
			g.computeVertexNormals();
			const nn = g.attributes.normal;
			for (let i = 0; i < P.count; i++) {
				const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(3)).join();
				(m[k] = m[k] || V(0, 0, 0)).add(V(nn.getX(i), nn.getY(i), nn.getZ(i)));
			}
			for (let i = 0; i < P.count; i++) {
				const v = m[[P.getX(i), P.getY(i), P.getZ(i)].map((q) => q.toFixed(3)).join()]
					.clone()
					.normalize()
					.lerp(V(nn.getX(i), nn.getY(i), nn.getZ(i)), 0.45)
					.normalize();
				nn.setXYZ(i, v.x, v.y, v.z);
			}
			rocks.add(g, '#ffffff', { p: [x, y, z], r: [0, rnd(sd) * 6, 0], s: [s * (1 + rnd(sd + 1) * 0.5), s * (0.7 + rnd(sd + 2) * 0.5), s] });
		};
		[
			[7.5, -8.8, 1.1],
			[9, -7.4, 0.6],
			[-9, 3, 0.8],
			[12, -26, 1.5],
			[14, -25, 0.8],
			[-11, -20, 0.7]
		].forEach(([x, z, s], i) => ico(x, at(x, z) + s * 0.15, z, s, i * 13 + 5));
		for (let i = 0, n = 0; i < 9000 && n < 170; i++) {
			const x = (rnd(i + 21) - 0.5) * 600,
				z = CZ + (rnd(i + 22) - 0.5) * 600,
				h = at(x, z),
				sl = slope(x, z);
			if (
				h < -1.5 ||
				clear(x, z, 2) ||
				STOPS.some((s) => Math.hypot(x - s.x, z - s.z) < 22 || Math.hypot(x - s.x - s.ox, z - s.z - s.oz) < 9) ||
				(Math.abs(x - pathX(z)) < 5 && z > -96 && z < 6)
			)
				continue;
			const big = sl > 0.75,
				shore = h < 1.6;
			if (!big && !shore && rnd(i) > 0.03) continue;
			if (shore && rnd(i) > 0.25) continue;
			n++;
			ico(x, h - (big ? 0.8 : 0), z, big ? 1.8 + rnd(i + 5) * 2.6 : 0.6 + rnd(i + 5) * 1.3, i);
		}
	}
	await breathe();
	const SV =
		'in vec3 color, mq; in float kd; out vec3 w, n, c; out vec3 q; out float k; void main(){ w = position; n = normal; c = color; q = mq; k = kd; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }';
	mesh(
		K.geo(),
		SM(
			SV,
			SURF +
				'in vec3 w, n, c, q; in float k; void main(){ vec3 N = normalize(n), v = normalize(uEye - w); if (dot(N, v) < 0. && !gl_FrontFacing) N = -N; vec3 G = N; float sh = sunFar(w, N) * sunHero(w, N); float glow; vec3 a = surface(c, q, w, N, v, sh, glow); sh *= mix(1., cloudShade(w.xz), .8); vec3 o = mix(light(a, N, sh), a, glow); if (k > .5) { vec3 h = normalize(v + uSun); o += vec3(1.,.93,.72) * pow(max(dot(N, h), 0.), 50.) * 1.1 * sh + c * pow(1. - max(dot(N, v), 0.), 3.) * .5; } O = vec4(air(o, w), 1.); }',
			{ side: T.DoubleSide }
		),
		0,
		solidCast
	);
	mesh(
		rocks.geo(),
		SM(
			SV,
			FIELD +
				ROCK +
				'in vec3 w, n, c, q; in float k; void main(){ vec3 N = normalize(n), M = N; vec3 a = rock(w, M, .16); vec4 t = texture(tC, fuv(w.xz)); float g = gf(w.xz).x; a = mix(a, t.rgb*.95, smoothstep(.60, .82, M.y + (vn(w.xz*2.) - .5)*.3) * t.a * .85); a = mix(a, a*vec3(.72,.78,.72), smoothstep(.6, 0., w.y - g)*.6); float sh = sunFar(w, N) * cloudShade(w.xz) * sunHero(w, N); O = vec4(air(light(a, M, sh), w), 1.); }'
		),
		0,
		solidCast
	);
	{
		const g = new T.InstancedBufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
		g.setIndex([0, 1, 2, 0, 2, 3]);
		const b = new T.InstancedInterleavedBuffer(new Float32Array(cards), 8);
		g.setAttribute('a', new T.InterleavedBufferAttribute(b, 4, 0));
		g.setAttribute('b', new T.InterleavedBufferAttribute(b, 4, 4));
		g.instanceCount = cards.length / 8;
		const tx = new T.CanvasTexture(paintLeaves());
		tx.anisotropy = 4;
		const LV =
				'in vec4 a, b; out vec2 q; out vec3 w, n, o; out float hu, id; void main(){ q = position.xy*.5 + .5; hu = b.w; n = normalize(b.xyz); id = h2(a.xz + a.y); vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float g = vn(a.xz*.12 + uT*.8); float t = id*6.28 + sin(uT*1.7 + a.x*.5 + a.y)*.10*g; vec2 p = mat2(cos(t), -sin(t), sin(t), cos(t)) * position.xy * a.w; o = a.xyz; w = a.xyz + R*p.x + Y*p.y; w.xz += vec2(.22,.10)*(g - .3)*smoothstep(0., 6., a.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
			m = { m: { value: tx } };
		mesh(
			g,
			SM(
				LV,
				'uniform sampler2D m; in vec2 q; in vec3 w, n, o; in float hu, id; void main(){ vec4 t = texture(m, q); float A = (t.a - .5) / max(fwidth(t.a), .0001) + .5; if (A < .5 || h2(gl_FragCoord.xy) > smoothstep(2.2, 6., length(w - uEye))) discard; vec3 lo = vec3(.13,.34,.24), mi = vec3(.33,.61,.25), hi = vec3(.70,.86,.36); if (hu > 3.5) { lo = vec3(.08,.27,.25); mi = vec3(.18,.46,.33); hi = vec3(.42,.68,.40); } else if (hu > 2.5) { lo = vec3(.62,.27,.42); mi = vec3(.94,.55,.64); hi = vec3(1.,.84,.84); } else if (hu > 1.5) { lo = vec3(.40,.41,.19); mi = vec3(.68,.66,.28); hi = vec3(.95,.84,.44); } else mi = mix(mi, vec3(.24,.56,.33), hu*.8); vec3 N = normalize(n); float sh = sunFar(o + N*.8, N) * cloudShade(w.xz); float d = dot(N, uSun)*.5 + .5 + (t.r - .85)*.55 + (id - .5)*.12; vec3 c = mix(lo, mi, smoothstep(.22,.52,d)*mix(.55, 1., sh)); c = mix(c, hi, smoothstep(.62,.95,d)*sh); vec3 v = normalize(w - uEye); c += hi * pow(max(dot(v, uSun), 0.), 5.) * .35 * sh; O = vec4(air(c, w), 1.); }',
				{ side: T.DoubleSide, u: m }
			),
			0,
			SM(LV, 'uniform sampler2D m; in vec2 q; void main(){ if (texture(m, q).a < .5) discard; O = vec4(1.); }', {
				side: T.DoubleSide,
				u: m
			})
		);
	}

	// light over the four places, drifting pollen, birds
	STOPS.forEach((s) => {
		const m = mesh(
			new T.CylinderGeometry(0.42, 0.42, 70, 20, 1, true).translate(0, 35, 0),
			SM(
				'out float y, q; out vec3 n, e; void main(){ vec4 p = modelMatrix*vec4(position,1.); y = position.y/70.; q = smoothstep(30., 120., length(uEye.xz - p.xz)); n = normal; e = normalize(uEye - p.xyz); gl_Position = projectionMatrix*viewMatrix*p; }',
				'in float y, q; in vec3 n, e; void main(){ float f = abs(dot(normalize(n), normalize(vec3(e.x,0.,e.z)))); O = vec4(vec3(.72,.95,1.), pow(1.-y, 1.6) * f * f * .30 * q); }',
				{ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }
			),
			5
		);
		m.position.set(s.x + s.ox + 3.2, at(s.x + s.ox + 3.2, s.z + s.oz - 3.4), s.z + s.oz - 3.4);
	});
	{
		const g = new T.OctahedronGeometry(0.34, 0),
			p = [[5.2, -6.5], ...STOPS.map((s) => [s.x + s.ox + 3.2, s.z + s.oz - 3.4])];
		p.forEach(([x, z]) => {
			const m = mesh(
				g,
				SM(
					'out vec3 n, w; void main(){ float a = uT*.9; mat2 r = mat2(cos(a), -sin(a), sin(a), cos(a)); vec3 q = position*vec3(1.,1.7,1.); q.xz = r*q.xz; n = normal; n.xz = r*n.xz; q.y += sin(uT*1.6)*.1; w = q + modelMatrix[3].xyz; gl_Position = projectionMatrix*viewMatrix*vec4(w,1.); }',
					'in vec3 n, w; void main(){ vec3 N = normalize(n), v = normalize(uEye - w); float f = max(dot(N, v), 0.); O = vec4(mix(vec3(.75,1.25,1.5), vec3(.25,.72,1.05), f) + pow(f, 8.)*.6, 1.); }'
				)
			);
			m.position.set(x, at(x, z) + 3.05, z);
		});
	}
	{
		const p = [];
		for (let i = 0; i < 260; i++) p.push(rnd(i) * 40, rnd(i + 300) * 12, rnd(i + 600) * 40);
		const g = new T.BufferGeometry();
		g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
		const m = new T.Points(
			g,
			SM(
				'uniform float uR; out float a; void main(){ vec3 p = position + vec3(uT*.9, sin(uT*.6 + position.x)*.8, uT*.4); p = mod(p - uEye, vec3(40.,12.,40.)) - vec3(20.,6.,20.) + uEye; vec4 v = viewMatrix * vec4(p, 1.); a = .5 + .5*sin(uT*2. + position.z*3.); a *= smoothstep(1.5, 4., -v.z); gl_PointSize = clamp(30. / -v.z, 1.5, 6.); gl_Position = projectionMatrix * v; }',
				'in float a; void main(){ float d = length(gl_PointCoord - .5); O = vec4(1.25,1.2,.95, smoothstep(.5,.1,d) * a * .8); }',
				{ transparent: true, depthWrite: false, u: { uR: { value: 1 } } }
			)
		);
		m.frustumCulled = false;
		sc.add(m);
	}
	const birds = [...Array(7)].map(() => {
		const g = new T.BufferGeometry();
		g.setAttribute(
			'position',
			new T.Float32BufferAttribute([0, 0, 0.5, 0, 0, -0.4, -1.5, 0, -0.3, 0, 0, 0.5, 1.5, 0, -0.3, 0, 0, -0.4], 3)
		);
		return mesh(g, new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }));
	});

	// Willy
	const tA = new T.Texture(atlasImg);
	tA.flipY = false;
	tA.anisotropy = aniso;
	tA.needsUpdate = true;
	const hero = makeHero(bytes, tA, SM),
		me = hero.root;
	sc.add(me);
	const hc = hero.casters.map(([q, m]) => {
		const s = new T.Mesh(q.geometry, m);
		s.frustumCulled = false;
		s.matrixAutoUpdate = false;
		s.matrixWorld = q.matrixWorld;
		castH.add(s);
		return [s, q];
	});

	// the big shadow map never changes, so it is drawn once
	{
		const c = V(0, 0, CZ);
		cF.position.copy(c).addScaledVector(sun, 520);
		cF.up.set(0, 1, 0);
		cF.lookAt(c);
		cF.updateMatrixWorld();
		const inv = cF.matrixWorld.clone().invert(),
			b = new T.Box3(),
			v = V(0, 0, 0);
		[-300, 300].forEach((x) => [-300, 300].forEach((z) => [-3, 45].forEach((y) => b.expandByPoint(v.set(x, y, CZ + z).applyMatrix4(inv)))));
		STOPS.forEach((s) => b.expandByPoint(v.set(s.x, 78, s.z).applyMatrix4(inv)));
		Object.assign(cF, {
			left: b.min.x,
			right: b.max.x,
			bottom: b.min.y,
			top: b.max.y,
			near: Math.max(1, -b.max.z - 40),
			far: -b.min.z + 30
		});
		cF.updateProjectionMatrix();
		mF.multiplyMatrices(cF.projectionMatrix, inv);
	}
	const shade = (rt, scene, c) => {
			gl.setRenderTarget(rt);
			gl.clear();
			gl.render(scene, c);
		},
		bl = { a: U.sF.value, b: U.sH.value },
		unbind = () => {
			U.sF.value = null;
			U.sH.value = null;
		},
		bind = () => {
			U.sF.value = bl.a;
			U.sH.value = bl.b;
		};

	await breathe();
	// picture finishing: soft contact shade, glow, colour
	const fsG = new T.BufferGeometry();
	fsG.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
	const fsS = new T.Scene(),
		fsM = new T.Mesh(fsG);
	fsM.frustumCulled = false;
	fsS.add(fsM);
	const PM = (f, u, o = {}) =>
			new T.ShaderMaterial({
				glslVersion: T.GLSL3,
				uniforms: u,
				vertexShader: 'out vec2 q; void main(){ q = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }',
				fragmentShader: 'in vec2 q; out vec4 O; ' + f,
				depthTest: false,
				depthWrite: false,
				...o
			}),
		t2 = () => ({ value: null }),
		v2 = () => ({ value: new T.Vector2() });
	const aoM = PM(
		'uniform sampler2D tD; uniform mat4 iP; uniform vec2 px; uniform float pj; vec3 vp(vec2 u){ vec4 p = iP * vec4(vec3(u, textureLod(tD, u, 0.).r)*2. - 1., 1.); return p.xyz / p.w; } void main(){ vec3 P = vp(q); if (-P.z > 110.) { O = vec4(1.); return; } vec3 l = P - vp(q - vec2(px.x, 0.)), r = vp(q + vec2(px.x, 0.)) - P, d = P - vp(q - vec2(0., px.y)), u = vp(q + vec2(0., px.y)) - P; vec3 N = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u)); float R = mix(.55, 2.2, smoothstep(4., 40., -P.z)), sr = min(R * pj / -P.z, .11), a0 = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))))*6.283, o = 0.; for (int i = 0; i < 12; i++) { float k = (float(i) + .5)/12., a = a0 + float(i)*2.4; vec3 v = vp(q + vec2(cos(a), sin(a)*px.y/px.x)*sr*k) - P; float vv = dot(v, v); o += max(dot(v, N) - .012*-P.z*.15 - .02, 0.) / (vv + .03) * max(0., 1. - vv/(R*R)) * R; } float A = clamp(1. - o*.17, 0., 1.); O = vec4(mix(A, 1., smoothstep(70., 110., -P.z))); }',
		{ tD: t2(), iP: { value: cam.projectionMatrixInverse }, px: v2(), pj: { value: 1 } }
	);
	const blM = PM(
		'uniform sampler2D tA, tD; uniform vec2 px; float lz(vec2 u){ float d = textureLod(tD, u, 0.).r; return 1./(1.0001 - d); } void main(){ float z = lz(q), s = 0., w = 0.; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec2 u = q + (vec2(x, y) + .5)*px; float k = 1./(.02 + abs(lz(u) - z)/z); s += texture(tA, u).r*k; w += k; } O = vec4(s/w); }',
		{ tA: t2(), tD: t2(), px: v2() }
	);
	const dnM = PM(
		'uniform sampler2D tA; uniform vec2 px; uniform float th; void main(){ vec3 c = texture(tA, q + px*vec2(-1.,-1.)).rgb + texture(tA, q + px*vec2(1.,-1.)).rgb + texture(tA, q + px*vec2(-1.,1.)).rgb + texture(tA, q + px).rgb; c = min(c*.25, vec3(6.)); if (th > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(th, th + .35, l) ; } O = vec4(c, 1.); }',
		{ tA: t2(), px: v2(), th: { value: 0 } }
	);
	const upM = PM(
		'uniform sampler2D tA; uniform vec2 px; void main(){ vec3 c = texture(tA, q).rgb*2.; c += texture(tA, q + px*vec2(1.,0.)).rgb + texture(tA, q - px*vec2(1.,0.)).rgb + texture(tA, q + px*vec2(0.,1.)).rgb + texture(tA, q - px*vec2(0.,1.)).rgb; O = vec4(c/6.*.8, 1.); }',
		{ tA: t2(), px: v2() },
		{ transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor }
	);
	const coM = PM(
		'uniform sampler2D tM, tO, tB; uniform float sun; void main(){ vec3 c = texture(tM, q).rgb; float a = texture(tO, q).r; c *= mix(vec3(.40,.42,.58), vec3(1.), a); c += texture(tB, q).rgb*.17; float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, 1.04); c = mix(c, c*c*(3. - 2.*c), step(c, vec3(1.))*.22); c = mix(c, .82 + .18*tanh((c - .82)/.18), step(.82, c)); c *= mix(vec3(.985,.995,1.03), vec3(1.015,1.0,.975), smoothstep(.2, .8, l)); vec2 v = q - .5; c *= 1. - dot(v, v)*.22; c += (fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) - .5)/255.; O = vec4(c, 1.); }',
		{ tM: t2(), tO: t2(), tB: t2(), sun: { value: 0 } }
	);
	const pass = (m, rt) => {
		fsM.material = m;
		gl.setRenderTarget(rt);
		gl.render(fsS, cam);
	};
	let R = null;
	const HF = { type: T.HalfFloatType, depthBuffer: false };
	const sizeRT = (w, h) => {
		if (R)
			Object.values(R)
				.flat()
				.forEach((r) => r.dispose());
		const main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: 4 });
		main.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType);
		const hw = Math.ceil(w / 2),
			hh = Math.ceil(h / 2),
			o = { depthBuffer: false, format: T.RedFormat };
		R = {
			main,
			ao: new T.WebGLRenderTarget(hw, hh, o),
			ab: new T.WebGLRenderTarget(hw, hh, o),
			b: [1, 2, 3, 4, 5].map((k) => new T.WebGLRenderTarget(Math.max(1, w >> k), Math.max(1, h >> k), HF))
		};
	};

	const S = {
		p: V(0, at(0, 0), 0),
		vy: 0,
		yaw: Math.PI - 0.12,
		sp: 0,
		ph: 0,
		cy: 0.06,
		cp: 0.1,
		air: 0,
		fly: 0,
		bank: 0,
		k: {},
		t: 0,
		goal: null,
		auto: !still,
		wait: 3.2,
		next: 0,
		lk: null,
		d: 4.8
	};
	S.p.y = at(0, 0);
	const eye = V(0, 0, 0),
		look = V(0, 0, 0),
		tmp = V(0, 0, 0);
	const jump = () => {
		if (!S.air) {
			S.vy = 7.4;
			S.air = 1;
		} else S.fly = S.fly ? 0 : 1;
	};
	const go = (i) => {
		S.goal = i;
		S.far = Math.hypot(STOPS[i].x - S.p.x, STOPS[i].z - S.p.z);
		if (S.far > 40) S.launch = 1.1;
	};
	const step = (dt) => {
		S.t += dt;
		const k = S.k;
		let ix = (k.r || 0) - (k.l || 0),
			iz = (k.u || 0) - (k.d || 0),
			want = null,
			sp = 0;
		if (S.auto && S.goal == null) {
			S.wait -= dt;
			if (S.wait < 0) {
				go(S.next);
				S.next = (S.next + 1) % 4;
			}
		}
		if (S.goal != null) {
			const g = STOPS[S.goal],
				dx = g.x + g.ox - S.p.x,
				dz = g.z + g.oz - S.p.z,
				d = Math.hypot(dx, dz);
			want = Math.atan2(dx, dz);
			sp = S.air ? Math.min(17, 5 + d * 0.45) : 6.4;
			if (S.launch) {
				S.launch -= dt;
				if (S.launch <= 0) {
					S.launch = 0;
					S.vy = 23;
					S.air = 1;
				}
			}
			if (d < 44 && S.fly) S.sink = Math.max(3, Math.min(13, (S.p.y - at(S.p.x, S.p.z)) / (d / 13)));
			if (d < 3) {
				S.see = S.goal;
				S.goal = null;
				S.wait = 11;
				sp = 0;
				want = null;
			}
			S.see = null;
			if (d < 3) S.see = STOPS.indexOf(g);
		} else if (ix || iz) {
			S.see = null;
			want = S.cy + Math.atan2(-ix, -iz);
			sp = S.air ? 14 : 6.4 * Math.min(1, Math.hypot(ix, iz));
			if (iz >= 0) S.cy -= ix * dt * 0.75;
		}
		if (S.see != null) {
			const g = STOPS[S.see],
				a = Math.atan2(g.ox, g.oz) + 0.1;
			let c = a - S.cy;
			c = Math.atan2(Math.sin(c), Math.cos(c));
			S.cy += c * Math.min(1, dt * 1.8);
			want = a + 0.5;
			S.cp += (-0.03 - S.cp) * Math.min(1, dt * 1.5);
		} else if (S.goal != null) S.cp += (0.12 - S.cp) * Math.min(1, dt);
		if (want != null) {
			let q = want - S.yaw;
			q = Math.atan2(Math.sin(q), Math.cos(q));
			S.yaw += q * Math.min(1, dt * (S.fly ? 2.6 : 9));
			S.bank += (Math.max(-0.5, Math.min(0.5, q)) - S.bank) * dt * 4;
			if (S.goal != null && S.see == null) {
				let c = S.yaw + Math.PI + 0.16 - S.cy;
				c = Math.atan2(Math.sin(c), Math.cos(c));
				S.cy += c * Math.min(1, dt * 1.3);
			}
		} else S.bank *= 1 - Math.min(1, dt * 4);
		S.sp += (sp - S.sp) * Math.min(1, dt * (S.air ? 2.2 : 7));
		S.p.x = Math.max(-300, Math.min(300, S.p.x + Math.sin(S.yaw) * S.sp * dt));
		S.p.z = Math.max(-460, Math.min(125, S.p.z + Math.cos(S.yaw) * S.sp * dt));
		const g = at(S.p.x, S.p.z),
			fl = Math.max(g, 0);
		if (g < 0.15 && S.p.y < 2.2) {
			S.vy = 11;
			S.air = 1;
			S.fly = 1;
		}
		if (S.air) {
			S.vy -= 17 * dt;
			const hi = S.p.y - fl;
			if (S.vy < 0 && hi > 3 && !S.sink) S.fly = 1;
			if (S.fly && S.vy < -1.7) S.vy += (-(S.sink ? S.sink : g < 1 && hi < 6 ? 0 : 1.7) - S.vy) * Math.min(1, dt * 9);
			S.p.y += S.vy * dt;
			if (S.goal != null && S.fly && hi < 5 && !S.sink) S.vy = Math.max(S.vy, 5);
			if (S.p.y <= g) {
				S.p.y = g;
				S.air = 0;
				S.vy = 0;
				S.fly = 0;
				S.sink = 0;
			}
		} else {
			if (S.p.y - g > 0.9) S.air = 1;
			else S.p.y = g;
		}
		S.ph += (dt * S.sp) / 3.7;
	};
	const pose = () => {
		const t = still ? 1 : S.t;
		S.f = mix(S.f || 0, S.fly, 0.14);
		S.a = mix(S.a || 0, S.air, 0.22);
		S.w = mix(S.w || 0, S.see != null && S.wait > 2.4 && !still ? 1 : 0, 0.1);
		me.position.copy(S.p);
		me.rotation.set(0, S.yaw, 0);
		me.rotateZ(-S.bank * 0.7 * S.f);
		hero.pose({
			t,
			ph: S.ph,
			run: sm(1.8, 4.2, S.sp),
			move: S.air ? 0 : sm(0.1, 1.4, S.sp),
			air: S.a,
			fly: S.f,
			look: (1 - sm(0, 1, S.sp)) * Math.sin(t * 0.45) * 0.6,
			smile: 0.55,
			wave: S.w
		});
	};
	const view = (dt) => {
		const w = cv.clientWidth,
			h = cv.clientHeight,
			nar = w < h,
			d0 = (nar ? 5.8 : 4.5) + S.sp * 0.12 + S.fly * 3.2;
		S.d += (d0 - S.d) * Math.min(1, dt * 1.6);
		const cp = Math.min(1.1, S.cp + 0.3 * (S.f || 0));
		const cx = S.p.x + Math.sin(S.cy) * Math.cos(cp) * S.d,
			cz = S.p.z + Math.cos(S.cy) * Math.cos(cp) * S.d;
		tmp.set(cx, S.p.y + 1.35 + Math.sin(cp) * S.d, cz);
		tmp.y = Math.max(tmp.y, at(cx, cz) + 0.9, 1);
		const q = S.lk ? Math.min(1, dt * 7) : 1;
		eye.lerp(tmp, q);
		const r = nar ? 0 : 0.95 + S.d * 0.06;
		tmp.set(
			S.p.x + Math.cos(S.cy) * r,
			S.p.y + 1.62 + (S.up = mix(S.up || 0, S.card && w < 768 ? -1.05 : S.see != null ? 0.35 : 0, Math.min(1, dt * 2))),
			S.p.z - Math.sin(S.cy) * r
		);
		look.lerp(tmp, q);
		S.lk = 1;
		cam.position.copy(eye);
		cam.lookAt(look);
		cam.updateMatrixWorld();
	};
	let cap = lite ? 1.5 : 2,
		slow = 0,
		ok = 0,
		drawn = 0,
		ctx = mapCv && mapCv.getContext('2d'),
		chart = null;
	const size = V(0, 0, 0),
		px = (m, r) => m.uniforms.px.value.set(1 / r.width, 1 / r.height);
	await breathe();
	if (ctx) {
		chart = document.createElement('canvas');
		chart.width = chart.height = CN;
		const g = chart.getContext('2d'),
			im = g.createImageData(CN, CN);
		for (let j = 0; j < CN; j++)
			for (let i = 0; i < CN; i++) {
				const k = (j * CN + i) * 4,
					x = -HALF + i * cc,
					z = CZ - HALF + j * cc,
					h = at(x, z),
					l = 1 + (at(x - 2, z - 2) - h) * -0.09,
					q = h < 0 ? (h > -1.6 ? [150, 212, 205] : [104, 176, 196]) : slope(x, z) > 0.8 ? [150, 138, 122] : [C[k], C[k + 1], C[k + 2]];
				for (let e = 0; e < 3; e++) im.data[k + e] = q[e] * Math.max(0.7, Math.min(1.2, l));
				im.data[k + 3] = 255;
			}
		g.putImageData(im, 0, 0);
		g.fillStyle = '#c9573f';
		HOMES.forEach((h) => g.fillRect((h[0] + HALF) / cc - 4, (h[1] - CZ + HALF) / cc - 4, 8, 8));
	}
	const map = () => {
		const s = mapCv.width,
			k = s / 190,
			X = (x) => (x - S.p.x) * k + s / 2,
			Y = (z) => (z - S.p.z) * k + s / 2;
		ctx.save();
		ctx.beginPath();
		ctx.arc(s / 2, s / 2, s / 2, 0, 7);
		ctx.clip();
		ctx.fillStyle = '#68b0c4';
		ctx.fillRect(0, 0, s, s);
		ctx.drawImage(chart, X(-HALF), Y(CZ - HALF), 2 * HALF * k, 2 * HALF * k);
		STOPS.forEach((q, i) => {
			let x = X(q.x) - s / 2,
				y = Y(q.z) - s / 2;
			const d = Math.hypot(x, y),
				m = s / 2 - 18;
			if (d > m) {
				x *= m / d;
				y *= m / d;
			}
			ctx.save();
			ctx.translate(x + s / 2, y + s / 2);
			ctx.rotate(Math.PI / 4);
			ctx.fillStyle = S.goal === i ? '#ffd45e' : '#eafcff';
			ctx.strokeStyle = '#24566e';
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.rect(-8, -8, 16, 16);
			ctx.fill();
			ctx.stroke();
			ctx.restore();
		});
		ctx.translate(s / 2, s / 2);
		ctx.rotate(-S.cy);
		const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 70);
		g.addColorStop(0, 'rgba(255,255,255,.75)');
		g.addColorStop(1, 'rgba(255,255,255,0)');
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.moveTo(0, 0);
		ctx.arc(0, 0, 70, -2.05, -1.09);
		ctx.fill();
		ctx.rotate(S.cy + Math.PI - S.yaw);
		ctx.fillStyle = '#ffffff';
		ctx.strokeStyle = '#24566e';
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(0, -15);
		ctx.lineTo(11, 12);
		ctx.lineTo(0, 6);
		ctx.lineTo(-11, 12);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	};
	const draw = (dt, marks) => {
		const w = cv.clientWidth,
			h = cv.clientHeight;
		if (!w || !h) return;
		const r = Math.max(1, Math.min(cap, devicePixelRatio || 1, Math.sqrt(5.2e6 / (w * h))));
		if (size.x !== w || size.y !== h || size.z !== r) {
			size.set(w, h, r);
			gl.setPixelRatio(r);
			gl.setSize(w, h, false);
			sizeRT(cv.width, cv.height);
			cam.aspect = w / h;
			cam.fov = w < h ? 58 : 46;
			cam.updateProjectionMatrix();
		}
		// on a slow machine the grass thins out first; the picture never drops below one pixel per pixel
		if (drawn > 60) {
			if (dt > 0.026) slow++;
			else slow = Math.max(0, slow - 1);
			if (slow > 50) {
				slow = 0;
				ok++;
				if (ok === 1) wide.geometry.instanceCount = Math.min(wide.geometry.instanceCount, 38000);
				else if (ok === 2) cap = Math.min(cap, 1.5);
				else if (ok === 3) near.geometry.instanceCount = Math.min(near.geometry.instanceCount, 26000);
				else if (ok === 4) cap = Math.min(cap, 1.2);
				else if (ok === 5) {
					cap = Math.min(cap, 1);
					wide.geometry.instanceCount = Math.min(wide.geometry.instanceCount, 24000);
					near.geometry.instanceCount = Math.min(near.geometry.instanceCount, 16000);
				}
			}
		}
		U.uT.value = still ? 2 : S.t;
		pose();
		view(dt);
		who.value.copy(S.p);
		const fx = -Math.sin(S.cy),
			fz = -Math.cos(S.cy);
		f1.value.set(cam.position.x + fx * 17, cam.position.z + fz * 17);
		f2.value.set(cam.position.x + fx * 72, cam.position.z + fz * 72);
		f3.value.set(cam.position.x + fx * 26, cam.position.z + fz * 26);
		clouds.forEach((m) => {
			const a = m.userData.a + (still ? 0 : S.t * 0.0006);
			m.position.set(eye.x + Math.sin(a) * 1500, m.userData.y + eye.y * 0.7, eye.z - Math.cos(a) * 1500);
			m.lookAt(eye.x, m.position.y, eye.z);
		});
		birds.forEach((b, i) => {
			const a = S.t * 0.09 + i * 0.05 + (i % 2) * 0.04;
			b.position.set(-20 + Math.cos(a) * (60 + i * 4), 44 + i * 1.4, -100 + Math.sin(a) * (60 + i * 3));
			b.rotation.y = -a;
			const P = b.geometry.attributes.position,
				y = Math.sin(S.t * 5 + i * 2) * 0.6;
			P.setY(2, y);
			P.setY(4, y);
			P.needsUpdate = true;
		});
		unbind();
		if (!drawn) shade(rF, castF, cF);
		tmp.set(S.p.x, S.p.y + 1.2, S.p.z);
		cH.position.copy(tmp).addScaledVector(sun, 20);
		cH.up.set(0, 1, 0);
		cH.lookAt(tmp);
		cH.updateMatrixWorld();
		mH.multiplyMatrices(cH.projectionMatrix, cH.matrixWorldInverse);
		hc.forEach(([s, q]) => {
			s.visible = q.parent.visible;
		});
		shade(rH, castH, cH);
		bind();
		gl.setRenderTarget(R.main);
		gl.clear();
		gl.render(sc, cam);
		const D = R.main.depthTexture;
		aoM.uniforms.tD.value = D;
		aoM.uniforms.pj.value = cam.projectionMatrix.elements[0] * 0.5;
		px(aoM, R.ao);
		pass(aoM, R.ao);
		blM.uniforms.tA.value = R.ao.texture;
		blM.uniforms.tD.value = D;
		px(blM, R.ao);
		pass(blM, R.ab);
		let src = R.main;
		R.b.forEach((b, i) => {
			dnM.uniforms.tA.value = src.texture;
			dnM.uniforms.th.value = i ? 0 : 0.94;
			px(dnM, src);
			pass(dnM, b);
			src = b;
		});
		for (let i = 4; i > 0; i--) {
			upM.uniforms.tA.value = R.b[i].texture;
			px(upM, R.b[i]);
			pass(upM, R.b[i - 1]);
		}
		coM.uniforms.tM.value = R.main.texture;
		coM.uniforms.tO.value = R.ab.texture;
		coM.uniforms.tB.value = R.b[0].texture;
		pass(coM, null);
		drawn++;
		if (ctx) map();
		if (marks)
			STOPS.forEach((s, i) => {
				const e = marks.children[i];
				if (!e) return;
				tmp.set(s.x, at(s.x, s.z) + (s.code === 'TPE' ? 63 : s.code === 'SEA' ? 62 : 27), s.z).project(cam);
				const on = tmp.z < 1 && Math.abs(tmp.x) < 0.96,
					d = Math.hypot(s.x - S.p.x, s.z - S.p.z),
					x = (tmp.x / 2 + 0.5) * w,
					// never on top of the map and name, the menu, or the city slots down the right
					y = Math.max(w < 768 ? 210 : x < 340 ? 380 : x > w - 340 ? 170 : h * 0.16, (0.5 - tmp.y / 2) * h);
				e.style.visibility = on && x < w - (w < 768 ? 150 : 240) && d > 45 && !(S.card && w < 768) ? 'visible' : 'hidden';
				e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;
				const q = e.querySelector('i');
				if (q) q.textContent = Math.round(d) + ' m';
			});
	};
	if (lite) {
		wide.geometry.instanceCount = 30000;
		near.geometry.instanceCount = 24000;
	}
	/** The stop Willy is standing at, or -1. `held` is the stop shown now: it lets go a little later than it takes hold. */
	const standing = (held) => {
		const out = (s, a, b) => Math.hypot(S.p.x - s.x, S.p.z - s.z) > a && Math.hypot(S.p.x - s.x - s.ox, S.p.z - s.z - s.oz) > b;
		if (held >= 0 && !out(STOPS[held], 30, 16)) return held;
		return S.air ? -1 : STOPS.findIndex((s) => !out(s, 20, 6));
	};
	await breathe();
	sizeRT(Math.max(1, cv.clientWidth), Math.max(1, cv.clientHeight));
	gl.setRenderTarget(R.main);
	await gl.compileAsync(sc, cam);
	signal?.throwIfAborted();
	return {
		S,
		step,
		draw,
		pose,
		jump,
		go,
		standing,
		gl,
		end: () => {
			gl.dispose();
			gl.forceContextLoss();
		}
	};
}
