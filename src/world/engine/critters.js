// The island's small residents, a kind for each city. They wander, nap and visit each other until
// they notice Willy; then they circle, take turns to attack, and tire. Beaten, they burst into
// what they are made of, and come back later.
import * as T from 'three';
import { Kit } from './kit.js';
import { STOPS, rnd } from './terrain.js';

const WHITE = [1, 1, 1];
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
		// a colour laid over the whole of it, and how much: white when hit, red before it strikes
		hot = { value: new T.Vector4(1, 1, 1, 0) },
		fade = { value: 1 },
		vs = (grow) =>
			`in vec3 color, mq; in float kd; uniform float bk, ey; out vec3 w, n, c; out vec3 q; out float k; void main(){ vec3 p = position; if (kd > 1.5) p.y = mix(ey, p.y, bk); vec3 N = normalize(mat3(modelMatrix) * normal); vec4 h = modelMatrix * vec4(p, 1.); ${grow ? 'if (kd > 1.5) h.xyz -= N*.05; h.xyz += N * clamp(length(h.xyz - uEye)*.0021, .004, .03);' : ''} w = h.xyz; n = N; c = color; q = mq; k = kd; gl_Position = projectionMatrix * viewMatrix * h; }`,
		u = { bk, hot, ey: { value: eye }, fade };
	return {
		bk,
		hot,
		fill: SM(
			vs(false),
			SURF +
				'uniform vec4 hot; in vec3 w, n, c, q; in float k; void main(){ if (tooNear(w)) discard; vec3 N = normalize(n), v = normalize(uEye - w); float sh = sunFar(w + vec3(0.,.25,0.), N); float glow; vec3 a = surface(c, q, w, N, v, sh, glow); vec3 o = mix(light(a, N, sh), a, glow); if (k > .5) o += vec3(1.) * pow(max(dot(N, normalize(v + uSun)), 0.), 60.) * .8; o += vec3(1.,.96,.85) * pow(1. - max(dot(N, v), 0.), 3.) * .35 * (.4 + .6*sh); o = mix(o, hot.rgb*1.25, hot.a); O = vec4(air(o, w), 1.); }',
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
/** Metres: how near he is noticed, how far from home they follow him, and how close each kind likes to be. */
const SEES = 9.5,
	LEASH = 24,
	RANGE = { TPE: 7, SEA: 6, CMI: 4.6, SJC: 5.4 };
const spin = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/**
 * What each of them does, a state at a time:
 *   idle   wanders, looks about, dozes          → sees him, or is hit → wary
 *   wary   jumps up with a "!" and warns others → hunt
 *   hunt   closes in and circles, waiting its turn; two at most attack together
 *   tell   draws back, glowing, while the ground shows where it will land
 *   act    the attack, which can be dodged      → rest
 *   rest   out of breath: the time to strike back
 *   hurt   knocked back                         → hunt
 *   home   he went too far: they go back and heal
 */
export function makeCritters({ SM, SURF, at, solids, scene, still, fx }) {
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
			code = STOPS[kind].code,
			{ bk, hot, fill, ink } = brush(SM, SURF, KINDS[code].eye);
		[fill, ink].forEach((mat) => {
			const q = new T.Mesh(shapes[kind], mat);
			q.frustumCulled = false;
			m.add(q);
		});
		const spot = new T.Mesh(shadow, dark);
		spot.renderOrder = 3;
		scene.add(m, spot);
		const lv = i < 3 ? 5 : 20 + kind * 10 + (i % 5);
		return { kind, code, name: KINDS[code].name, lv, max: 2600 + lv * 40, hp: 2600 + lv * 40, m, spot, bk, hot, home: [p.x, p.z], p: { x: p.x, y: at(p.x, p.z), z: p.z }, yaw: rnd(i) * 6, st: 'idle', t: rnd(i + 9) * 2, mood: 0, ph: rnd(i) * 6, go: 0, vx: 0, vz: 0, h: 0, vh: 0, white: 0, shown: 0, gone: 0, size: 1, seed: i, cool: 1 + rnd(i + 3) * 2 };
	}).filter((c) => at(c.p.x, c.p.z) > 0.8 && !solids.at(c.p.x, at(c.p.x, c.p.z) + 0.4, c.p.z, 0.2));

	const to = (c, st) => {
		c.st = st;
		c.t = 0;
	};
	const move = (c, x, z) => {
		const h = at(x, z);
		if (h > 0.6 && (c.h > 0.3 || Math.abs(h - c.p.y) < 0.12 + Math.hypot(x - c.p.x, z - c.p.z) * 1.5)) {
			c.p.x = x;
			c.p.z = z;
			return true;
		}
		return false;
	};
	/** Walks towards (x, z). Says how far it still is. */
	const walk = (c, x, z, sp, dt) => {
		const dx = x - c.p.x,
			dz = z - c.p.z,
			d = Math.hypot(dx, dz);
		if (d < 0.15) {
			c.go += (0 - c.go) * Math.min(1, dt * 8);
			return d;
		}
		c.go += (sp - c.go) * Math.min(1, dt * 6);
		let a = Math.atan2(dx, dz);
		// round whatever stands in the way
		for (const b of [0, 0.7, -0.7, 1.4, -1.4]) {
			const X = c.p.x + Math.sin(a + b) * 1.1,
				Z = c.p.z + Math.cos(a + b) * 1.1;
			if (!solids.at(X, c.p.y + 0.4, Z, 0.3) && Math.abs(at(X, Z) - c.p.y) < 1.4) {
				a += b;
				break;
			}
		}
		c.face = a;
		// hops: it moves while it is off the ground
		const s = c.go * dt * (0.35 + 1.3 * Math.max(0, Math.sin(c.ph)));
		move(c, c.p.x + Math.sin(a) * s, c.p.z + Math.cos(a) * s);
		return d;
	};
	/** Where it will come down in `secs`, and what happens there. */
	const strike = (S, x, z, r, secs, land) => {
		fx.circle(x, z, r, secs, '#ff5a3c', '#ffd9a0', { bad: true });
		return { t: secs, x, z, r, land, S };
	};
	const due = [];
	const blow = (S, x, z, r, hurts) => {
		if (Math.hypot(S.p.x - x, S.p.z - z) < r + 0.25 && S.p.y - at(x, z) < 1.3) S.struck?.(hurts, x, z);
	};
	const moves = {
		/** three pearls, lobbed at where he stands */
		TPE: (c, S) => {
			for (let i = 0; i < 3; i++)
				due.push({ t: i * 0.22, land: () => {
					if (c.gone > 0 || c.st !== 'act') return;
					const a = rnd(c.seed + i + S.t) * 6.28,
						x = S.p.x + Math.sin(a) * i * 0.7,
						z = S.p.z + Math.cos(a) * i * 0.7,
						from = [c.p.x, c.p.y + 0.9, c.p.z],
						y = at(x, z) + 0.2,
						T0 = 0.85;
					due.push(strike(S, x, z, 0.95, T0, () => {
						fx.burst(x, y, z, 12, [[0.23, 0.14, 0.12], [0.85, 0.66, 0.47]], 3.4, 0.16, 0.6, 2, 12);
						fx.orb(x, y, z, 1, 0.3, '#c98a5a', '#fff0d8');
						blow(S, x, z, 0.95, 90);
					}));
					fx.ribbon(0.16, '#5a3524', '#f5d3a8', (t) => (t > T0 ? null : [from[0] + ((x - from[0]) * t) / T0, from[1] + ((y - from[1]) * t) / T0 + Math.sin((t / T0) * Math.PI) * 2.6, from[2] + ((z - from[2]) * t) / T0]), T0 + 0.3);
				} });
		},
		/** a cloudburst over his head */
		SEA: (c, S) => {
			const { x, z } = S.p,
				y = at(x, z);
			for (let i = 0; i < 16; i++) due.push({ t: 0.3 + i * 0.045, land: () => fx.spark(x + (rnd(i) - 0.5) * 3, y + 5, z + (rnd(i + 40) - 0.5) * 3, 0, -9, 0, 0.3, 0.5, [0.45, 0.75, 1]) });
			due.push(strike(S, x, z, 1.9, 1.05, () => {
				fx.pillar(x, y, z, 1.7, 7, 0.5, '#4aa6ff', '#eaf8ff');
				fx.ripple(x, z, 2.6, 0.8, 0.5, '#4aa6ff', '#ffffff');
				fx.burst(x, y + 0.2, z, 22, [[0.4, 0.75, 1], WHITE], 4, 0.22, 0.6, 0, 9);
				blow(S, x, z, 1.9, 130);
			}));
		},
		/** a great leap, landing in a burst of popcorn */
		CMI: (c, S) => {
			const d = Math.hypot(S.p.x - c.p.x, S.p.z - c.p.z) || 1,
				k = Math.min(1, 7 / d),
				x = c.p.x + (S.p.x - c.p.x) * k,
				z = c.p.z + (S.p.z - c.p.z) * k;
			c.leap = { x: c.p.x, z: c.p.z, X: x, Z: z };
			due.push(strike(S, x, z, 2.1, 0.8, () => {
				const y = at(x, z);
				fx.ripple(x, z, 2.8, 0.7, 0.45, '#ffc93c', '#fffbe0');
				fx.burst(x, y + 0.3, z, 26, [[1, 0.97, 0.85], [1, 0.85, 0.3]], 5, 0.24, 0.9, 2, 11);
				blow(S, x, z, 2.1, 140);
			}));
		},
		/** a charge in a straight line */
		SJC: (c, S) => {
			c.dash = Math.atan2(S.p.x - c.p.x, S.p.z - c.p.z);
			c.bit = false;
			fx.ribbon(0.3, '#37d08a', '#eafff0', () => (c.st === 'act' ? [c.p.x, c.p.y + 0.35, c.p.z] : null), 1.4);
		}
	};
	const LASTS = { TPE: 1.1, SEA: 0.9, CMI: 0.8, SJC: 0.5 };

	const step = (dt, S) => {
		for (let i = due.length - 1; i >= 0; i--) if ((due[i].t -= dt) <= 0) due.splice(i, 1)[0].land();
		const calm = S.auto || S.see != null || S.goal != null || S.air > 0 && S.fly > 0;
		let busy = 0;
		for (const c of list) if (c.gone <= 0 && (c.st === 'tell' || c.st === 'act')) busy++;
		S.fight = false;
		for (const c of list) {
			if (c.gone > 0) {
				c.gone -= dt;
				if (c.gone > 0) continue;
				Object.assign(c, { hp: c.max, size: 0.01, vx: 0, vz: 0, h: 0, vh: 0, shown: 0, white: 0 });
				c.p.x = c.home[0];
				c.p.z = c.home[1];
				to(c, 'idle');
			}
			c.size += (1 - c.size) * Math.min(1, dt * 5);
			c.white = Math.max(0, c.white - dt * 5);
			const dx = S.p.x - c.p.x,
				dz = S.p.z - c.p.z,
				d = Math.hypot(dx, dz),
				face = Math.atan2(dx, dz);
			if (d > 90) {
				c.p.y = at(c.p.x, c.p.z);
				if (c.st !== 'idle') to(c, 'idle');
				continue;
			}
			c.t += dt;
			c.shown = Math.max(0, c.shown - dt);
			c.cool -= dt;
			const far = Math.hypot(c.p.x - c.home[0], c.p.z - c.home[1]),
				angry = c.st !== 'idle' && c.st !== 'home';
			if (angry) {
				S.fight = true;
				c.shown = 4;
			}
			if (angry && c.st !== 'hurt' && c.st !== 'act' && (far > LEASH || d > LEASH || calm)) to(c, 'home');
			let pace = 0;
			switch (c.st) {
				case 'idle': {
					const sees = !calm && !still && d < SEES && Math.abs(S.p.y - c.p.y) < 3.5 && (d < 3.5 || Math.cos(spin(face, c.yaw)) > -0.2 || S.sp > 8);
					if (sees && !(c.mood === 3 && d > 4)) {
						to(c, 'wary');
						break;
					}
					if (c.t > c.until || c.until === undefined) {
						// something new: a stroll, a look round, a visit to a friend, or a nap
						c.t = 0;
						c.mood = Math.floor(rnd(c.seed * 7 + Math.floor(S.t)) * 4);
						c.until = [3.2, 2.2, 3.5, 7][c.mood];
						const pal = c.mood === 2 && list.find((o) => o !== c && o.gone <= 0 && o.kind === c.kind && Math.hypot(o.p.x - c.p.x, o.p.z - c.p.z) < 14),
							a = rnd(c.seed + Math.floor(S.t * 3)) * 6.28;
						c.aim = pal ? [pal.p.x + Math.sin(a), pal.p.z + Math.cos(a)] : [c.home[0] + Math.sin(a) * 5, c.home[1] + Math.cos(a) * 5];
					}
					if (calm && d < 9) c.face = face;
					else if ((c.mood === 0 || c.mood === 2) && !still) pace = walk(c, ...c.aim, 1.7, dt) > 0.4 ? 1 : 0;
					else if (c.mood === 1) c.face = c.yaw + Math.sin(c.t * 2.4) * 0.05;
					break;
				}
				case 'wary':
					c.face = face;
					if (c.t < dt * 1.5) {
						c.vh = 4.2;
						c.said = 0.9;
						list.forEach((o) => o !== c && o.st === 'idle' && o.gone <= 0 && Math.hypot(o.p.x - c.p.x, o.p.z - c.p.z) < 8 && due.push({ t: 0.26, land: () => o.st === 'idle' && to(o, 'wary') }));
					}
					if (c.t > 0.75) to(c, 'hunt');
					break;
				case 'hunt': {
					const want = RANGE[c.code] * (c.cool > 0 ? 1.05 : 0.8),
						// each its own place on the ring round him
						a = face + Math.PI + spin(c.seed * 2.1 + S.t * 0.12 * (c.seed % 2 ? 1 : -1), face + Math.PI) * 0.35;
					pace = 1;
					if (walk(c, S.p.x + Math.sin(a) * want, S.p.z + Math.cos(a) * want, d > want + 3 ? 4.6 : 2.4, dt) < 0.6) pace = 0;
					if (d < want + 2) c.face = face;
					if (c.cool < 0 && d < want + 2.5 && busy < 2 && c.h <= 0) {
						busy++;
						to(c, 'tell');
					}
					break;
				}
				case 'tell':
					c.face = face;
					if (c.t > 0.7) {
						to(c, 'act');
						moves[c.code](c, S);
					}
					break;
				case 'act': {
					const f = c.t / LASTS[c.code];
					if (c.leap) {
						const { x, z, X, Z } = c.leap,
							k = Math.min(1, f);
						c.h = Math.sin(k * Math.PI) * 3.2 + 0.01;
						move(c, x + (X - x) * k, z + (Z - z) * k);
						c.vh = 0;
					} else if (c.code === 'SJC') {
						c.face = c.dash;
						move(c, c.p.x + Math.sin(c.dash) * 15 * dt, c.p.z + Math.cos(c.dash) * 15 * dt);
						if (!c.bit && d < 1.1 && Math.abs(S.p.y - c.p.y) < 1.2) {
							c.bit = true;
							S.struck?.(120, c.p.x, c.p.z);
						}
					}
					if (f >= 1) {
						c.leap = null;
						c.h = 0;
						c.cool = 2.2 + rnd(c.seed + S.t) * 2.2;
						to(c, 'rest');
					}
					break;
				}
				case 'rest':
					if (c.t > 1.1) to(c, 'hunt');
					break;
				case 'hurt':
					c.face = face;
					if (c.t > c.reel && c.h <= 0) {
						c.cool = Math.max(c.cool, 0.5);
						to(c, 'hunt');
					}
					break;
				case 'home':
					pace = 1;
					c.hp = Math.min(c.max, c.hp + c.max * dt * 0.4);
					if (walk(c, ...c.home, 5, dt) < 1 || c.t > 9) to(c, 'idle');
			}
			// thrown about by what hits it
			const fade = Math.exp(-dt * 5);
			if (Math.hypot(c.vx, c.vz) > 0.05) move(c, c.p.x + c.vx * dt, c.p.z + c.vz * dt);
			c.vx *= fade;
			c.vz *= fade;
			if (!c.leap && (c.h > 0 || c.vh > 0)) {
				c.vh -= 19 * dt;
				c.h += c.vh * dt;
				if (c.h <= 0) c.h = c.vh = 0;
			}
			solids.clear(c.p, at(c.p.x, c.p.z), 0.9, 0.36);
			for (const o of list) {
				if (o === c || o.gone > 0) continue;
				const ox = c.p.x - o.p.x,
					oz = c.p.z - o.p.z,
					l = Math.hypot(ox, oz);
				if (l > 0.001 && l < 0.85) {
					c.p.x += (ox / l) * (0.85 - l) * 0.5;
					c.p.z += (oz / l) * (0.85 - l) * 0.5;
				}
			}
			if (pace || Math.sin(c.ph) > 0.05) c.ph = (c.ph + dt * (c.st === 'hunt' || c.st === 'home' ? 11 : 7.5)) % 6.2832;
			c.hop = Math.max(0, Math.sin(c.ph)) * (c.st === 'idle' ? 0.24 : 0.34);
			c.p.y = at(c.p.x, c.p.z);
			c.yaw += spin(c.face ?? c.yaw, c.yaw) * Math.min(1, dt * 8);
			c.said = Math.max(0, (c.said ?? 0) - dt);
			// Willy and a critter never share a place: whoever comes, it is the critter that gives way
			const r = 0.78;
			if (d < r && d > 0.001 && Math.abs(S.p.y - c.p.y) < 0.9) {
				c.p.x -= (dx / d) * (r - d);
				c.p.z -= (dz / d) * (r - d);
				solids.clear(c.p, c.p.y, 0.9, 0.36);
			}
		}
	};
	/** Takes `much` off it and throws it along (dx, dz), and `up`. True if that was the end of it. */
	const hurt = (c, much, dx, dz, up = 0) => {
		if (c.gone > 0) return false;
		c.hp -= much;
		c.white = 1;
		c.shown = 5;
		c.vx = dx;
		c.vz = dz;
		c.vh = Math.max(c.vh, up);
		if (up) c.h = Math.max(c.h, 0.01);
		c.leap = null;
		c.reel = up ? 0.6 : 0.38;
		to(c, 'hurt');
		if (c.hp > 0) return false;
		c.gone = 20 + (c.seed % 8);
		return true;
	};
	const draw = (t) => {
		for (const c of list) {
			c.m.visible = c.spot.visible = c.gone <= 0;
			if (c.gone > 0) continue;
			const nap = c.st === 'idle' && c.mood === 3,
				tell = c.st === 'tell' ? Math.min(1, c.t / 0.7) : 0,
				rest = c.st === 'rest' ? 1 : 0;
			let squash = 1 + Math.sin(t * 2.4 + c.seed) * 0.02 + (c.hop > 0.01 ? c.hop * 0.45 : Math.sin(c.ph) < 0 ? Math.sin(c.ph) * 0.08 : 0);
			if (tell) squash = 1 - 0.26 * tell + Math.sin(t * 60) * 0.025;
			if (rest) squash = 0.9 + Math.sin(t * 13) * 0.07;
			if (nap) squash = 0.86 + Math.sin(t * 1.6) * 0.035;
			if (c.st === 'hurt') squash = 1 + 0.2 * Math.sin(c.t * 22) * Math.exp(-c.t * 5);
			const g = 1.18 * c.size;
			c.m.position.set(c.p.x, c.p.y + c.hop + c.h, c.p.z);
			c.m.rotation.set(c.st === 'hurt' ? -0.5 * Math.exp(-c.t * 4) : tell ? -0.22 * tell : c.st === 'act' && c.code === 'SJC' ? 0.3 : 0, c.yaw, rest ? Math.sin(t * 7) * 0.08 : 0, 'YXZ');
			c.m.scale.set(g / Math.sqrt(squash), g * squash, g / Math.sqrt(squash));
			c.spot.position.set(c.p.x, c.p.y + 0.06, c.p.z);
			c.spot.scale.setScalar(g * (1 - Math.min(0.8, (c.hop + c.h) * 0.4)));
			c.hot.value.set(1, tell ? 0.32 : 1, tell ? 0.2 : 1, Math.max(c.white * 0.85, tell * (0.35 + 0.25 * Math.sin(t * 26))));
			const b = (t * 0.31 + c.seed * 0.37) % 1;
			c.bk.value = nap || c.st === 'hurt' || b < 0.035 ? 0.12 : 1;
		}
	};
	/** Everyone within r of (x, z). */
	const within = (x, z, r) => list.filter((c) => c.gone <= 0 && Math.hypot(c.p.x - x, c.p.z - z) < r);
	return { list, step, draw, within, hurt };
}
