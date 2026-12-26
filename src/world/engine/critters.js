// The island's small residents, a kind for each city. They hop about, come to look at Willy,
// and burst into what they are made of when a skill reaches them. They come back later.
import * as T from 'three';
import { Kit } from './kit.js';
import { STOPS, rnd } from './terrain.js';

const V = (x, y, z) => new T.Vector3(x, y, z),
	SP = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b),
	CY = (a, b, h, n = 24) => new T.CylinderGeometry(a, b, h, n),
	LA = (p, n = 28) =>
		new T.LatheGeometry(
			p.map((q) => new T.Vector2(...q)),
			n
		);
const TUBE = (p, r) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((a) => V(...a))), 10, r, 8);

/** Eyes, cheeks and a mouth on the front. Eyes are marked k = 2, and the shader shuts them. */
const face = (K, y, z, gap, s = 1) => {
	[-1, 1].forEach((e) => {
		K.add(SP(0.062 * s), '#2a1d26', { p: [e * gap, y, z], s: [0.86, 1.25, 0.5], k: 2 })
			.add(SP(0.02 * s, 10, 8), '#ffffff', { p: [e * gap + 0.018 * s, y + 0.032 * s, z + 0.03 * s], k: 2 })
			.add(SP(0.045 * s, 12, 8), '#ff9aa6', { p: [e * (gap + 0.075 * s), y - 0.07 * s, z - 0.02 * s], s: [1.2, 0.7, 0.35] });
	});
	K.add(new T.TorusGeometry(0.03 * s, 0.009 * s, 6, 12, Math.PI), '#4a2a32', { p: [0, y - 0.045 * s, z + 0.012], r: [0, 0, Math.PI] });
};
const feet = (K, c, gap, r = 0.085) => [-1, 1].forEach((e) => K.add(SP(r), c, { p: [e * gap, r * 0.7, 0.05], s: [1, 0.75, 1.3] }));

export const KINDS = {
	/** Taipei: a cup of bubble tea */
	TPE: {
		name: 'Boba',
		eye: 0.42,
		bits: ['#3a2420', '#d9a877', '#ffffff'],
		build: (K) => {
			feet(K, '#8a5a3c', 0.13);
			K.add(LA([[0, 0.1], [0.2, 0.1], [0.24, 0.16], [0.31, 0.62], [0.33, 0.66], [0, 0.66]]), '#e3b88b')
				.add(LA([[0.345, 0.64], [0.36, 0.67], [0.345, 0.7], [0.27, 0.8], [0.12, 0.86], [0, 0.87]]), '#eefaff', { k: 1 })
				.add(CY(0.042, 0.042, 0.5, 12), '#ff7fa8', { p: [0.08, 1, 0], r: [0, 0, -0.2] });
			for (let i = 0; i < 22; i++) {
				const a = i * 2.4,
					y = 0.17 + (i % 4) * 0.045;
				K.add(SP(0.042, 10, 8), '#3a2420', { p: [Math.sin(a) * (0.225 + y * 0.06), y, Math.cos(a) * (0.225 + y * 0.06)], k: 1 });
			}
			[-1, 1].forEach((e) => K.add(SP(0.055), '#e3b88b', { p: [e * 0.33, 0.4, 0.05], s: [1.3, 0.8, 0.9] }));
			face(K, 0.44, 0.27, 0.11);
		}
	},
	/** Seattle: a rain cloud in boots, with an umbrella */
	SEA: {
		name: 'Drizzle',
		eye: 0.52,
		bits: ['#6db9ee', '#dff1fb', '#ffffff'],
		build: (K) => {
			[-1, 1].forEach((e) => K.add(CY(0.075, 0.085, 0.2, 16), '#ffc53d', { p: [e * 0.13, 0.13, 0] }).add(SP(0.095), '#ffc53d', { p: [e * 0.13, 0.07, 0.05], s: [0.95, 0.65, 1.35] }));
			[[0, 0.5, 0, 0.3], [0.25, 0.44, 0, 0.21], [-0.25, 0.44, 0, 0.21], [0.12, 0.68, -0.03, 0.2], [-0.13, 0.65, -0.02, 0.22], [0, 0.45, -0.17, 0.22]].forEach(([x, y, z, r]) =>
				K.add(SP(r), '#e6f1f8', { p: [x, y, z] })
			);
			K.add(SP(0.26), '#b9d3e6', { p: [0, 0.36, 0], s: [1.25, 0.55, 0.95] });
			face(K, 0.52, 0.28, 0.115);
			// the umbrella
			K.add(CY(0.014, 0.014, 0.75, 8), '#8a5a3c', { p: [0.42, 0.78, 0.04] }).add(LA([[0.4, 1.06], [0.33, 1.16], [0.2, 1.25], [0, 1.29]], 8), '#2f8f6f', { p: [0.42, 0, 0.04] });
			K.add(SP(0.07), '#e6f1f8', { p: [0.42, 0.5, 0.05] });
			for (let i = 0; i < 5; i++) K.add(SP(0.028, 8, 8), '#6db9ee', { p: [-0.24 + i * 0.12, 0.17 + (i % 2) * 0.05, -0.13], s: [0.8, 1.5, 0.8] });
		}
	},
	/** Champaign: an ear of corn */
	CMI: {
		name: 'Kernel',
		eye: 0.5,
		bits: ['#fff6d8', '#ffd84d', '#ffffff'],
		build: (K) => {
			feet(K, '#7da93e', 0.1);
			K.add(LA([[0, 0.08], [0.17, 0.1], [0.24, 0.26], [0.245, 0.5], [0.2, 0.78], [0.1, 0.95], [0, 0.98]]), '#f6c63a');
			for (let r = 0; r < 11; r++) {
				const y = 0.2 + r * 0.068,
					R = y < 0.5 ? 0.245 : 0.245 - (y - 0.5) ** 1.5 * 0.42;
				for (let i = 0; i < 16; i++) {
					const a = ((i + (r % 2) * 0.5) / 16) * 6.2832;
					if (Math.cos(a) > 0.62 && y > 0.36 && y < 0.62) continue;
					K.add(SP(0.047, 8, 6), (i + r) % 3 ? '#ffd84d' : '#ffe684', { p: [Math.sin(a) * R * 0.95, y, Math.cos(a) * R * 0.95], s: [1, 0.85, 1] });
				}
			}
			// husks for arms
			[[0.95, 0.42], [-0.95, 0.42], [2.5, 0.5], [-2.5, 0.5], [3.14, 0.62]].forEach(([a, h], i) => {
				const s = Math.sin(a),
					c = Math.cos(a);
				K.add(SP(0.2, 14, 12), i % 2 ? '#7fb547' : '#93c653', { p: [s * 0.23, h * 0.75, c * 0.2], r: [c * 0.4, a, -s * 0.45], s: [0.62, 1.45, 0.24] });
			});
			face(K, 0.49, 0.235, 0.1);
			K.add(TUBE([[0, 0.95, 0], [0.04, 1.08, 0.02], [0.13, 1.13, 0.03]], 0.02), '#e9a94a').add(TUBE([[0, 0.95, 0], [-0.03, 1.07, 0], [-0.11, 1.1, -0.04]], 0.02), '#e9a94a');
		}
	},
	/** San Jose: a bug, as in software */
	SJC: {
		name: 'Bug',
		eye: 0.34,
		bits: ['#37d08a', '#ffd35e', '#1c7a55'],
		build: (K) => {
			for (let i = 0; i < 3; i++) [-1, 1].forEach((e) => K.add(TUBE([[e * 0.22, 0.24, -0.2 + i * 0.2], [e * 0.38, 0.27, -0.2 + i * 0.2], [e * 0.44, 0.02, -0.2 + i * 0.2]], 0.027), '#e9c46a', { k: 1 }));
			K.add(SP(0.33), '#2fae78', { p: [0, 0.34, -0.06], s: [0.95, 0.78, 1.1] })
				.add(SP(0.22), '#1f7f5a', { p: [0, 0.34, 0.2], s: [1.05, 0.95, 0.75] })
				// a chip on its back, with gold tracks
				.add(new T.BoxGeometry(0.24, 0.06, 0.24), '#20262e', { p: [0, 0.6, -0.08] });
			for (let i = 0; i < 4; i++) [-1, 1].forEach((e) => K.add(new T.BoxGeometry(0.07, 0.022, 0.025), '#ffd35e', { p: [e * 0.15, 0.59, -0.17 + i * 0.06], k: 1 }).add(new T.BoxGeometry(0.025, 0.022, 0.07), '#ffd35e', { p: [-0.09 + i * 0.06, 0.59, -0.08 + e * 0.15], k: 1 }));
			[-1, 1].forEach((e) => K.add(TUBE([[e * 0.09, 0.5, 0.25], [e * 0.14, 0.68, 0.3], [e * 0.22, 0.74, 0.38]], 0.014), '#1f7f5a').add(SP(0.042, 10, 8), '#ff5d7a', { p: [e * 0.22, 0.75, 0.39] }));
			face(K, 0.37, 0.345, 0.1);
		}
	}
};
/** A small robot that carries out the Agents skill. */
export const robot = (K) => {
	K.add(SP(0.17), '#f7f8fa', { s: [1.15, 0.92, 0.95] })
		.add(SP(0.14), '#1c2740', { p: [0, 0.01, 0.055], s: [1.08, 0.72, 0.85], k: 1 })
		.add(CY(0.01, 0.01, 0.12, 8), '#8c98a8', { p: [0, 0.2, 0] })
		.add(SP(0.035, 10, 8), '#ffcc4d', { p: [0, 0.27, 0], m: 6 });
	[-1, 1].forEach((e) => K.add(SP(0.028, 10, 8), '#58f0ff', { p: [e * 0.055, 0.02, 0.17], s: [0.85, 1.35, 0.5], m: 6 }).add(SP(0.06, 12, 8), '#58b8ff', { p: [e * 0.21, -0.01, 0], s: [0.55, 1, 1] }));
};

/** The brush for critters and robots: the buildings' light, a rim, and an ink outline that keeps its width. */
export function brush(SM, SURF, eye = 0) {
	const bk = { value: 1 },
		fade = { value: 1 },
		vs = (grow) =>
			`in vec3 color, mq; in float kd; uniform float bk, ey; out vec3 w, n, c; out vec3 q; out float k; void main(){ vec3 p = position; if (kd > 1.5) p.y = mix(ey, p.y, bk); vec3 N = normalize(mat3(modelMatrix) * normal); vec4 h = modelMatrix * vec4(p, 1.); ${grow ? 'if (kd > 1.5) h.xyz -= N*.05; h.xyz += N * clamp(length(h.xyz - uEye)*.0021, .004, .03);' : ''} w = h.xyz; n = N; c = color; q = mq; k = kd; gl_Position = projectionMatrix * viewMatrix * h; }`,
		u = { bk, ey: { value: eye }, fade };
	return {
		bk,
		fill: SM(
			vs(false),
			SURF +
				'in vec3 w, n, c, q; in float k; void main(){ if (tooNear(w)) discard; vec3 N = normalize(n), v = normalize(uEye - w); float sh = sunFar(w + vec3(0.,.25,0.), N); float glow; vec3 a = surface(c, q, w, N, v, sh, glow); vec3 o = mix(light(a, N, sh), a, glow); if (k > .5) o += vec3(1.) * pow(max(dot(N, normalize(v + uSun)), 0.), 60.) * .8; o += vec3(1.,.96,.85) * pow(1. - max(dot(N, v), 0.), 3.) * .35 * (.4 + .6*sh); O = vec4(air(o, w), 1.); }',
			{ u }
		),
		ink: SM(vs(true), 'in vec3 w, n, c; void main(){ if (tooNear(w)) discard; O = vec4(air(c*.32 + vec3(.03,.02,.05), w), 1.); }', { u, side: T.BackSide })
	};
}

const HOMES = [
	// the first three meet him on the way down from the hill
	[0, -1, -17],
	[0, 3, -21],
	[0, -5, -34],
	...[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3, 4].map((k) => [i, STOPS[i].x + STOPS[i].ox + Math.sin(k * 1.25 + i) * (7 + k * 1.6), STOPS[i].z + STOPS[i].oz + Math.cos(k * 1.25 + i) * (7 + k * 1.6)]))
];

export function makeCritters({ SM, SURF, at, solids, scene, still }) {
	const shapes = STOPS.map((s) => {
		const K = new Kit();
		KINDS[s.code].build(K);
		return K.geo();
	});
	const shadow = new T.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2),
		dark = SM(
			'out vec2 q; out vec3 w; void main(){ q = position.xz/.42; vec4 h = modelMatrix * vec4(position, 1.); w = h.xyz; gl_Position = projectionMatrix * viewMatrix * h; }',
			'in vec2 q; in vec3 w; void main(){ O = vec4(.05,.12,.14, .42 * smoothstep(1., .15, length(q))); }',
			{ transparent: true, depthWrite: false }
		);
	const list = HOMES.map(([kind, x, z], i) => {
		const p = { x, z };
		solids.clear(p, at(x, z), 1, 0.6);
		const m = new T.Group(),
			{ bk, fill, ink } = brush(SM, SURF, KINDS[STOPS[kind].code].eye);
		[fill, ink].forEach((mat) => {
			const q = new T.Mesh(shapes[kind], mat);
			q.frustumCulled = false;
			m.add(q);
		});
		const spot = new T.Mesh(shadow, dark);
		spot.renderOrder = 3;
		scene.add(m, spot);
		return {
			kind,
			m,
			spot,
			bk,
			home: [p.x, p.z],
			p: { x: p.x, y: 0, z: p.z },
			yaw: rnd(i) * 6,
			t: rnd(i + 9) * 2,
			hop: 0,
			dir: [0, 0],
			gone: 0,
			size: 1,
			seed: i
		};
	}).filter((c) => at(c.p.x, c.p.z) > 0.8 && !solids.at(c.p.x, at(c.p.x, c.p.z) + 0.4, c.p.z, 0.2));
	const spin = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

	const step = (dt, S) => {
		for (const c of list) {
			if (c.gone > 0) {
				c.gone -= dt;
				if (c.gone > 0) continue;
				c.p.x = c.home[0];
				c.p.z = c.home[1];
				c.size = 0.01;
			}
			c.size += (1 - c.size) * Math.min(1, dt * 5);
			const dx = S.p.x - c.p.x,
				dz = S.p.z - c.p.z,
				d = Math.hypot(dx, dz),
				near = d < 10 && Math.abs(S.p.y - c.p.y) < 3;
			if (d > 90) {
				c.p.y = at(c.p.x, c.p.z);
				continue;
			}
			c.t += dt;
			// one hop: squat, fly, land
			if (c.t > (near ? 0.75 : 1.5 + (c.seed % 5) * 0.3)) {
				c.t = 0;
				let a = rnd(c.seed + Math.floor(S.t * 3)) * 6.28,
					len = 0.9;
				const hx = c.home[0] - c.p.x,
					hz = c.home[1] - c.p.z;
				if (Math.hypot(hx, hz) > 11) a = Math.atan2(hx, hz);
				else if (near) {
					a = Math.atan2(dx, dz);
					// on the tour they keep a polite distance and watch
					len = d < (S.auto || S.see != null ? 2.6 : 0.5) ? 0 : 1.1;
					c.face = a;
				} else if (still) len = 0;
				c.dir = [Math.sin(a) * len, Math.cos(a) * len];
				if (len) c.face = a;
			}
			const f = Math.min(1, c.t / 0.45);
			if (f < 1) {
				const x = c.p.x + (c.dir[0] * dt) / 0.45,
					z = c.p.z + (c.dir[1] * dt) / 0.45,
					h = at(x, z);
				if (h > 0.6 && Math.abs(h - at(c.p.x, c.p.z)) < 0.16) {
					c.p.x = x;
					c.p.z = z;
				}
			}
			solids.clear(c.p, at(c.p.x, c.p.z), 0.9, 0.36);
			for (const o of list) {
				if (o === c || o.gone > 0) continue;
				const ox = c.p.x - o.p.x,
					oz = c.p.z - o.p.z,
					l = Math.hypot(ox, oz);
				if (l > 0.001 && l < 0.75) {
					c.p.x += (ox / l) * (0.75 - l) * 0.5;
					c.p.z += (oz / l) * (0.75 - l) * 0.5;
				}
			}
			c.hop = Math.sin(f * Math.PI) * (near ? 0.42 : 0.3);
			c.p.y = at(c.p.x, c.p.z);
			c.yaw += spin(c.face ?? c.yaw, c.yaw) * Math.min(1, dt * 8);
			// Willy and a critter never share a place: he moves it, and it gives him a nudge
			const r = 0.78;
			if (d < r && d > 0.001 && Math.abs(S.p.y - c.p.y) < 0.9) {
				c.p.x -= (dx / d) * (r - d);
				c.p.z -= (dz / d) * (r - d);
				solids.clear(c.p, c.p.y, 0.9, 0.36);
				if (S.sp > 0.5 && !S.auto && S.see == null && !S.air && !S.dash && !(c.shy > S.t)) {
					S.px += (dx / d) * 3;
					S.pz += (dz / d) * 3;
					c.shy = S.t + 1.4;
				}
			}
		}
	};
	const draw = (t) => {
		for (const c of list) {
			c.m.visible = c.spot.visible = c.gone <= 0;
			if (c.gone > 0) continue;
			const f = c.t / 0.45,
				squash = f < 1 ? 1 + Math.sin(f * Math.PI) * 0.14 : 1 - Math.max(0, 1 - (f - 1) * 2.4) * 0.17 * Math.cos((f - 1) * 9) + Math.sin(t * 2.4 + c.seed) * 0.02,
				g = 1.18 * c.size;
			c.m.position.set(c.p.x, c.p.y + c.hop, c.p.z);
			c.m.rotation.y = c.yaw;
			c.m.scale.set(g / Math.sqrt(squash), g * squash, g / Math.sqrt(squash));
			c.spot.position.set(c.p.x, c.p.y + 0.06, c.p.z);
			c.spot.scale.setScalar(g * (1 - c.hop * 0.6));
			const b = (t * 0.31 + c.seed * 0.37) % 1;
			c.bk.value = b < 0.035 ? 0.12 : 1;
		}
	};
	/** Everyone within r of (x, z). */
	const within = (x, z, r) => list.filter((c) => c.gone <= 0 && Math.hypot(c.p.x - x, c.p.z - z) < r);
	return { list, step, draw, within };
}
