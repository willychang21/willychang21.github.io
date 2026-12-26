// The island's small residents, two kinds for each city. They wander, nap and visit each other until
// they notice Willy; then they circle, take turns to attack, and tire. Beaten, they burst into
// what they are made of, and come back later.
import * as T from 'three';
import { KINDS, readBeast, skeleton, skin } from './beasts.js';
import { STOPS, rnd } from './terrain.js';

const WHITE = [1, 1, 1];
const SP = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b),
	CY = (a, b, h, n = 24) => new T.CylinderGeometry(a, b, h, n);
/** A small robot that carries out the Agents skill. */
export const robot = (K) => {
	K.add(SP(0.17), '#f7f8fa', { s: [1.15, 0.92, 0.95] })
		.add(SP(0.14), '#1c2740', { p: [0, 0.01, 0.055], s: [1.08, 0.72, 0.85], k: 1 })
		.add(CY(0.01, 0.01, 0.12, 8), '#8c98a8', { p: [0, 0.2, 0] })
		.add(SP(0.035, 10, 8), '#ffcc4d', { p: [0, 0.27, 0], m: 6 });
	[-1, 1].forEach((e) => K.add(SP(0.028, 10, 8), '#58f0ff', { p: [e * 0.055, 0.02, 0.17], s: [0.85, 1.35, 0.5], m: 6 }).add(SP(0.06, 12, 8), '#58b8ff', { p: [e * 0.21, -0.01, 0], s: [0.55, 1, 1] }));
};

/** The brush for robots: the buildings' light, a rim, and an ink outline that keeps its width. */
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
/** Metres: how near he is noticed, and how far from home they follow him. */
const SEES = 9.5,
	LEASH = 24;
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
export function makeCritters({ SM, at, solids, scene, still, lite, fx, beast, signal }) {
	// A kind's model is fetched when Willy first comes near one. Until it is here, that kind is not.
	const shapes = {};
	const fetchShape = async (code) => {
		if (shapes[code]) return;
		shapes[code] = 'on its way';
		try {
			const shape = readBeast(await beast(code));
			if (signal?.aborted) return;
			shapes[code] = shape;
			for (const c of list) {
				if (c.code !== code) continue;
				c.skin.lo.value.set(...shape.lo);
				c.skin.size.value.set(...shape.size);
				c.bones = skeleton(shape.bones);
				c.gone = 0.01;
			}
		} catch {
			// no connection: try again in a while
			setTimeout(() => delete shapes[code], 5000);
		}
	};
	const shadow = new T.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2),
		dark = SM(
			'out vec2 q; out vec3 w; void main(){ q = position.xz/.42; vec4 h = modelMatrix * vec4(position, 1.); w = h.xyz; gl_Position = projectionMatrix * viewMatrix * h; }',
			'in vec2 q; in vec3 w; void main(){ O = vec4(.05,.12,.14, .42 * smoothstep(1., .15, length(q))); }',
			{ transparent: true, depthWrite: false }
		);
	const list = HOMES.map(([city, x, z], i) => {
		const p = { x, z };
		const [code, kind] = Object.entries(KINDS).filter(([, k]) => k.city === STOPS[city].code)[i % 2],
			look = skin(SM);
		solids.clear(p, at(x, z), 1, kind.r + 0.2);
		const m = new T.Group(),
			parts = [look.fill, look.ink].map((mat) => {
				const q = new T.Mesh(new T.BufferGeometry(), mat);
				q.frustumCulled = false;
				m.add(q);
				return q;
			});
		const spot = new T.Mesh(shadow, dark);
		spot.renderOrder = 3;
		scene.add(m, spot);
		const lv = i < 3 ? 5 : 20 + city * 10 + (i % 5);
		return { kind, code, city, name: kind.name, tall: kind.tall, r: kind.r, skin: look, parts, bones: null, w: 0, mad: 0, sink: 0, lean: new T.Quaternion(), lv, max: 2600 + lv * 40, hp: 2600 + lv * 40, m, spot, home: [p.x, p.z], p: { x: p.x, y: at(p.x, p.z), z: p.z }, yaw: rnd(i) * 6, st: 'idle', t: rnd(i + 9) * 2, mood: 0, ph: rnd(i) * 6, go: 0, vx: 0, vz: 0, h: 0, vh: 0, white: 0, shown: 0, gone: Infinity, size: 1, seed: i, cool: 1 + rnd(i + 3) * 2 };
	}).filter((c) => at(c.p.x, c.p.z) > 0.8 && !solids.at(c.p.x, at(c.p.x, c.p.z) + 0.4, c.p.z, c.r * 0.6));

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
			const X = c.p.x + Math.sin(a + b) * (c.r + 0.7),
				Z = c.p.z + Math.cos(a + b) * (c.r + 0.7);
			if (!solids.at(X, c.p.y + 0.4, Z, c.r * 0.8) && Math.abs(at(X, Z) - c.p.y) < 1.4) {
				a += b;
				break;
			}
		}
		c.face = a;
		// one that hops moves while it is off the ground
		const s = c.go * dt * (c.kind.hops ? 0.35 + 1.3 * Math.max(0, Math.sin(c.ph)) : 0.76);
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
	/** Throws something from the critter to (x, z), where it bursts. */
	const lob = (c, S, x, z, { up = 0.9, r = 0.95, secs = 0.85, high = 2.6, wide = 0.16, a, b, bits, hurts }) => {
		const y = at(x, z) + 0.2,
			from = [c.p.x + Math.sin(c.yaw) * c.r, c.p.y + up, c.p.z + Math.cos(c.yaw) * c.r];
		due.push(strike(S, x, z, r, secs, () => {
			fx.burst(x, y, z, 14, bits, 3.6, 0.17, 0.6, 2, 12);
			fx.orb(x, y, z, r, 0.3, a, b);
			blow(S, x, z, r, hurts);
		}));
		fx.ribbon(wide, a, b, (t) => (t > secs ? null : [from[0] + ((x - from[0]) * t) / secs, from[1] + ((y - from[1]) * t) / secs + Math.sin((t / secs) * Math.PI) * high, from[2] + ((z - from[2]) * t) / secs]), secs + 0.3);
	};
	const acting = (c) => c.gone <= 0 && c.st === 'act';
	/** A jump that ends just short of him. */
	const leap = (c, S) => {
		const d = Math.hypot(S.p.x - c.p.x, S.p.z - c.p.z) || 1,
			k = Math.max(0, Math.min(1 - (c.r + 0.5) / d, 7 / d));
		c.leap = { x: c.p.x, z: c.p.z, X: c.p.x + (S.p.x - c.p.x) * k, Z: c.p.z + (S.p.z - c.p.z) * k };
		return c.leap;
	};
	const charge = (c, S, speed, a, b) => {
		Object.assign(c, { dash: Math.atan2(S.p.x - c.p.x, S.p.z - c.p.z), speed, bit: false });
		fx.ribbon(0.3, a, b, () => (c.st === 'act' ? [c.p.x, c.p.y + 0.35, c.p.z] : null), 1.4);
	};
	const moves = {
		/** three pearls, lobbed at where he stands */
		jelly: (c, S) => {
			for (let i = 0; i < 3; i++)
				due.push({ t: i * 0.22, land: () => {
					if (!acting(c)) return;
					const a = rnd(c.seed + i + S.t) * 6.28;
					lob(c, S, S.p.x + Math.sin(a) * i * 0.7, S.p.z + Math.cos(a) * i * 0.7, { up: 1, a: '#5a3524', b: '#f5d3a8', bits: [[0.23, 0.14, 0.12], [0.85, 0.66, 0.47]], hurts: 90 });
				} });
		},
		/** one great shot from the straw */
		crab: (c, S) => {
			lob(c, S, S.p.x, S.p.z, { up: 1.25, r: 1.6, secs: 0.75, high: 1.5, wide: 0.34, a: '#7a3a1c', b: '#ffe0b0', bits: [[0.3, 0.15, 0.1], [1, 0.85, 0.6]], hurts: 150 });
			fx.burst(c.p.x, c.p.y + 1.3, c.p.z, 10, [[1, 0.94, 0.82], WHITE], 2.6, 0.2, 0.4, 0, 2);
		},
		/** the umbrella snaps open and flings a ring of water round it */
		lizard: (c, S) => {
			const { x, z } = c.p,
				y = at(x, z);
			due.push(strike(S, x, z, 3.6, 0.45, () => {
				fx.ripple(x, z, 4.2, 1, 0.6, '#4aa6ff', '#ffffff');
				fx.burst(x, y + 0.9, z, 34, [[0.4, 0.75, 1], WHITE], 7, 0.2, 0.7, 0, 8);
				blow(S, x, z, 3.6, 120);
			}));
		},
		/** shuts its wings and drills down out of the air */
		bat: (c, S) => {
			const { X: x, Z: z } = leap(c, S);
			due.push(strike(S, x, z, 2, 0.85, () => {
				const y = at(x, z);
				fx.pillar(x, y, z, 1.3, 5, 0.45, '#4aa6ff', '#eaf8ff');
				fx.ripple(x, z, 2.6, 0.8, 0.5, '#4aa6ff', '#ffffff');
				fx.burst(x, y + 0.2, z, 22, [[0.4, 0.75, 1], WHITE], 4, 0.22, 0.6, 0, 9);
				blow(S, x, z, 2, 130);
			}));
		},
		/** both handfuls of popcorn */
		flower: (c, S) => {
			for (const k of [-1, 1])
				due.push({ t: 0.12, land: () => {
					if (!acting(c)) return;
					const { x, z } = c.p,
						d = Math.hypot(S.p.x - x, S.p.z - z) || 1;
					lob(c, S, S.p.x + ((S.p.z - z) / d) * k * 0.9, S.p.z - ((S.p.x - x) / d) * k * 0.9, { up: 1.1, r: 1.3, secs: 0.8, high: 2, wide: 0.2, a: '#ffc93c', b: '#fffbe0', bits: [[1, 0.97, 0.85], [1, 0.85, 0.3]], hurts: 110 });
				} });
		},
		/** curls up and rolls; a wall leaves it dizzy */
		pango: (c, S) => charge(c, S, 10, '#ffc93c', '#fffbe0'),
		/** a charge in a straight line */
		beetle: (c, S) => charge(c, S, 15, '#a86be8', '#f3e2ff'),
		/** takes aim, and a line of light runs out through where he stood */
		ruin: (c, S) => {
			const { x, z } = c.p,
				a = Math.atan2(S.p.x - x, S.p.z - z);
			for (let i = 0; i < 6; i++) {
				const d = c.r + 1.1 + i * 1.6,
					X = x + Math.sin(a) * d,
					Z = z + Math.cos(a) * d;
				if (Math.abs(at(X, Z) - c.p.y) > 2.5) break;
				due.push(strike(S, X, Z, 0.95, 0.65 + i * 0.06, () => {
					if (c.gone > 0) return;
					fx.pillar(X, at(X, Z), Z, 0.6, 2.4, 0.35, '#ff8a2a', '#fff1c4');
					fx.burst(X, at(X, Z) + 0.2, Z, 8, [[1, 0.65, 0.25], WHITE], 3, 0.18, 0.45, 1);
					blow(S, X, Z, 0.95, 130);
				}));
			}
		}
	};

	const step = (dt, S) => {
		for (let i = due.length - 1; i >= 0; i--) if ((due[i].t -= dt) <= 0) due.splice(i, 1)[0].land();
		const calm = S.auto || S.see != null || S.goal != null || S.air > 0 && S.fly > 0;
		let busy = 0;
		for (const c of list) if (c.gone <= 0 && (c.st === 'tell' || c.st === 'act')) busy++;
		S.fight = false;
		for (const c of list) {
			if (c.gone > 0) {
				if (Math.hypot(S.p.x - c.home[0], S.p.z - c.home[1]) < 140) fetchShape(c.code);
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
						const pal = c.mood === 2 && list.find((o) => o !== c && o.gone <= 0 && o.city === c.city && Math.hypot(o.p.x - c.p.x, o.p.z - c.p.z) < 14),
							a = rnd(c.seed + Math.floor(S.t * 3)) * 6.28;
						c.aim = pal ? [pal.p.x + Math.sin(a) * 2, pal.p.z + Math.cos(a) * 2] : [c.home[0] + Math.sin(a) * 5, c.home[1] + Math.cos(a) * 5];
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
					const want = c.kind.likes * (c.cool > 0 ? 1.05 : 0.8),
						// each its own place on the ring round him
						a = face + Math.PI + spin(c.seed * 2.1 + S.t * 0.12 * (c.seed % 2 ? 1 : -1), face + Math.PI) * 0.35;
					pace = 1;
					if (walk(c, S.p.x + Math.sin(a) * want, S.p.z + Math.cos(a) * want, d > want + 3 ? 4.6 : 2.4, dt) < 0.6) pace = 0;
					if (d < want + 2) c.face = face;
					if (c.cool < 0 && d < want + (c.kind.starts ?? 2.5) && busy < 2 && c.h <= 0) {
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
					const f = c.t / c.kind.lasts;
					if (c.leap) {
						const { x, z, X, Z } = c.leap,
							k = Math.min(1, f);
						c.h = Math.sin(k * Math.PI) * 3.2 + 0.01;
						move(c, x + (X - x) * k, z + (Z - z) * k);
						c.vh = 0;
					} else if (c.dash != null) {
						c.face = c.dash;
						const ox = Math.sin(c.dash),
							oz = Math.cos(c.dash);
						if (solids.at(c.p.x + ox * (c.r + 0.2), c.p.y + 0.4, c.p.z + oz * (c.r + 0.2), 0.1)) {
							// into a wall: it sees stars
							fx.burst(c.p.x + ox * c.r, c.p.y + 0.8, c.p.z + oz * c.r, 12, [[1, 0.9, 0.5], WHITE], 3, 0.24, 0.7, 1);
							c.dizzy = 1.6;
							c.t = 99;
						} else move(c, c.p.x + ox * c.speed * dt, c.p.z + oz * c.speed * dt);
						if (!c.bit && d < c.r + 0.55 && Math.abs(S.p.y - c.p.y) < 1.2) {
							c.bit = true;
							S.struck?.(120, c.p.x, c.p.z);
						}
					}
					if (f >= 1) {
						c.leap = c.dash = null;
						c.h = 0;
						c.cool = 2.2 + rnd(c.seed + S.t) * 2.2;
						to(c, 'rest');
					}
					break;
				}
				case 'rest':
					if (c.t > 1.1 + (c.dizzy ?? 0)) {
						c.dizzy = 0;
						to(c, 'hunt');
					}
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
			solids.clear(c.p, at(c.p.x, c.p.z), 0.9, c.r);
			for (const o of list) {
				if (o === c || o.gone > 0) continue;
				const ox = c.p.x - o.p.x,
					oz = c.p.z - o.p.z,
					l = Math.hypot(ox, oz);
				if (l > 0.001 && l < c.r + o.r) {
					c.p.x += (ox / l) * (c.r + o.r - l) * 0.5;
					c.p.z += (oz / l) * (c.r + o.r - l) * 0.5;
				}
			}
			if (pace || (c.kind.hops && Math.sin(c.ph) > 0.05)) c.ph = (c.ph + dt * (c.st === 'hunt' || c.st === 'home' ? 11 : 7.5)) % 6.2832;
			c.hop = c.kind.hops ? Math.max(0, Math.sin(c.ph)) * (c.st === 'idle' ? 0.24 : 0.34) : 0;
			const quiet = c.st === 'idle' || c.st === 'home';
			c.w += ((pace ? 1 : 0) - c.w) * Math.min(1, dt * 7);
			c.mad += ((quiet ? 0 : 1) - c.mad) * Math.min(1, dt * 6);
			c.sink += ((c.st === 'idle' && c.w < 0.15 && c.hop < 0.05 ? 1 : 0) - c.sink) * Math.min(1, dt * (quiet ? 3 : 9));
			c.p.y = at(c.p.x, c.p.z);
			c.yaw += spin(c.face ?? c.yaw, c.yaw) * Math.min(1, dt * 8);
			c.said = Math.max(0, (c.said ?? 0) - dt);
			// Willy and a critter never share a place: whoever comes, it is the critter that gives way
			const r = c.r + 0.36,
				nx = S.p.x - c.p.x,
				nz = S.p.z - c.p.z,
				l = Math.hypot(nx, nz);
			if (l < r && l > 0.001 && S.p.y - c.p.y < c.tall - 0.4 && c.p.y - S.p.y < 0.9) {
				c.p.x -= (nx / l) * (r - l);
				c.p.z -= (nz / l) * (r - l);
				solids.clear(c.p, c.p.y, 0.9, c.r);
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
		c.leap = c.dash = null;
		c.reel = up ? 0.6 : 0.38;
		to(c, 'hurt');
		if (c.hp > 0) return false;
		c.gone = 20 + (c.seed % 8);
		return true;
	};
	const up = new T.Vector3(),
		lean = new T.Quaternion(),
		turn = new T.Quaternion(),
		bend = new T.Euler(0, 0, 0, 'YXZ'),
		UP = new T.Vector3(0, 1, 0);
	/** `eye` is where the camera is. `trod` is told where the grass lies flat: under the nearest that walk. */
	const draw = (t, eye, trod) => {
		const close = list.filter((c) => c.m.visible && !c.kind.hover).sort((a, b) => Math.hypot(a.p.x - eye.x, a.p.z - eye.z) - Math.hypot(b.p.x - eye.x, b.p.z - eye.z));
		trod.forEach((v, i) => (close[i] ? v.set(close[i].p.x, close[i].p.z, close[i].r) : v.set(0, 0, 1e-3)));
		for (const c of list) {
			const off = Math.hypot(c.p.x - eye.x, c.p.z - eye.z);
			c.m.visible = c.spot.visible = c.gone <= 0 && !!c.bones && off < 120;
			if (!c.m.visible) continue;
			const { kind } = c,
				shape = shapes[c.code],
				nap = c.st === 'idle' && c.mood === 3 ? 1 : 0,
				tell = c.st === 'tell' ? Math.min(1, c.t / 0.7) : 0,
				act = c.st === 'act' ? Math.min(1, c.t / kind.lasts) : 0,
				rest = c.st === 'rest' ? 1 : 0,
				hurt = c.st === 'hurt' ? Math.exp(-c.t * 4) : 0,
				b = (t * 0.31 + c.seed * 0.37) % 1;
			for (const q of c.parts) q.geometry = off < (lite ? 11 : 20) ? shape.near : shape.far;
			kind.move(c.bones.by, { t: t + c.seed * 1.7, ph: c.ph, w: c.w, mad: c.mad, tell, act, rest, nap, sink: c.sink, eye: nap || hurt > 0.2 || b < 0.035 ? 0.12 : 1 });
			c.bones.pose(c.skin.B.value);
			let squash = 1 + (Math.sin(t * 2.4 + c.seed) * 0.02 + (c.hop > 0.01 ? c.hop * 0.4 : 0) - 0.24 * tell + (rest ? Math.sin(t * 13) * 0.06 - 0.08 : 0) - nap * 0.1 + 0.2 * Math.sin(c.t * 22) * hurt) * kind.soft;
			if (tell) squash += Math.sin(t * 60) * 0.012;
			const g = kind.scale * c.size,
				hover = kind.hover * (kind.hops ? 1 : 1 - 0.8 * act * act) + (kind.hover ? Math.sin(t * 1.9 + c.seed) * 0.08 : 0);
			// what stands on the ground leans with the slope, as its shadow does; what floats does not
			const wide = c.r * 0.9;
			up.set(at(c.p.x - wide, c.p.z) - at(c.p.x + wide, c.p.z), 2 * wide, at(c.p.x, c.p.z - wide) - at(c.p.x, c.p.z + wide)).normalize();
			lean.setFromUnitVectors(UP, up);
			c.spot.quaternion.copy(lean);
			if (kind.hover || c.h > 0 || up.y < 0.8) lean.identity();
			c.lean.slerp(lean, 0.2);
			// bowling along, it turns about the middle of the ball, not its feet
			const ball = c.code === 'pango' && act ? act * Math.PI * 6 : 0,
				mid = 0.86 * g,
				pitch = (kind.tips ?? 0) - 0.16 * hurt - 0.07 * tell + ball;
			bend.set(pitch, c.yaw + (c.code === 'bat' && act ? act * act * 18.85 : 0), rest * Math.sin(t * 7) * 0.04);
			c.m.quaternion.copy(c.lean).multiply(turn.setFromEuler(bend));
			c.m.position.set(c.p.x, c.p.y + c.hop + c.h + hover - c.sink * (kind.sinks ?? 0), c.p.z);
			// with its feet in, it lies on its belly
			if (c.code === 'pango') c.m.position.y -= 0.32 * g * (act ? Math.max(0, 1 - act * 8) : tell * tell);
			if (ball) {
				c.m.position.y += mid * (1 - Math.cos(ball)) + 0.12;
				c.m.position.x -= Math.sin(ball) * mid * Math.sin(c.yaw);
				c.m.position.z -= Math.sin(ball) * mid * Math.cos(c.yaw);
			} else c.m.position.y += Math.abs(Math.sin(pitch)) * kind.back;
			c.m.scale.set(g / Math.sqrt(squash), g * squash, g / Math.sqrt(squash));
			c.spot.position.set(c.p.x, c.p.y + 0.06, c.p.z);
			c.spot.scale.setScalar((c.r / 0.42) * 0.95 * c.size * (1 - Math.min(0.8, (c.hop + c.h) * 0.3)));
			c.skin.hot.value.set(1, tell ? 0.32 : 1, tell ? 0.2 : 1, Math.max(c.white * 0.85, tell * (0.22 + 0.16 * Math.sin(t * 26))));
		}
	};
	/** Everyone whose body is within r of (x, z), give or take half a metre. */
	const within = (x, z, r) => list.filter((c) => c.gone <= 0 && Math.hypot(c.p.x - x, c.p.z - z) < r + c.r - 0.5);
	return { list, step, draw, within, hurt };
}
