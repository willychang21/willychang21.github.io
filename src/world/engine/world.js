// The open world: land, sky, sea, grass, town and Willy, drawn with three.js.
import * as T from 'three';
import { aimed, bowed } from './acts.js';
import { makeHero } from './hero.js';
import { Kit, hex } from './kit.js';
import { paintCloud, paintGround, paintLeaves, paintRock } from './paint.js';
import { COMMON, FRAGCOORD, SURF, VERTCOORD } from './shading.js';
import { SEA, drawChart } from './chart.js';
import { makeCritters } from './critters.js';
import { makeMotion } from './motion.js';
import { built, inView, pathX, plant } from './nature.js';
import { makeFx } from './fx.js';
import { makePowers } from './powers.js';
import { makeTags } from './tags.js';
import { makeRoads } from './roads.js';
import { Solids } from './solids.js';
import { makeSpots } from './spots.js';
import { buildTown } from './town.js';
import { CN, CX, CZ, HALF, HOMES, N, PLACES, PLOTS, STOPS, fbm, looks, makeLand, mix, nearest, noise, rnd, sm } from './terrain.js';

/** How many times makeWorld calls `stage`. */
const STAGES = 15;
/** An angle, the short way round. */
const turned = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/**
 * Builds the island and everything on it. Building takes a second or more, so it hands the
 * page back to the browser between steps; aborting `signal` stops it and frees the GPU.
 */
export async function makeWorld({ canvas: cv, map: mapCv, still = false, lite = false, model: bytes, skin: atlasImg, signs: signsImg, beast, signal, progress }) {
	let rest = performance.now();
	const breathe = async () => {
		if (performance.now() - rest < 12) return;
		await new Promise((r) => setTimeout(r));
		signal?.throwIfAborted();
		rest = performance.now();
	};
	// One step of the building done. `progress` is told how far along that is.
	let steps = 0;
	const stage = () => {
		progress?.(++steps / STAGES);
		return breathe();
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
		uThin: { value: [0, 1, 2].map(() => new T.Vector4()) },
		uTexel: { value: new T.Vector2(1 / FS, 1 / HS) }
	};

	// the land: height, slope and colour
	const cell = (2 * HALF) / (N - 1),
		cc = (2 * HALF) / (CN - 1),
		{ H, at } = await makeLand(breathe),
		solids = new Solids(),
		roads = makeRoads(at);
	const G1 = hex('#83b750'),
		G2 = hex('#5a9a4d'),
		G3 = hex('#b4c763'),
		GO = hex('#d9b95a'),
		SE = hex('#4a9358'),
		SA = hex('#efdcae'),
		PA = hex('#dcc394'),
		RE = hex('#cf7a4c'),
		RD = hex('#dd9a62'),
		SN = hex('#f4f9ff'),
		hash2 = (a, b) => rnd(a * 13.7 + b * 5.3 + 900),
		/** Whether (x, z) is within r of the campus lawns. */
		campus = (x, z, r) => x > 232 - r && x < 324 + r && z > -374 - r && z < -200 + r;
	await stage();
	const { trees, palms, bushes, boulders } = plant(at, solids, roads);
	await stage();
	const C = new Uint8Array(CN * CN * 4);
	for (let j = 0; j < CN; j++) {
		await breathe();
		for (let i = 0; i < CN; i++) {
			const x = CX - HALF + i * cc,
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
			const { fir, gold, red, corn } = looks(x, z);
			c = lerp3(c, SE, 0.75 * fir);
			c = lerp3(c, GO, 0.8 * gold);
			c = lerp3(c, n2 > 0.55 ? RE : RD, 0.92 * red);
			// the Midwest from above: square fields, green and gold
			if (corn > 0.02 && !campus(x, z, 2)) {
				const field = hash2(Math.floor(x / 34), Math.floor(z / 30));
				c = lerp3(c, field < 0.34 ? GO : field < 0.6 ? G3 : field < 0.8 ? G1 : G2, corn * 0.85);
				const edge = Math.min(((x % 34) + 34) % 34, ((z % 30) + 30) % 30);
				if (edge < 1.2) c = lerp3(c, G2, corn * 0.6);
			}
			// bare rock and snow on the high ground
			const snow = sm(35, 43, h + (n - 0.5) * 16 + (n2 - 0.5) * 5) * (1 - red);
			c = lerp3(c, SN, snow);
			m *= 1 - snow;
			const be = sm(2, 1.1, h + (n - 0.5));
			c = lerp3(c, SA, be);
			m *= 1 - sm(2.6, 1.6, h);
			const wob = (noise(x * 0.7, z * 0.7) - 0.5) * 1.6;
			const lay = (p) => {
				c = lerp3(c, PA, p * 0.95);
				m *= 1 - p;
			};
			if (z < 2 && z > -96) lay(sm(2.2, 1.2, Math.abs(x - pathX(z)) + wob) * sm(-1, -6, z));
			lay(sm(1.9, 1.1, roads.near(x, z) + wob * 0.7));
			STOPS.forEach((q) => lay(sm(16.5, 14, Math.hypot(x - q.x, z - q.z) + wob * 1.5)));
			PLOTS.forEach((q) => {
				const far = Math.hypot(x - q[0], z - q[1]);
				if (far > q[2] + 6) return;
				if (q[3]) q[3].forEach((way) => way.forEach((p, i) => i && lay(sm(1.5, 0.95, nearest(way[i - 1], p, x, z)[0] + wob * 0.2))));
				else lay(sm(q[2] + 1, q[2] - 1.5, far + wob * 1.5));
			});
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
	await stage();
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
	await stage();
	const tG = Object.assign(new T.CanvasTexture(paintGround()), tile),
		[rk, rs] = paintRock(),
		tR = tex(rk, rs, rs, 0, tile);
	Object.assign(U, { tH: { value: tH }, tC: { value: tC }, tG: { value: tG }, tR: { value: tR } });
	const X0 = `${HALF - CX}.`,
		Z0 = `${HALF - CZ}.`;
	const FIELD = `uniform sampler2D tH, tC; vec2 fuv(vec2 p){ return (vec2(p.x + ${X0}, p.y + ${Z0}) / ${cc.toFixed(6)} + .5) / ${CN}.; } vec4 gf(vec2 p){ vec2 q = clamp(vec2(p.x + ${X0}, p.y + ${Z0}) / ${cell.toFixed(6)}, vec2(0.), vec2(${N - 2}.)); ivec2 i = ivec2(floor(q)); vec2 f = fract(q); return mix(mix(texelFetch(tH, i, 0), texelFetch(tH, i + ivec2(1,0), 0), f.x), mix(texelFetch(tH, i + ivec2(0,1), 0), texelFetch(tH, i + ivec2(1,1), 0), f.x), f.y); }\n`;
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
	const mesh = (g, m, o, cast, cull = false) => {
		const q = new T.Mesh(g, m);
		q.frustumCulled = cull;
		if (o) q.renderOrder = o;
		sc.add(q);
		if (cast) {
			const s = new T.Mesh(g, cast);
			s.frustumCulled = cull;
			castF.add(s);
		}
		return q;
	};
	const solidCast = SM('void main(){ gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', 'void main(){ O = vec4(1.); }', {
		side: T.DoubleSide
	});

	mesh(
		new T.SphereGeometry(2600, 32, 20),
		SM(
			'out vec3 d; void main(){ d = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + uEye, 1.); }',
			'in vec3 d; void main(){ vec3 n = normalize(d); float y = max(n.y, 0.); vec3 c = mix(vec3(.74,.90,.96), vec3(.38,.70,.94), smoothstep(0., .22, y)); c = mix(c, vec3(.13,.40,.80), smoothstep(.12, .72, y)); float s = max(dot(n, uSun), 0.); c += vec3(1.,.86,.6) * (pow(s, 7.) * .28 + pow(s, 60.) * .4 + smoothstep(.9993, .9996, s)*3.); vec2 sp = n.xz / (y + .22); float w = vn(vec2(sp.x*1.3 + sp.y*.5 + uT*.012, sp.y*7.)) * vn(vec2(sp.x*4. + 9., sp.y*17.)); c = mix(c, vec3(1.), smoothstep(.34, .7, w) * smoothstep(.16,.3,y) * .5); O = vec4(c, 1.); }',
			{ side: T.BackSide, depthWrite: false, depthTest: false }
		),
		-10
	);
	await stage();
	// clouds and a far coast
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
					return [CX + Math.sin(a) * R, y, -Math.cos(a) * R + CZ];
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
	ridge(1700, 110, '#9cc8e4', '#c9e6f3', 3, -8);

	await stage();
	mesh(
		new T.PlaneGeometry(5000, 5000, 1, 1).rotateX(-Math.PI / 2),
		SM(
			'out vec3 w; void main(){ w = position + vec3(uEye.x, 0., uEye.z); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
			FIELD +
				`in vec3 w; void main(){ vec2 a = abs(w.xz - vec2(${CX}., ${CZ}.)); float dep = max(a.x, a.y) < ${HALF - 3}. ? -gf(w.xz).x : 9.; float D = length(w - uEye), fine = exp(-D*.012); vec2 q = w.xz; float n1 = vn(q*.32 + uT*vec2(.35,.2)), n2 = vn(q*.85 - uT*vec2(.4,.5)), n3 = vn(q*2.7 + uT*vec2(.7,-.5)); vec2 g = vec2(n1 - .5 + (n2 - .5)*.6 + (n3 - .5)*.35*fine, vn(q*.32 + 40. - uT*.25) - .5 + (vn(q*.85 + 9. + uT*.5) - .5)*.6 + (vn(q*2.7 + 7. - uT*.6) - .5)*.35*fine);
    float cl = mix(.07, .34, exp(-D*.022)); vec3 N = normalize(vec3(g.x*cl, 1., g.y*cl)), v = normalize(w - uEye), r = reflect(v, N); vec3 c = mix(vec3(.50,.89,.80), vec3(.13,.62,.72), smoothstep(.1, 3.6, dep)); c = mix(c, vec3(.05,.36,.60), smoothstep(3., 9., dep)*.85); c *= mix(1., .92 + .16*n2, fine); float fr = .06 + .8*pow(1. - max(dot(-v, N), 0.), 3.5); vec3 sky = mix(vec3(.80,.93,.98), vec3(.30,.60,.90), smoothstep(0., .5, max(r.y, 0.))); float sh = cloudShade(q) * (dep > 8. ? 1. : sunFar(w, vec3(0.,1.,0.))); c = mix(c * mix(.72, 1.04, sh), sky, fr); float s = max(dot(r, uSun), 0.); c += vec3(1.,.95,.8) * (smoothstep(.985, .998, s) * 1.5 + pow(s, 30.)*.18) * sh;
    float ca = smoothstep(.07, .0, abs(vn(q*.9 + g*1.5 + uT*.2) - .5)) * smoothstep(3.2, .3, dep) * fine; c += ca * vec3(.25,.30,.24); float e = dep + sin(uT*.8 + n1*7.)*.24 + (n2 - .5)*.5; float foam = smoothstep(.55, .12, e) + smoothstep(.12, .0, abs(e - 1.0 - .25*sin(uT*.6 + n1*4.))) * .55 * step(.42, n3); c = mix(c, vec3(.98,1.,.98) * mix(.8, 1.03, sh), clamp(foam, 0., 1.) * .92); O = vec4(air(c, w), 1.); }`
		),
		0
	);

	{
		// in squares, so that only those in sight are drawn, and nothing where the sea is deep
		const pos = new Float32Array(N * N * 3),
			nor = new Float32Array(N * N * 3);
		for (let j = 0; j < N; j++)
			for (let i = 0; i < N; i++) {
				const k = j * N + i;
				pos.set([CX - HALF + i * cell, H[k], CZ - HALF + j * cell], k * 3);
				nor.set([HX[k * 4 + 1], HX[k * 4 + 2], HX[k * 4 + 3]], k * 3);
			}
		const P = new T.BufferAttribute(pos, 3),
			Q = new T.BufferAttribute(nor, 3),
			SQ = 75;
		const ground = SM(
				'out vec3 w, n; void main(){ w = position; n = normal; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
				FIELD +
					ROCK +
					`uniform sampler2D tG; in vec3 w, n; void main(){ vec3 N = normalize(n), N0 = N; vec4 t = texture(tC, fuv(w.xz)); float a = texture(tG, w.xz*.17).r, b = texture(tG, mat2(.8,.6,-.6,.8)*w.xz*.043).r; vec3 c = t.rgb; float gr = (a - .5)*.62 + (b - .5)*.5; vec3 gc = c * (1. + gr*.62); vec3 e = texture(tR, w.xz*.23).rgb; vec3 pc = c * (.60 + .82*e.b) ; c = mix(pc, gc, smoothstep(.3, .7, t.a + gr*.5)); N = normalize(N + vec3(e.x - .5, 0., e.y - .5)*(1. - t.a)*.7);
      float rk = smoothstep(.80, .68, N0.y + gr*.16) * smoothstep(-.5, 1.2, w.y); if (rk > 0.) { vec3 M = N0; vec3 rc = rock(w, M, .085); rc = mix(rc, rc*vec3(.80,.86,.80), smoothstep(3., .5, w.y)*.7); float moss = smoothstep(.62, .78, M.y + gr*.3); rc = mix(rc, t.rgb*.92, moss*.7); float hi = w.y + (vn(w.xz*.09) - .5)*14. + (e.b - .5)*7.; rc = mix(rc, vec3(.95,.97,1.02)*(.80 + .3*e.b), smoothstep(33., 41., hi)*smoothstep(.18, .42, N0.y)); c = mix(c, rc, rk); N = normalize(mix(N, M, rk)); } c *= mix(vec3(.70,.66,.56), vec3(1.), smoothstep(-.15, .55, w.y));
      float sh = sunFar(w, N0) * cloudShade(w.xz) * sunHero(w, N0); O = vec4(air(light(c, N, sh), w), 1.); }`
			);
		for (let J = 0; J < N - 1; J += SQ)
			for (let I = 0; I < N - 1; I += SQ) {
				const ix = [];
				let lo = 99,
					hi = -99;
				for (let j = J; j < J + SQ; j++)
					for (let i = I; i < I + SQ; i++) {
						const k = j * N + i,
							q = [H[k], H[k + 1], H[k + N], H[k + N + 1]],
							top = Math.max(...q);
						if (top < -5) continue;
						lo = Math.min(lo, ...q);
						hi = Math.max(hi, top);
						ix.push(k, k + N, k + 1, k + N, k + N + 1, k + 1);
					}
				if (!ix.length) continue;
				const g = new T.BufferGeometry();
				g.setAttribute('position', P);
				g.setAttribute('normal', Q);
				g.setIndex(ix);
				g.boundingSphere = new T.Sphere(
					V(CX - HALF + (I + SQ / 2) * cell, (lo + hi) / 2, CZ - HALF + (J + SQ / 2) * cell),
					Math.hypot((SQ * cell) / Math.SQRT2, (hi - lo) / 2)
				);
				mesh(g, ground, 0, solidCast, true);
			}
	}

	await stage();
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
		// the four nearest critters, and how wide each one treads the grass down
		trod = { value: [0, 1, 2, 3].map(() => V(0, 0, 1e-3)) },
		ring = (box, n, sd) => {
			const a = [];
			for (let i = 0; i < n; i++) a.push(rnd(i + sd) * box, rnd(i + sd + 0.5) * box, rnd(i + sd + 0.25), rnd(i + sd + 0.75));
			return a;
		};
	const GV = (box, hgt, wide = '1.', extra = '') =>
		FIELD +
		`uniform vec2 uF; uniform vec3 uP, uC[4]; in vec4 of; out vec3 w, c, nn; out float tip, sh, k; void main(){ vec2 p = ${box ? `mod(of.xy - uF, ${box}.) - ${box / 2}. + uF` : 'of.xy'}; vec4 t = textureLod(tC, fuv(p), 0.), f = gf(p); float r = ${box ? `length(p - uF) / ${box / 2}.` : '0.'}; float s = ${box ? 'smoothstep(.35,.8,t.a) * smoothstep(1., .6, r) * smoothstep(.74,.84,f.z)' : '1.'} * (${hgt}); s *= smoothstep(.9, 2.6, length(vec3(p.x, f.x, p.y) - uEye)); float a = of.z * 6.28; vec3 q = position; q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz * (${wide}); q.y *= s; q.xz *= min(1., s*2.4); tip = position.y; float g = vn(p*.085 + vec2(uT*.85, uT*.35)), g2 = vn(p*.6 + uT*1.3); vec2 b = p + q.xz; b += (vec2(.42,.18) * (g - .2) + vec2(.10,.05)*(g2 - .5) + .02*sin(uT*3.5 + of.w*20.)) * tip * tip * s * 1.7; vec2 e = b - uP.xz; float ne = smoothstep(.95, .1, length(e)) * smoothstep(1.2, 0., abs(uP.y - f.x)); b += normalize(e + .001) * ne * tip * .3; q.y *= 1. - ne*.6; for (int i = 0; i < 4; i++) q.y *= mix(.22, 1., smoothstep(.55, 1.25, length(p - uC[i].xy) / uC[i].z)); w = vec3(b.x, f.x + q.y - .03, b.y); c = t.rgb; k = g; nn = normalize(f.yzw); sh = sunFar(vec3(p.x, f.x + .15, p.y), nn) * cloudShade(p); ${extra} gl_Position = s < .03 ? vec4(2.,2.,2.,1.) : projectionMatrix * viewMatrix * vec4(w, 1.); }`;
	const GF =
		'in vec3 w, c, nn; in float tip, sh, k; void main(){ float t = clamp(tip, 0., 1.); vec3 q = c * mix(vec3(.66,.74,.70), vec3(1.13,1.11,1.0), t); float s = sh * mix(1., sunHero(w, nn), .9); q = light(q, nn, s); vec3 v = normalize(w - uEye); q += c * vec3(1.,.95,.5) * t * s * (.03 + .40*pow(max(dot(v, uSun), 0.), 3.)); q += vec3(.10,.10,.04) * smoothstep(.55,.9,k) * t * s; O = vec4(air(q, w), 1.); }';
	const HG = '.20 + .20*of.w + .34*vn(p*.16 + 5.)*vn(p*.045 + 2.)',
		f1 = { value: new T.Vector2() },
		f2 = { value: new T.Vector2() },
		f3 = { value: new T.Vector2() };
	const near = mesh(
			inst(tuft(6, 0.34, 0.0155, 3), ring(40, 44000, 0)),
			SM(GV(40, HG, '1. + .4*of.w'), GF, { side: T.DoubleSide, u: { uF: f1, uP: who, uC: trod } })
		),
		wide = mesh(
			inst(tuft(5, 1.0, 0.05), ring(170, 60000, 9000)),
			SM(GV(170, HG + ' + .05', '1. + .3*of.w', 's *= 1.;'), GF, { side: T.DoubleSide, u: { uF: f2, uP: who, uC: trod } })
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
				'in float pt; out float part;' + GV(60, '(.34 + .2*of.w) * smoothstep(.55, 1.1, length(p - uP.xz))', '.8 + .7*of.w', 'k = of.z; part = pt;'),
				'in float part; in vec3 w, c, nn; in float tip, sh, k; void main(){ vec3 q = part < .5 ? c*.8 : part > 1.5 ? vec3(1.,.78,.25) : k < .4 ? vec3(1.,.98,.94) : k < .62 ? vec3(1.,.80,.28) : k < .82 ? vec3(.55,.62,1.) : vec3(1.,.55,.50); q = light(q, vec3(0.,1.,0.), sh*sunHero(w, nn))*1.02; O = vec4(air(q, w), 1.); }',
				{ side: T.DoubleSide, u: { uF: f3, uP: who, uC: trod } }
			)
		);
	}
	{
		const a = [];
		for (let r = 0; r < 26; r++)
			for (let i = 0; i < 100; i++) {
				const x = 328 + i * 1.0,
					z = -230 + r * 3.7 + (rnd(i + r) - 0.5) * 0.4;
				if (!built(x, z, 1) && !inView(x, z, 5) && roads.near(x, z) > 3 && at(x, z) > 2.6)
					a.push(x, z, rnd(i * 3 + r), rnd(i + r * 7));
			}
		mesh(
			inst(tuft(12, 0.5, 0.04, 3), a),
			SM(
				GV(0, '1.7 + .5*of.w', '1.4'),
				'in vec3 w, c, nn; in float tip, sh, k; void main(){ vec3 q = mix(vec3(.36,.52,.20), vec3(.98,.80,.36), smoothstep(.25,.9,tip)); O = vec4(air(light(q, nn, sh*mix(.6,1.,tip)), w), 1.); }',
				{ side: T.DoubleSide, u: { uF: f3, uP: who, uC: trod } }
			)
		);
	}

	await stage();
	// buildings
	const K = new Kit(),
		boards = new Kit(),
		B = await buildTown({ K, boards, at, solids, pause: breathe });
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
		palms.forEach((q) => pal(...q));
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
	await stage();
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
	bushes.forEach(({ x, z, h, s, i }) =>
		puffs(
			x,
			h,
			z,
			s,
			[
				[0, 0.5, 0, 1],
				[1, 0.35, 0.3, 0.75],
				[-0.8, 0.3, -0.4, 0.7]
			],
			20,
			0.62,
			rnd(i + 3) < 0.2 ? 2.9 : rnd(i + 4),
			0.3
		)
	);
	await stage();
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
		boulders.forEach((q) => ico(...q));
	}
	await stage();
	const SV =
		'in vec3 color, mq; in float kd; out vec3 w, n, c; out vec3 q; out float k; void main(){ w = position; n = normal; c = color; q = mq; k = kd; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }';
	const town = SM(
			SV,
			SURF +
				'in vec3 w, n, c, q; in float k; void main(){ if (veiled(w)) discard; vec3 N = normalize(n), v = normalize(uEye - w); if (dot(N, v) < 0. && !gl_FrontFacing) N = -N; vec3 G = N; float sh = sunFar(w, N) * sunHero(w, N); float glow; vec3 a = surface(c, q, w, N, v, sh, glow); sh *= mix(1., cloudShade(w.xz), .8); vec3 o = mix(light(a, N, sh), a, glow); if (k > .5) { vec3 h = normalize(v + uSun); o += vec3(1.,.93,.72) * pow(max(dot(N, h), 0.), 50.) * 1.1 * sh + c * pow(1. - max(dot(N, v), 0.), 3.) * .5; } O = vec4(air(o, w), 1.); }',
			{ side: T.DoubleSide }
		);
	K.split(90).forEach((g) => mesh(g, town, 0, solidCast, true));
	{
		const t = new T.CanvasTexture(signsImg);
		Object.assign(t, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, anisotropy: aniso });
		mesh(
			boards.geo(),
			SM(
				SV,
				'uniform sampler2D m; in vec3 w, n, c, q; in float k; void main(){ vec4 t = texture(m, q.xy); if (t.a < .35) discard; vec3 N = normalize(n), a = t.rgb / max(t.a, .35); vec3 o = q.z > 5. ? a : light(a, N, sunFar(w, N) * sunHero(w, N)); O = vec4(air(o, w), 1.); }',
				{ u: { m: { value: t } }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }
			)
		);
	}
	const stone = SM(
			SV,
			FIELD +
				ROCK +
				'in vec3 w, n, c, q; in float k; void main(){ if (veiled(w)) discard; vec3 N = normalize(n), M = N; vec3 a = rock(w, M, .16); vec4 t = texture(tC, fuv(w.xz)); float g = gf(w.xz).x; a = mix(a, t.rgb*.95, smoothstep(.60, .82, M.y + (vn(w.xz*2.) - .5)*.3) * t.a * .85); a = mix(a, a*vec3(.72,.78,.72), smoothstep(.6, 0., w.y - g)*.6); float sh = sunFar(w, N) * cloudShade(w.xz) * sunHero(w, N); O = vec4(air(light(a, M, sh), w), 1.); }'
		);
	rocks.split(150).forEach((g) => mesh(g, stone, 0, solidCast, true));
	{
		// by square, like the ground
		const squares = new Map(),
			SQ = 110;
		for (let i = 0; i < cards.length; i += 8) {
			const k = `${Math.floor(cards[i] / SQ)},${Math.floor(cards[i + 2] / SQ)}`;
			if (!squares.has(k)) squares.set(k, []);
			for (let e = 0; e < 8; e++) squares.get(k).push(cards[i + e]);
		}
		const leaves = [...squares.values()].map((list) => {
			const g = new T.InstancedBufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
			g.setIndex([0, 1, 2, 0, 2, 3]);
			const b = new T.InstancedInterleavedBuffer(new Float32Array(list), 8);
			g.setAttribute('a', new T.InterleavedBufferAttribute(b, 4, 0));
			g.setAttribute('b', new T.InterleavedBufferAttribute(b, 4, 4));
			g.instanceCount = list.length / 8;
			const box = new T.Box3();
			for (let i = 0; i < list.length; i += 8) box.expandByPoint(V(list[i], list[i + 1], list[i + 2]));
			g.boundingSphere = box.expandByScalar(2).getBoundingSphere(new T.Sphere());
			return g;
		});
		const tx = new T.CanvasTexture(paintLeaves());
		tx.anisotropy = 4;
		const LV =
				'in vec4 a, b; out vec2 q; out vec3 w, n, o; out float hu, id; void main(){ q = position.xy*.5 + .5; hu = b.w; n = normalize(b.xyz); id = h2(a.xz + a.y); vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Y = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); float g = vn(a.xz*.12 + uT*.8); float t = id*6.28 + sin(uT*1.7 + a.x*.5 + a.y)*.10*g; vec2 p = mat2(cos(t), -sin(t), sin(t), cos(t)) * position.xy * a.w; o = a.xyz; w = a.xyz + R*p.x + Y*p.y; w.xz += vec2(.22,.10)*(g - .3)*smoothstep(0., 6., a.y); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
			m = { m: { value: tx } };
		const leaf = SM(
				LV,
				'uniform sampler2D m; in vec2 q; in vec3 w, n, o; in float hu, id; void main(){ vec4 t = texture(m, q); float A = (t.a - .5) / max(fwidth(t.a), .0001) + .5; if (A < .5 || h2(gl_FragCoord.xy) > smoothstep(2.2, 6., length(w - uEye))) discard; vec3 lo = vec3(.13,.34,.24), mi = vec3(.33,.61,.25), hi = vec3(.70,.86,.36); if (hu > 3.5) { lo = vec3(.08,.27,.25); mi = vec3(.18,.46,.33); hi = vec3(.42,.68,.40); } else if (hu > 2.5) { lo = vec3(.62,.27,.42); mi = vec3(.94,.55,.64); hi = vec3(1.,.84,.84); } else if (hu > 1.5) { lo = vec3(.40,.41,.19); mi = vec3(.68,.66,.28); hi = vec3(.95,.84,.44); } else mi = mix(mi, vec3(.24,.56,.33), hu*.8); vec3 N = normalize(n); float sh = sunFar(o + N*.8, N) * cloudShade(w.xz); float d = dot(N, uSun)*.5 + .5 + (t.r - .85)*.55 + (id - .5)*.12; vec3 c = mix(lo, mi, smoothstep(.22,.52,d)*mix(.55, 1., sh)); c = mix(c, hi, smoothstep(.62,.95,d)*sh); vec3 v = normalize(w - uEye); c += hi * pow(max(dot(v, uSun), 0.), 5.) * .35 * sh; O = vec4(air(c, w), 1.); }',
				{ side: T.DoubleSide, u: m }
			),
			shadow = SM(LV, 'uniform sampler2D m; in vec2 q; void main(){ if (texture(m, q).a < .5) discard; O = vec4(1.); }', {
				side: T.DoubleSide,
				u: m
			});
		leaves.forEach((g) => mesh(g, leaf, 0, shadow, true));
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

	// The big shadow map covers the land around Willy. It is drawn again when he has gone some way.
	const REACH = lite ? 170 : 215,
		held = V(1e9, 0, 0);
	const follow = () => {
		if (Math.hypot(S.p.x - held.x, S.p.z - held.z) < 45) return false;
		held.set(S.p.x, 0, S.p.z);
		cF.position.copy(held).addScaledVector(sun, 420);
		cF.up.set(0, 1, 0);
		cF.lookAt(held);
		// wide enough for the ground and for tall things that throw shadows onto it
		Object.assign(cF, { left: -REACH, right: REACH, top: REACH * 0.8 + 40, bottom: -REACH * 0.8, near: 40, far: 820 });
		cF.updateProjectionMatrix();
		cF.updateMatrixWorld();
		mF.multiplyMatrices(cF.projectionMatrix, cF.matrixWorldInverse);
		return true;
	};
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

	await stage();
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
		`uniform sampler2D tM, tO, tB, tD; uniform float sun, T; uniform vec4 mood; uniform float lit; float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)))*43758.5); }
			float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(hh(i), hh(i + vec2(1.,0.)), f.x), mix(hh(i + vec2(0.,1.)), hh(i + 1.), f.x), f.y); }
			void main(){ vec3 c = texture(tM, q).rgb;
			// mood: how far the world has gone dark, a flash, a hurt, how wide the picture is
			if (mood.x > .001) { float z = .15/max(1e-5, 1.0000375 - textureLod(tD, q, 0.).r), far = smoothstep(lit, lit*1.6, z)*mood.x; vec2 p = (q - .5)*vec2(mood.w, 1.); float a = atan(p.y, p.x), r = length(p); float n = nn(p*3. + T*.05)*.6 + nn(p*7. - T*.08)*.4; vec3 night = mix(vec3(.01,.04,.11), vec3(.04,.26,.40), n) + vec3(.25,.85,.80)*.30*pow(max(0., 1. - r*1.5), 2.); vec2 g = p*26., i = floor(g); night += step(.93, hh(i))*smoothstep(.25, 0., length(fract(g) - .5))*(.6 + .4*sin(T*5. + hh(i + 3.)*30.)); float ray = smoothstep(.62, .9, nn(vec2(a*22., T*9.)))*smoothstep(.34, .8, r); night += vec3(.55,1.,.94)*ray*.42; c = mix(c, night + max(c - 1., 0.) + c*.10, far*.93); } float a = texture(tO, q).r; c *= mix(vec3(.40,.42,.58), vec3(1.), a); c += texture(tB, q).rgb*.17; float l = dot(c, vec3(.3,.59,.11)); c = mix(vec3(l), c, 1.04); c = mix(c, c*c*(3. - 2.*c), step(c, vec3(1.))*.22); c = mix(c, .82 + .18*tanh((c - .82)/.18), step(.82, c)); c *= mix(vec3(.985,.995,1.03), vec3(1.015,1.0,.975), smoothstep(.2, .8, l)); vec2 v = q - .5; c *= 1. - dot(v, v)*.22; c += (fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) - .5)/255.; c = mix(c, vec3(1.,.97,.88), mood.y); c = mix(c, vec3(.75,.10,.08), mood.z*smoothstep(.12, .5, dot(v, v))*.8); O = vec4(c, 1.); }`,
		{ tM: t2(), tO: t2(), tB: t2(), tD: t2(), sun: { value: 0 }, T: { value: 0 }, mood: { value: new T.Vector4() }, lit: { value: 3.2 } }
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

	const move = makeMotion({ at, solids, still }),
		{ S, jump, go } = move,
		eye = V(0, 0, 0),
		look = V(0, 0, 0),
		tmp = V(0, 0, 0);
	const fx = makeFx({ SM, at, scene: sc, cam }),
		critters = makeCritters({ SM, at, solids, scene: sc, still, lite, fx, beast, signal }),
		powers = makePowers({ SM, at, solids, scene: sc, S, critters, fx, hero, still, lite, ground: (x, z) => (at(x, z) < 1.6 ? 'sand' : roads.near(x, z) < 1.7 ? 'stone' : 'grass') }),
		tags = makeTags(),
		spots = makeSpots({ SM, SURF, at, solids, scene: sc, S, still });
	// the night sky behind the character screen
	const sky = mesh(
		fsG,
		SM(
			'out vec2 q; void main(){ q = position.xy; gl_Position = vec4(position.xy, .9999, 1.); }',
			`uniform vec2 wide; in vec2 q; float star(vec2 p, float s, float k){ p *= s; vec2 i = floor(p), f = fract(p) - .5; float r = h2(i); vec2 o = vec2(h2(i + 7.), h2(i + 13.))*.7 - .35; float d = length(f - o); return step(k, r) * smoothstep(.09*r, 0., d) * (.55 + .45*sin(uT*(1. + r*2.) + r*40.)); }
			void main(){ vec2 p = q * wide; float d = length(q * vec2(.8, 1.) - vec2(0., -.15)); vec3 c = mix(vec3(.05,.20,.50), vec3(.015,.035,.12), smoothstep(.05, 1.25, d)); float n = vn(p*1.6 + uT*.02)*.6 + vn(p*3.7 - uT*.03)*.4; c += vec3(.03,.13,.30) * smoothstep(.3, 1., n) * smoothstep(1.3, .1, d); c += vec3(.10,.36,.62) * .36 * exp(-pow((q.y + .62)*5., 2.)) * smoothstep(1.1, .1, abs(q.x)); float s = star(p, 9., .62) + star(p + 3.1, 17., .72)*.8 + star(p + 8.3, 31., .8)*.6; c += vec3(.75,.88,1.) * s; O = vec4(c, 1.); }`,
			{ depthTest: false, depthWrite: false, u: { wide: { value: new T.Vector2(1, 1) } } }
		),
		-20
	);
	sky.visible = false;
	const step = (dt) => {
		// a blow that lands stops everything for an instant; the burst holds the others still
		if (S.hold > 0) {
			S.hold -= dt;
			dt *= 0.08;
		}
		S.freeze = Math.max(0, (S.freeze ?? 0) - dt);
		move.step(dt);
		if (!S.freeze) critters.step(dt, S);
		powers.step(dt);
	};
	const teleport = (i) => {
		const { at: a, to } = PLACES[i];
		move.teleport(to[0], to[1], a[0], a[1], PLACES[i].up);
		// he comes to in the light of the waypoint
		if (S.act === 'down' && S.cast > 0) Object.assign(S, { out: 0, actT: 2.1, cast: 1, stun: 0.5, busy: 0.5 });
		powers.arrive();
	};
	const pose = () => {
		const t = still ? 1 : S.t;
		S.f = mix(S.f || 0, S.fly, 0.14);
		S.a = mix(S.a || 0, S.air, 0.22);
		S.w = mix(S.w || 0, S.see != null && S.wait > 2.4 && !still ? 1 : 0, 0.1);
		me.position.copy(S.p);
		// With the bow his body follows the shot. Standing, he is side on to it; on the move his legs run
		// their own way, forwards or backwards, and he turns at the waist.
		const aims = aimed.has(S.act) && S.cast > 0.1 && !S.fly,
			side = (S.aim ?? 0) - 1.22,
			goes = S.sp > 1 && !S.air;
		S.drawn = mix(S.drawn || 0, aims ? 1 : 0, aims ? 0.3 : 0.18);
		if (S.drawn < 0.03) {
			S.body = S.yaw;
			S.back = false;
		} else {
			let to = S.yaw;
			if (aims) {
				const off = turned(side - S.yaw);
				if (goes) {
					S.back = Math.abs(off) > (S.back ? 1.35 : 1.8);
					to = S.back ? S.yaw + Math.PI : S.yaw;
					const twist = turned(side - to);
					to += Math.sign(twist) * Math.max(0, Math.abs(twist) - 1.05);
				} else to = side;
			}
			S.body += turned(to - S.body) * 0.26;
		}
		me.rotation.set(0, S.body, 0);
		me.rotateZ(-S.bank * 0.7 * S.f);
		S.c = mix(S.c || 0, S.cast > 0.1 && (!S.fly || S.act === 'open' || S.act === 'soar') ? 1 : 0, S.cast > 0.1 ? 0.45 : 0.16);
		S.arm = mix(S.arm || 0, bowed.has(S.act) && S.cast > 0.12 && !S.fly ? 1 : 0, 0.2);
		S.high = 0;
		if (S.c > 0.05 && S.cast > 0.1) {
			// a turn on the spot is for when he stands
			const own = aims && goes ? 0 : 1,
				[turn, pitch, up] = hero.sway(S.act, S.actT).map((v, i) => (i ? v * S.c : v) * own);
			me.rotateY(turn);
			if (pitch) {
				// thrown on his back, he lies along the slope behind him
				const b = pitch < 0 ? -1.5 : 1.5,
					rise = Math.atan2(at(S.p.x + Math.sin(S.yaw) * b, S.p.z + Math.cos(S.yaw) * b) - S.p.y, 1.5);
				me.rotateX(pitch + (-pitch / 1.45) * Math.max(-0.7, Math.min(0.7, rise)));
			}
			me.position.y += S.high = up * (S.act === 'sky' ? (S.loft ?? 1) : 1);
		}
		hero.pose({
			t,
			ph: S.ph,
			run: sm(1.8, 4.2, S.sp),
			move: S.air ? 0 : sm(0.1, 1.4, S.sp),
			air: S.a,
			vy: S.vy,
			fly: S.f,
			pain: S.pain,
			worn: (S.worn = mix(S.worn || 0, S.hp < S.max * 0.3 && !S.auto ? 1 : 0, 0.06)),
			look: (1 - sm(0, 1, S.sp)) * Math.sin(t * 0.45) * 0.6,
			smile: 0.55,
			wave: S.w,
			cast: S.c,
			act: S.act,
			actT: S.actT ?? 0,
			armed: S.arm,
			twist: aims ? turned(side - S.body) * S.drawn : 0
		});
	};
	/** What is see-through now, or on its way back. */
	const veiled = [null, null, null];
	const view = (dt) => {
		// a close-up while a skill is used: the camera goes just where it is told
		if (S.shot) {
			const { eye: e, look: l, fov } = S.shot;
			cam.fov = fov;
			cam.updateProjectionMatrix();
			cam.position.set(...e);
			cam.lookAt(...l);
			cam.updateMatrixWorld();
			eye.set(...e);
			S.lk = null;
			me.visible = true;
			return;
		}
		const w = cv.clientWidth,
			h = cv.clientHeight,
			nar = w < h,
			wide = S.card && w < 768 ? 0 : S.see != null ? STOPS[S.see].tall : S.gaze && !S.fly ? 0.45 : 0,
			d0 = (nar ? 5.8 : 4.5) * (S.near ?? 1) + (S.wideFor > 0 ? 2.8 : S.fight && !S.auto ? 1.7 : 0) + Math.min(S.sp, 12) * 0.12 + S.fly * 3.2 + (S.wide = mix(S.wide || 0, wide, Math.min(1, dt * 1.6))) * 1.6;
		cam.fov = (nar ? 58 : 46) + S.wide * 16;
		cam.updateProjectionMatrix();
		S.d += (d0 - S.d) * Math.min(1, dt * (S.wideFor > 0 ? 5 : 1.6));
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
			S.p.y + 1.62 + S.wide * 1.7 + (S.up = mix(S.up || 0, S.card && w < 768 ? -1.05 : S.see != null ? 0.35 : 0, Math.min(1, dt * 2))),
			S.p.z - Math.sin(S.cy) * r
		);
		look.lerp(tmp, q);
		S.lk = 1;
		// Never through a wall: come closer until the way from Willy's head to the camera is clear.
		tmp.set(S.p.x, S.p.y + 1.55, S.p.z);
		const len = eye.distanceTo(tmp),
			clear = (t) => {
				const x = tmp.x + (eye.x - tmp.x) * t,
					y = tmp.y + (eye.y - tmp.y) * t,
					z = tmp.z + (eye.z - tmp.z) * t;
				return y > at(x, z) + 0.25 && !solids.at(x, y, z, 0.3, true);
			};
		let far = 1;
		for (let t = 0.3 / len; t < 1; t += 0.22 / len)
			if (!clear(t)) {
				far = Math.max(0.05, t - 0.22 / len);
				break;
			}
		S.zoom = far < S.zoom ? far : mix(S.zoom, far, Math.min(1, dt * 2.5));
		cam.position.lerpVectors(tmp, eye, S.zoom);
		// slim things on the way turn see-through instead
		const veil = new Set();
		for (let t = 0; t < 1; t += 0.4 / len) {
			const x = mix(tmp.x, cam.position.x, t),
				y = mix(tmp.y, cam.position.y, t) - t * 0.4,
				z = mix(tmp.z, cam.position.z, t);
			for (const s of solids.near(x, z)) if (Solids.slim(s) && y > s.lo && y < s.hi + 0.6 && Solids.out(s, x, z)[0] < 0.55) veil.add(s);
		}
		U.uThin.value.forEach((v, i) => {
			const on = veil.delete(veiled[i]);
			v.w = mix(v.w, on ? 0.86 : 0, Math.min(1, dt * 9));
			if (!on && v.w < 0.03) veiled[i] = null;
		});
		for (const s of veil) {
			const i = veiled.findIndex((v) => !v);
			if (i < 0) break;
			veiled[i] = s;
			U.uThin.value[i].set(s.x, s.z, s.r + 0.9, 0);
		}
		// too close to see past him
		me.visible = len * S.zoom > 0.75;
		if (S.shake > 0.01) cam.position.set(cam.position.x + (Math.random() - 0.5) * S.shake * 0.5, cam.position.y + (Math.random() - 0.5) * S.shake * 0.5, cam.position.z + (Math.random() - 0.5) * S.shake * 0.5);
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
	await stage();
	chart = await drawChart({ at, solids, trees, roads, size: lite ? 1100 : 1600, pause: breathe });
	const map = () => {
		const s = mapCv.width,
			k = s / 190,
			X = (x) => (x - S.p.x) * k + s / 2,
			Y = (z) => (z - S.p.z) * k + s / 2;
		ctx.save();
		ctx.beginPath();
		ctx.arc(s / 2, s / 2, s / 2, 0, 7);
		ctx.clip();
		ctx.fillStyle = SEA;
		ctx.fillRect(0, 0, s, s);
		ctx.drawImage(chart, X(CX - HALF), Y(CZ - HALF), 2 * HALF * k, 2 * HALF * k);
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
	/** Shadows, the scene and the finishing passes, for whatever is visible now. */
	const render = () => {
		unbind();
		if (follow()) shade(rF, castF, cF);
		tmp.set(S.p.x, S.p.y + 1.2, S.p.z);
		cH.position.copy(tmp).addScaledVector(sun, 20);
		cH.up.set(0, 1, 0);
		cH.lookAt(tmp);
		cH.updateMatrixWorld();
		mH.multiplyMatrices(cH.projectionMatrix, cH.matrixWorldInverse);
		hc.forEach(([s, q]) => {
			s.visible = q.parent.visible && me.visible;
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
		coM.uniforms.tD.value = D;
		coM.uniforms.T.value = U.uT.value;
		// what is nearer than this keeps its light
		coM.uniforms.lit.value = S.lit ?? 3.2;
		coM.uniforms.mood.value.set(S.show ? 0 : (S.dim ?? 0), S.show ? 0 : Math.min(0.9, S.flash ?? 0), S.show ? 0 : (S.hurt ?? 0), cam.aspect);
		pass(coM, null);
	};
	/** The character screen: Willy, or nobody, under the night sky. The island is left as it was. */
	const portrait = (dt, w, h) => {
		const hidden = sc.children.filter((q) => q.visible && q !== me && q !== sky),
			was = { ...S },
			tall = w < h;
		hidden.forEach((q) => (q.visible = false));
		sky.visible = true;
		sky.material.uniforms.wide.value.set(Math.max(1, w / h), Math.max(1, h / w));
		S.shown = (S.shown || 0) + dt;
		// above every shadow, facing the sun, with a wave to begin with
		S.p.y += 300;
		Object.assign(S, { air: 0, fly: 0, sp: 0, bank: 0, f: 0, a: 0, cast: 0, c: 0, arm: 0, drawn: 0, lift: 0, yaw: Math.atan2(sun.x, sun.z) - 0.35 + (S.turn || 0), see: S.shown > 0.3 && S.shown < 3 ? 0 : null, wait: 9 });
		pose();
		me.visible = S.show === 'hero';
		const a = Math.atan2(sun.x, sun.z) - 0.35,
			d = tall ? 9.4 : 5.4,
			y = S.p.y + (tall ? 0.1 : 0.98);
		cam.fov = 28;
		cam.updateProjectionMatrix();
		cam.position.set(S.p.x + Math.sin(a) * d, y + 0.1, S.p.z + Math.cos(a) * d);
		cam.lookAt(S.p.x, y, S.p.z);
		cam.updateMatrixWorld();
		render();
		const { w: wave, shown } = S;
		Object.assign(S, was, { t: was.t + dt, w: wave, shown });
		S.p.y -= 300;
		hidden.forEach((q) => (q.visible = true));
		sky.visible = false;
		me.visible = true;
		S.lk = null;
	};
	const draw = (dt, marks, notes) => {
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
		if (S.show) return portrait(dt, w, h);
		S.shown = 0;
		pose();
		view(dt);
		who.value.copy(S.p);
		critters.draw(S.t, cam.position, trod.value, S);
		spots.draw(S.t);
		powers.draw(cv.height * cam.projectionMatrix.elements[5] * 0.5);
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
		render();
		drawn++;
		if (ctx) map();
		if (notes) tags({ host: notes, S, critters: critters.list, cam, w, h, dt });
		if (marks)
			STOPS.forEach((s, i) => {
				const e = marks.children[i];
				if (!e) return;
				tmp.set(s.x, at(s.x, s.z) + ({ TPE: 63, SEA: 51 }[s.code] ?? 24), s.z).project(cam);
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
	/** What is under a point of the picture, x and y from -1 to 1: a critter, a star or the guide, or a place on the ground. */
	const ray = new T.Raycaster(),
		point = new T.Vector2();
	const pick = (x, y) => {
		ray.setFromCamera(point.set(x, y), cam);
		const { origin: o, direction: d } = ray.ray;
		let far = 320,
			ground = null;
		for (let t = 0.6; t < far; t += 0.12 + t * 0.02) {
			const X = o.x + d.x * t,
				Y = o.y + d.y * t,
				Z = o.z + d.z * t;
			if (Y <= at(X, Z) || (t > 2 && solids.at(X, Y, Z, 0, true))) {
				far = t;
				ground = { x: X, z: Z };
				break;
			}
		}
		const near = (p, up, r) => {
			const t = (p.x - o.x) * d.x + (p.y + up - o.y) * d.y + (p.z - o.z) * d.z;
			return t > 0.5 && t < far + 1.5 && Math.hypot(o.x + d.x * t - p.x, o.y + d.y * t - p.y - up, o.z + d.z * t - p.z) < r + t * 0.012 ? t : Infinity;
		};
		// the critters come a moment after the island, so there may be none
		const best = (list, up, r) => list.map((c) => [near(c.p ?? c, up, r), c]).sort((a, b) => a[0] - b[0])[0] ?? [Infinity];
		const [a, foe] = best(critters.list.filter((c) => c.gone <= 0), 0.7, 1),
			[b, spot] = best(spots.list, 1.2, 0.95);
		if (a < Infinity && a <= b) return { foe };
		if (b < Infinity) return { spot: { id: spot.id, x: spot.x, z: spot.z } };
		if (!ground) return null;
		// They do not sit still to be clicked on: the ground at their feet will do.
		const beside = critters.list.find((c) => c.gone <= 0 && Math.hypot(c.p.x - ground.x, c.p.z - ground.z) < c.r + 0.8);
		if (beside) return { foe: beside };
		return at(ground.x, ground.z) > 0.5 ? { ground } : null;
	};
	/** The stop Willy is standing at, or -1. `held` is the stop shown now: it lets go a little later than it takes hold. */
	const standing = (held) => {
		const out = (s, a, b) => Math.hypot(S.p.x - s.x, S.p.z - s.z) > a && Math.hypot(S.p.x - s.x - s.ox, S.p.z - s.z - s.oz) > b;
		if (held >= 0 && !out(STOPS[held], 30, 16)) return held;
		return S.air ? -1 : STOPS.findIndex((s) => !out(s, 20, 6));
	};
	/** Whether the graphics card has finished the picture it was last given; with a slow one that takes seconds. */
	const card = gl.getContext();
	let mark = null;
	const settled = () => {
		if (!mark) {
			mark = card.fenceSync(card.SYNC_GPU_COMMANDS_COMPLETE, 0);
			card.flush();
		}
		// without a mark the context is lost, which is reported elsewhere
		if (mark && card.getSyncParameter(mark, card.SYNC_STATUS) !== card.SIGNALED) return false;
		card.deleteSync(mark);
		mark = null;
		return true;
	};
	await stage();
	sizeRT(Math.max(1, cv.clientWidth), Math.max(1, cv.clientHeight));
	gl.setRenderTarget(R.main);
	await gl.compileAsync(sc, cam);
	await stage();
	signal?.throwIfAborted();
	return {
		S,
		step,
		draw,
		settled,
		pose,
		jump,
		go,
		teleport,
		cast: powers.cast,
		attack: powers.attack,
		seek: powers.seek,
		chase: powers.chase,
		meet: powers.meet,
		pat: powers.pat,
		tame: () => critters.tame(S)?.name ?? null,
		walk: move.walk,
		dash: move.dash,
		pick,
		chart,
		spots: spots.list.map(({ id, x, y, z }) => ({ id, x, y, z })),
		solids,
		critters: critters.list,
		at,
		standing,
		gl,
		end: () => {
			gl.dispose();
			gl.forceContextLoss();
		}
	};
}
