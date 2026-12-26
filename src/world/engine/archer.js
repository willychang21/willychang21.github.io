// The wind archer: he shoots on the run, his arrows stay in the ground as feathers, and he calls them back.
//   attack   four shots: two quick ones, a pair, and three from a turn in the air
//   Q        two swallows that cross on their way out and home, and strike both ways
//   W        a dash that leaves two doubles of light, who shoot by themselves
//   E        every feather comes back to his hand, through whatever stands between, and binds it
//   R        he rises on wings and lets it rain feathers, which stay for E
import * as T from 'three';
import { LOOSE } from './acts.js';
import { rgb } from './fx.js';
import { makeWind } from './wind.js';

const SEA = '#22d3c0',
	BLUE = '#1d97d8',
	CORAL = '#ff866e',
	PALE = '#eafffa',
	GOLD = '#ffe0a0',
	WHITE = [1, 1, 1],
	/** Metres an arrow is meant for, and how fast it goes. */
	FAR = 16,
	FAST = 42,
	/** Seconds a feather stays in the ground, and the doubles stay with him. */
	STAYS = 14,
	DOUBLES = 7,
	/** When things happen in the great skill: he leaves the ground, turns to the target, lets go, and is down again. */
	UP = 1.02,
	AIM = 2.36,
	LET = 3.3,
	DOWN = 4.86;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
	mix = (a, b, t) => a + (b - a) * t,
	ss = (a, b, v) => {
		const t = clamp((v - a) / (b - a));
		return t * t * (3 - 2 * t);
	},
	wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function makeArcher({ cry, SM, scene, at, solids, S, critters, fx, hero, still, lite, hit, area, after, shake, play }) {
	const { R, spark, burst, circle, plume, ribbon, pillar, ripple, orb, flare } = fx,
		wind = makeWind({ SM, scene, lite }),
		{ feather, streak, swirl } = wind,
		tone = rgb(SEA),
		coral = rgb(CORAL),
		pale = [0.86, 1, 0.97];
	const v = new T.Vector3(),
		m4 = new T.Matrix4();
	/** Where something of the bow's is in the world: `grip`, `nock`; or which way `dir` points. */
	const hand = (what = 'grip', bow = hero.bow, root = hero.root) => {
		v.copy(bow[what]);
		if (what === 'dir') v.transformDirection(root.matrixWorld);
		else v.applyMatrix4(root.matrixWorld);
		return [v.x, v.y, v.z];
	};
	const chest = (c) => [c.p.x, c.p.y + c.h + 0.62, c.p.z];
	const down = (x, y, z, n, wide = 0.6, up = 1.2) => {
		for (let i = 0; i < n; i++) spark(x + (R() - 0.5) * wide, y + (R() - 0.5) * wide, z + (R() - 0.5) * wide, (R() - 0.5) * 2.4, up * (0.4 + R()), (R() - 0.5) * 2.4, 0.11 + R() * 0.07, 0.9 + R() * 0.7, i % 3 ? pale : i % 2 ? tone : coral, 3, 1.5);
	};
	/** Nothing solid between two points, as far as an arrow minds. */
	const clear = (a, b) => {
		const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.7);
		for (let i = 1; i < n; i++) {
			const k = i / n,
				x = mix(a[0], b[0], k),
				y = mix(a[1], b[1], k),
				z = mix(a[2], b[2], k);
			if (y < at(x, z) || solids.at(x, y, z, 0.03)) return false;
		}
		return true;
	};
	/** The critter he means: the one he was sent after, or the best placed of those in reach. */
	const target = (reach = FAR) => {
		let best = null,
			least = Infinity;
		for (const c of critters.within(S.p.x, S.p.z, reach)) {
			const off = Math.abs(wrap(Math.atan2(c.p.x - S.p.x, c.p.z - S.p.z) - S.yaw)),
				from = [S.p.x, S.p.y + 1.4, S.p.z],
				far = Math.hypot(c.p.x - S.p.x, c.p.z - S.p.z) + off * 2.4 - (c === S.foe ? 40 : 0) - (c === S.lock ? 60 : 0) - (c === S.mark ? 3 : 0) + (clear(from, chest(c)) ? 0 : 30);
			if (far < least) {
				least = far;
				best = c;
			}
		}
		return least < 28 ? best : null;
	};

	// ——— feathers that stay ———
	const beds = [...Array(lite ? 40 : 56)].map((_, i) => ({ on: 0, t: 0, x: 0, y: 0, z: 0, d: [0, 1, 0], f: [0, 0, 1], l: 1, seed: (i * 0.37) % 1, i, home: -1, p: [0, 0, 0] }));
	/** Plants a feather that came along (dx, dz). */
	const stick = (x, z, dx, dz, l = 0.92) => {
		const y = at(x, z);
		if (y < 0.05) return ripple(x, z, 0.7, 0.15, 0.4, SEA, PALE);
		if (solids.at(x, y + 0.3, z, 0.12)) return;
		const b = beds.reduce((p, q) => (q.home < 0 && (p.home >= 0 || q.on < p.on) ? q : p));
		if (b.home >= 0) return;
		const n = Math.hypot(dx, dz) || 1,
			a = R() * 6.28;
		Object.assign(b, { on: STAYS, t: 0, x, y: y - 0.03, z, l: l * (0.9 + R() * 0.25), home: -1 });
		b.d[0] = (-dx / n) * 0.45 + (R() - 0.5) * 0.35;
		b.d[1] = 1;
		b.d[2] = (-dz / n) * 0.45 + (R() - 0.5) * 0.35;
		b.f[0] = Math.sin(a);
		b.f[1] = 0.1;
		b.f[2] = Math.cos(a);
	};

	// ——— arrows ———
	const arrows = [...Array(26)].map((_, i) => ({ on: false, p: [0, 0, 0], d: [0, 0, 1], a: [0, 0, 0], left: 0, foe: null, much: 0, seed: (i * 0.29) % 1, big: 1, push: 3, fade: 0 }));
	const loose = (from, foe, yaw, much, { big = 1, off = 0, colour = SEA, push = 3, up = 0 } = {}) => {
		const q = arrows.find((n) => !n.on) ?? arrows[0];
		Object.assign(q, { on: true, fade: 0.2, foe: foe && foe.gone <= 0 ? foe : null, much, big, colour, push, up, left: 0.62, off });
		q.p[0] = q.a[0] = from[0];
		q.p[1] = q.a[1] = from[1];
		q.p[2] = q.a[2] = from[2];
		// at nothing in particular: at the ground, a good way off
		const to = q.foe ? chest(q.foe) : [from[0] + Math.sin(yaw + off) * 14, 0, from[2] + Math.cos(yaw + off) * 14];
		if (!q.foe) to[1] = Math.max(at(to[0], to[2]), 0);
		const n = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) || 1;
		for (let i = 0; i < 3; i++) q.d[i] = (to[i] - from[i]) / n;
		if (q.foe && off) {
			// the outer ones leave wide and curve in
			const [x, , z] = q.d;
			q.d[0] = x * Math.cos(off) + z * Math.sin(off);
			q.d[2] = z * Math.cos(off) - x * Math.sin(off);
		}
	};
	const fly = (q, dt) => {
		q.left -= dt;
		if (q.foe && q.foe.gone > 0) q.foe = null;
		if (q.foe) {
			const c = chest(q.foe),
				n = Math.hypot(c[0] - q.p[0], c[1] - q.p[1], c[2] - q.p[2]) || 1,
				k = Math.min(1, dt * (n < 3 ? 40 : 11));
			let l = 0;
			for (let i = 0; i < 3; i++) l += (q.d[i] = mix(q.d[i], (c[i] - q.p[i]) / n, k)) ** 2;
			l = Math.sqrt(l) || 1;
			for (let i = 0; i < 3; i++) q.d[i] /= l;
		}
		for (let s = 0; s < 3 && q.on; s++) {
			for (let i = 0; i < 3; i++) q.p[i] += (q.d[i] * FAST * dt) / 3;
			const [x, y, z] = q.p,
				c = critters.within(x, z, 0.75).find((n) => Math.abs(n.p.y + n.h + 0.6 - y) < 1);
			if (c) {
				q.on = false;
				cry('hit', x, y, z);
				hit(c, q.much, q.colour, q.d[0] * q.push, q.d[2] * q.push, q.up);
				swirl(c.p.x, y, c.p.z, 0.45 * q.big, 0.34, q.colour, PALE, { tall: 0.3, turns: 0.9, spin: 15, grow: 1.3, tilt: [Math.PI / 2, Math.atan2(q.d[0], q.d[2]), 0] });
				down(x, y, z, 4, 0.4, 1.6);
				// it goes through, and into the ground behind
				const k = c.r + 0.35 + R() * 0.8,
					w = (R() - 0.5) * 0.9;
				stick(c.p.x + q.d[0] * k + q.d[2] * w, c.p.z + q.d[2] * k - q.d[0] * w, q.d[0], q.d[2]);
			} else if (y <= at(x, z) + 0.03) {
				q.on = false;
				cry('stick', x, y, z);
				stick(x, z, q.d[0], q.d[2]);
				plume(x, z, 0.65, 0.6, SEA, PALE, { n: 5, spin: 3 });
				burst(x, at(x, z) + 0.1, z, 6, [tone, WHITE], 1.8, 0.14, 0.35, 1);
			} else if (solids.at(x, y, z, 0.02)) {
				q.on = false;
				cry('clack', x, y, z);
				flare(x, y, z, 0.6, 0.2, SEA, '#ffffff', 0.5);
				down(x - q.d[0] * 0.2, y, z - q.d[2] * 0.2, 5, 0.2, 0.8);
			}
		}
		if (q.on && R() > 0.45) spark(...q.p, (R() - 0.5) * 0.8, (R() - 0.5) * 0.8, (R() - 0.5) * 0.8, 0.12, 0.32, R() > 0.5 ? tone : WHITE, 1);
		if (q.left <= 0) q.on = false;
	};
	/** The string has gone: a ring of wind off the bow. */
	const twang = (from, d, big = 1) => {
		const yaw = Math.atan2(d[0], d[2]);
		flare(from[0] + d[0] * 0.2, from[1] + d[1] * 0.2, from[2] + d[2] * 0.2, 0.5 * big, 0.16, SEA, '#ffffff', 0.5);
		swirl(from[0] + d[0] * 0.35, from[1] + d[1] * 0.35, from[2] + d[2] * 0.35, 0.2 * big, 0.3, SEA, PALE, { tall: 0.16, turns: 1, spin: 11, grow: 2, tilt: [Math.PI / 2 - Math.asin(clamp(d[1], -1, 1)), yaw, 0] });
	};

	// ——— the attack ———
	const LASTS = [0.42, 0.42, 0.5, 0.98],
		SHOTS = [[[0, 460]], [[0, 480]], [[-0.07, 330], [0.07, 330]], [[-0.2, 420], [0, 620], [0.2, 420]]];
	let stroke = 0,
		rest = 0,
		again = false,
		token = 0;
	S.load = 0;
	/** Takes aim: `S.aim` is the way he shoots, whichever way he goes. */
	const sight = (foe) => {
		S.mark = foe;
		S.aim = foe ? Math.atan2(foe.p.x - S.p.x, foe.p.z - S.p.z) : S.yaw;
	};
	const attack = () => {
		if (S.lift || S.shot || S.stun > 0 || S.out > 0 || (S.air && S.fly) || S.goal != null) return false;
		if (S.load > 0 || S.busy > 0.05) {
			again = S.load < 0.32;
			return true;
		}
		const n = rest > 0 ? stroke : 0,
			name = `shoot${n + 1}`,
			mine = ++token;
		sight(target());
		again = false;
		play(name, LOOSE[name] + 1.3);
		cry('draw', S.p.x, S.p.y + 1.3, S.p.z, 0.7);
		S.load = LASTS[n];
		stroke = (n + 1) % 4;
		rest = LASTS[n] + 0.6;
		const go = () => {
			// something else took his hands: the arrow is gone
			if (mine !== token || S.act !== name) return;
			const from = hand(),
				d = hand('dir');
			twang(from, d, n === 3 ? 1.6 : 1);
			cry(n === 3 ? 'loose-great' : n === 2 ? 'loose-pair' : 'loose', ...from);
			SHOTS[n].forEach(([off, much], i) => loose(from, S.mark, S.aim, much, { off, big: n === 3 ? 1.3 : 1, colour: n > 1 && i !== 1 ? BLUE : SEA, push: n === 3 ? 5.5 : 2.6, up: n === 3 ? 2.4 : 0 }));
			if (n === 3) shake(0.07);
		};
		after(LOOSE[name], go);
		if (n === 3) {
			after(0.07, () => {
				cry('leap', S.p.x, S.p.y + 1, S.p.z);
				swirl(S.p.x, S.p.y + 0.15, S.p.z, 0.75, 0.55, SEA, PALE, { tall: 0.5, turns: 1.5, rise: 1.2, spin: 13, open: 0.7, at: (m) => m.position.set(S.p.x, S.p.y + 0.15, S.p.z) });
				down(S.p.x, S.p.y + 0.6, S.p.z, 7, 1.1, 1.4);
			});
		}
		return true;
	};
	/** Whatever he was drawing for is off. */
	const drop = () => {
		token++;
		again = false;
		S.load = 0;
	};

	// ——— Q: two swallows, out and back ———
	const pair = wind.birds.map((b, i) => ({ ...b, e: i ? 1 : -1, t: 9, y: 0, yaw: 0, pitch: 0, roll: 0, a: 0, from: [0, 0, 0], p: [0, 0, 0], struck: new Set(), back: false })),
		TRIP = 1.95;
	/** Where the bird is, `u` of the way round: out on one side, across, and home on the other. */
	const way = (b, u, out) => {
		const s = Math.sin(b.a),
			c = Math.cos(b.a),
			far = 11.5 * Math.sin(Math.PI * u),
			wide = b.e * 3 * Math.sin(2 * Math.PI * u);
		out[0] = mix(b.from[0], S.p.x, u) + s * far + c * wide;
		out[2] = mix(b.from[2], S.p.z, u) + c * far - s * wide;
		const line = mix(b.from[1], S.p.y + 2.1, u) - 0.35 * Math.sin(Math.PI * u);
		let y = Math.max(line, Math.max(at(out[0], out[2]), 0) + 0.95);
		// over whoever is there, close enough to brush them with a wing
		for (const c of critters.within(out[0], out[2], 2.6)) {
			const k = 1 - ss(0.5, 2.6, Math.hypot(c.p.x - out[0], c.p.z - out[2]) - c.r + 0.3);
			y = Math.max(y, mix(y, c.p.y + c.h + c.tall + 0.5, k));
		}
		// over whatever stands in its way
		for (let i = 0; i < 24 && solids.at(out[0], y, out[2], 0.7); i++) y += 0.5;
		out[1] = y;
		return out;
	};
	const twin = () => {
		const mine = ++token;
		sight(target(15));
		play('twin', LOOSE.twin + 0.9);
		cry('swallows-call', S.p.x, S.p.y + 1, S.p.z);
		S.load = LOOSE.twin + 0.3;
		plume(S.p.x, S.p.z, 1.7, 1.2, SEA, PALE, { n: 9, spin: 3 });
		swirl(S.p.x, S.p.y + 0.1, S.p.z, 1.15, 0.8, SEA, PALE, { tall: 0.45, turns: 1.2, rise: 1.5, spin: 9, open: 0.35, at: (m) => m.position.set(S.p.x, S.p.y + 0.1, S.p.z) });
		after(LOOSE.twin, () => {
			if (mine !== token) return;
			const from = hand(),
				d = hand('dir');
			twang(from, d, 2.2);
			cry('swallows', ...from);
			down(...from, 12, 0.5, 1.8);
			shake(0.08);
			for (const b of pair) {
				Object.assign(b, { t: 0, a: S.aim, back: false, y: from[1], yaw: S.aim, roll: 0 });
				b.from.splice(0, 3, ...from);
				b.p.splice(0, 3, ...from);
				b.struck.clear();
				// a line of wind off each wing, and a thread that winds between them
				for (const e of [1, -1]) ribbon(0.055, b.e > 0 ? SEA : BLUE, '#ffffff', () => (b.t < TRIP ? [b.p[0] + Math.cos(b.yaw) * e * 0.85 * Math.cos(b.roll), b.p[1] + 0.12 - Math.sin(b.roll) * e * -0.85, b.p[2] - Math.sin(b.yaw) * e * 0.85 * Math.cos(b.roll)] : null), 4, 0.42);
				ribbon(0.05, b.e > 0 ? CORAL : GOLD, '#ffffff', (t) => (b.t < TRIP ? [b.p[0] + Math.sin(t * 14) * 0.24, b.p[1] + 0.05 + Math.cos(t * 14) * 0.24, b.p[2]] : null), 4, 0.5);
			}
		});
	};
	const next = [0, 0, 0];
	const wing = (b, dt) => {
		b.m.visible = b.t < TRIP;
		if (!b.m.visible) return;
		b.t += dt;
		// quick away, a breath at the far end, quick home
		const k = clamp(b.t / TRIP),
			u = clamp(k + 0.045 * Math.sin(4 * Math.PI * k));
		way(b, u, b.p);
		b.y = mix(b.y, b.p[1], Math.min(1, dt * 9));
		b.p[1] = b.y;
		way(b, clamp(u + 0.012), next);
		const dx = next[0] - b.p[0],
			dz = next[2] - b.p[2],
			l = Math.hypot(dx, dz) || 1;
		if (u < 0.985) {
			const yaw = Math.atan2(dx, dz),
				bend = wrap(yaw - b.yaw) / Math.max(dt, 0.004);
			b.yaw = yaw;
			b.pitch = mix(b.pitch, clamp(-(next[1] - b.p[1]) / l, -0.7, 0.7), Math.min(1, dt * 6));
			// it leans into the turn
			b.roll = mix(b.roll, clamp(bend * -0.3, -1.15, 1.15), Math.min(1, dt * 7));
		}
		// three beats, then a glide
		const beat = Math.sin(b.t * 25 + b.e),
			glide = ss(0.2, 0.7, Math.sin(b.t * 5.2 + b.e * 0.4) * 0.5 + 0.5);
		b.flap.value = mix(beat * 0.75 + 0.15, 0.2 + beat * 0.06, glide);
		b.al.value = Math.min(1, b.t * 9, (TRIP - b.t) * 6);
		b.m.position.set(...b.p);
		b.m.rotation.set(b.pitch, b.yaw, b.roll);
		b.m.scale.setScalar(1.5 * Math.min(1, 0.3 + b.t * 5));
		if (R() > 0.5) spark(b.p[0], b.p[1], b.p[2], (R() - 0.5) * 1.2, (R() - 0.5) * 1.2, (R() - 0.5) * 1.2, 0.15, 0.5, R() > 0.4 ? tone : WHITE, 1);
		if (R() > 0.86) down(...b.p, 1, 0.3, 0.3);
		// it turns for home, and may strike again
		if (!b.back && u > 0.5) {
			b.back = true;
			b.struck.clear();
			if (b.e > 0) cry('swallows-turn', ...b.p);
			swirl(...b.p, 0.6, 0.45, SEA, PALE, { tall: 0.3, turns: 1.1, spin: 12, grow: 1, tilt: [0.4, b.yaw, 0] });
		}
		for (const c of critters.within(b.p[0], b.p[2], 0.9))
			if (!b.struck.has(c) && Math.abs(c.p.y + 0.7 - b.p[1]) < 3) {
				b.struck.add(c);
				cry('cut', ...b.p);
				hit(c, b.back ? 620 : 540, b.e > 0 ? SEA : BLUE, (dx / l) * (b.back ? 3.5 : 4), (dz / l) * (b.back ? 3.5 : 4), 1.5);
				swirl(c.p.x, c.p.y + 0.6, c.p.z, 0.5, 0.4, SEA, PALE, { tall: 0.45, turns: 1, spin: 14, grow: 1 });
				stick(c.p.x + (R() - 0.5) * 1.6, c.p.z + (R() - 0.5) * 1.6, dx, dz);
			}
		if (b.t >= TRIP) {
			b.m.visible = false;
			flare(...b.p, 1.1, 0.35, SEA, '#ffffff', 0.9);
			down(...b.p, 9, 0.5, 1.6);
			if (b.e > 0) plume(S.p.x, S.p.z, 1.5, 0.7, SEA, PALE, { n: 7, spin: 4 });
		}
	};

	// ——— W: two doubles of light ———
	const doubles = [0, 1].map((i) => ({ i, ...hero.shade(), left: 0, x: 0, y: 0, z: 0, aim: 0, body: 0, act: 'shoot1', actT: 9, wait: 0, n: 0, foe: null, gone: true })),
		how = { t: 0, ph: 0, run: 0, move: 0, air: 0, vy: 0, fly: 0, pain: 0, worn: 0, look: 0, wave: 0, cast: 1, act: '', actT: 0, armed: 1, twist: 0 };
	for (const d of doubles) scene.add(d.m);
	const gale = () => {
		drop();
		const foe = target(15),
			k = S.k,
			ix = (k.r || 0) - (k.l || 0),
			iz = (k.u || 0) - (k.d || 0),
			{ x, y, z } = S.p;
		sight(foe);
		// where he is pushed; or else to the side, keeping his distance
		if (ix || iz) S.yaw = S.cy + Math.atan2(-ix, -iz);
		else if (foe) S.yaw = S.aim + (R() > 0.5 ? 1.75 : -1.75);
		const dx = Math.sin(S.yaw),
			dz = Math.cos(S.yaw),
			aim = foe ? S.aim : S.yaw;
		S.dash = 0.24;
		S.tired = 0.5;
		S.sp = 17;
		play('dash', 0.36);
		cry('doubles', S.p.x, S.p.y + 1, S.p.z);
		S.load = 0.34;
		plume(x, z, 1.5, 0.9, SEA, PALE, { n: 7, spin: 5 });
		down(x, y + 0.9, z, 14, 1, 1.6);
		for (let i = 0; i < 3; i++)
			ribbon([0.26, 0.12, 0.05][i], [SEA, BLUE, CORAL][i], '#ffffff', (t) => (t > 0.42 ? null : [S.p.x + Math.cos(S.yaw) * Math.sin(t * 17 + i * 2.1) * 0.3, S.p.y + 0.45 + i * 0.45 + Math.cos(t * 15 + i) * 0.12, S.p.z - Math.sin(S.yaw) * Math.sin(t * 17 + i * 2.1) * 0.3]), 1.1, 0.5);
		for (let i = 0; i < 3; i++) after(0.05 + i * 0.07, () => swirl(S.p.x, S.p.y + 0.95, S.p.z, 0.55, 0.42, SEA, PALE, { tall: 0.35, turns: 1.2, spin: 15, grow: 0.9, tilt: [Math.PI / 2, S.yaw, 0] }));
		doubles.forEach((d, i) => {
			const p = { x: x - dx * 2.5 * i, z: z - dz * 2.5 * i };
			solids.clear(p, y, 1.8, 0.45);
			if (Math.abs(at(p.x, p.z) - y) > 1.6 || at(p.x, p.z) < 0.1) Object.assign(p, { x: x + dz * 0.7 * i, z: z - dx * 0.7 * i });
			Object.assign(d, { left: DOUBLES, gone: false, x: p.x, y: at(p.x, p.z), z: p.z, aim, body: aim - 1.22, act: 'shoot1', actT: LOOSE.shoot1 + 0.6, wait: 0.42 + i * 0.22, n: i, foe });
			after(0.08 + i * 0.1, () => {
				plume(d.x, d.z, 1.05, DOUBLES - 0.3, SEA, PALE, { n: 7, spin: i ? -0.8 : 0.8 });
				swirl(d.x, d.y + 0.1, d.z, 0.7, 0.7, SEA, PALE, { tall: 0.5, turns: 1.6, rise: 1.7, spin: 10, open: 0.6 });
			});
		});
		after(0.36, () => attack());
	};
	const double = (d, dt) => {
		if (d.left <= 0) return;
		d.left -= dt;
		d.wait -= dt;
		const was = d.actT;
		d.actT += dt;
		if (d.wait <= 0 && d.left > 0.6) {
			const near = critters.within(d.x, d.z, 15).filter((c) => clear([d.x, d.y + 1.4, d.z], chest(c)));
			d.foe = near.includes(S.mark) ? S.mark : (near[0] ?? null);
			d.wait = d.foe ? 0.78 : 0.3;
			if (d.foe) {
				d.act = d.n++ % 2 ? 'shoot2' : 'shoot1';
				d.actT = 0;
			}
		}
		if (d.foe && d.foe.gone <= 0) d.aim = Math.atan2(d.foe.p.x - d.x, d.foe.p.z - d.z);
		d.body += wrap(d.aim - 1.22 - d.body) * Math.min(1, dt * 10);
		const at0 = LOOSE[d.act];
		if (was < at0 && d.actT >= at0 && d.foe && d.left > 0.3) {
			const from = hand('grip', d.bow, d.m);
			twang(from, hand('dir', d.bow, d.m), 0.8);
			cry('loose-light', ...from);
			loose(from, d.foe, d.aim, 270, { big: 0.8, colour: BLUE, push: 1.6 });
		}
		if (R() > 0.75) spark(d.x + (R() - 0.5) * 0.6, d.y + R() * 1.7, d.z + (R() - 0.5) * 0.6, 0, 0.7, 0, 0.12, 0.6, R() > 0.5 ? tone : WHITE, 1);
		if (d.left <= 0.4 && !d.gone) {
			d.gone = true;
			cry('fade', d.x, d.y + 1, d.z);
			down(d.x, d.y + 1, d.z, 16, 1.1, 1.5);
			swirl(d.x, d.y + 0.2, d.z, 0.5, 0.5, SEA, PALE, { tall: 0.5, turns: 1.4, rise: 1.6, spin: 12, open: 1.3 });
		}
	};

	// ——— E: they all come home ———
	const GRIP = 0.44;
	let pulled = -1;
	const bound = new Set();
	S.wards = 0;
	S.warded = 0;
	const call = () => {
		drop();
		const foes = critters.within(S.p.x, S.p.z, 15);
		if (foes.length) S.yaw = Math.atan2(foes.reduce((n, c) => n + c.p.x, 0) / foes.length - S.p.x, foes.reduce((n, c) => n + c.p.z, 0) / foes.length - S.p.z);
		play('recall', 2, 0.95);
		cry('recall', S.p.x, S.p.y + 1, S.p.z);
		bound.clear();
		pulled = 0;
		let n = beds.filter((b) => b.on > 0.5 && b.home < 0 && Math.hypot(b.x - S.p.x, b.z - S.p.z) < 32).length;
		// too few of them: the wind lays more behind whoever is there
		for (let i = 0; n < 8 && i < 16; i++) {
			const c = foes[i % Math.max(1, foes.length)],
				a = c ? Math.atan2(c.p.x - S.p.x, c.p.z - S.p.z) + (R() - 0.5) * 1.1 : S.yaw + (i - 4) * 0.32,
				q = c ? c.r + 0.7 + R() * 1.1 : 6 + R() * 2,
				x = (c ? c.p.x : S.p.x) + Math.sin(a) * q,
				z = (c ? c.p.z : S.p.z) + Math.cos(a) * q;
			if (at(x, z) < 0.1 || Math.abs(at(x, z) - S.p.y) > 5) continue;
			stick(x, z, Math.sin(a), Math.cos(a));
			n++;
		}
		let i = 0;
		for (const b of beds)
			if (b.on > 0.3 && b.home < 0 && Math.hypot(b.x - S.p.x, b.z - S.p.z) < 32) {
				b.home = 0;
				b.late = GRIP + Math.min(0.42, i++ * 0.02);
				if (i < 9) plume(b.x, b.z, 0.6, 0.7, SEA, PALE, { n: 5, spin: 5 });
			}
		plume(S.p.x, S.p.z, 2.4, 1.6, SEA, PALE, { n: 11, spin: -4 });
		after(GRIP, () => {
			const q = hand('nock');
			flare(...q, 0.9, 0.3, CORAL, '#ffffff', 0.8);
			shake(0.06);
		});
		// they are here: a wheel of wind about him
		after(1.1, () => {
			S.warded = 9;
			cry('ward', S.p.x, S.p.y + 1, S.p.z);
			ripple(S.p.x, S.p.z, 3.4, 0.7, 0.6, SEA, PALE);
			for (let k = 0; k < 2; k++) swirl(S.p.x, S.p.y + 0.2 + k * 0.4, S.p.z, 1.05, 0.9, k ? CORAL : SEA, PALE, { tall: 0.4, turns: 1.5, rise: 1.3, spin: k ? -9 : 10, open: 1.2, from: k * 2 });
			flare(S.p.x, S.p.y + 2.25, S.p.z, 0.8, 0.35, SEA, '#ffffff', 0.7);
			down(S.p.x, S.p.y + 2, S.p.z, 16, 1, 2);
		});
	};
	const palm = [0, 0, 0];
	const fetch = (b, dt) => {
		b.home += dt;
		if (b.home < b.late) {
			// out of the ground, and round until its quill points at him
			const k = ss(0.06, b.late, b.home);
			b.p[0] = b.x;
			b.p[1] = b.y + k * (0.9 + b.seed * 0.7);
			b.p[2] = b.z;
			return;
		}
		const k = (b.home - b.late) / 0.46,
			e = clamp(k) ** 1.7,
			side = (b.seed - 0.5) * 3.4 * Math.sin(Math.PI * e),
			x0 = b.x,
			y0 = b.y + 0.9 + b.seed * 0.7,
			dx = palm[0] - x0,
			dz = palm[2] - b.z,
			l = Math.hypot(dx, dz) || 1;
		b.p[0] = x0 + dx * e + (dz / l) * side;
		b.p[1] = Math.max(mix(y0, palm[1], e) + Math.sin(Math.PI * e) * 0.25, at(b.p[0], b.p[2]) + 0.4);
		b.p[2] = b.z + dz * e - (dx / l) * side;
		for (const c of critters.within(b.p[0], b.p[2], 0.95))
			if (!bound.has(c) && Math.abs(c.p.y + 0.7 - b.p[1]) < 2) {
				bound.add(c);
				cry('cut', ...b.p);
				hit(c, 980, SEA, (dx / l) * 4.5, (dz / l) * 4.5, 1.2);
				bind(c, 2.4);
			}
		if (k >= 1) {
			b.on = 0;
			b.home = -1;
			S.wards = Math.min(8, S.wards + 1);
			if (R() > 0.5) spark(...palm, (R() - 0.5) * 3, R() * 2, (R() - 0.5) * 3, 0.2, 0.4, R() > 0.5 ? tone : WHITE, 1);
		}
	};
	/** Rings of wind and a red thread close round it, and it stays where it is. */
	const bind = (c, secs) => {
		if (c.gone > 0) return;
		c.held = secs;
		for (let i = 0; i < 2; i++)
			swirl(c.p.x, c.p.y + 0.35 + i * 0.5, c.p.z, c.r + 0.35 - i * 0.08, secs, i ? CORAL : SEA, PALE, {
				tall: 0.2,
				turns: 0.92,
				spin: i ? -5 : 6,
				tilt: [i ? 0.22 : -0.18, 0, i ? -0.2 : 0.16],
				at: (m, t) => (c.gone > 0 && c.dying <= 0 ? m.position.set(0, -60, 0) : m.position.set(c.p.x, c.p.y + c.h + 0.35 + i * 0.5 + Math.sin(t * 4 + i) * 0.05, c.p.z))
			});
		plume(c.p.x, c.p.z, c.r + 0.8, secs, SEA, PALE, { n: 7, spin: 2, at: null });
	};

	// ——— R: wings, and a sky full of feathers ———
	const rain = [...Array(lite ? 30 : 46)].map((_, i) => ({ x: 0, z: 0, y: 0, wait: 0, t: -1, seed: (i * 0.41) % 1 })),
		done = new Set();
	let sky = null;
	const once = (when, f) => {
		if (sky.t >= when && !done.has(when)) {
			done.add(when);
			f();
		}
	};
	const ascend = () => {
		drop();
		const foes = critters.within(S.p.x, S.p.z, 17),
			{ x, y, z } = S.p;
		let X = x + Math.sin(S.yaw) * 9,
			Z = z + Math.cos(S.yaw) * 9;
		// where the one he has his eyes on stands, or in the middle of them all
		if (S.lock && foes.includes(S.lock)) {
			X = S.lock.p.x;
			Z = S.lock.p.z;
		} else if (foes.length) {
			X = foes.reduce((n, c) => n + c.p.x, 0) / foes.length;
			Z = foes.reduce((n, c) => n + c.p.z, 0) / foes.length;
		}
		if (Math.hypot(X - x, Z - z) > 1.5) S.yaw = Math.atan2(X - x, Z - z);
		// how far up there is room for him
		let room = 0;
		while (!still && room < 1 && !solids.at(x, y + 2 + room * 5.6, z, 0.7)) room += 0.08;
		S.loft = Math.min(1, room);
		done.clear();
		const from = still ? AIM : 0;
		sky = { t: from, X, Z, Y: Math.max(at(X, Z), 0), f: Math.sin(S.yaw), g: Math.cos(S.yaw), far: Math.hypot(X - x, Z - z) };
		// without motion he begins with the aim, and the gathering of the wind is left out
		if (still) done.add(0.05);
		play('sky', 5.2 - from, DOWN + 0.2 - from);
		if (!still) cry('sky-gather', x, y + 1, z);
		S.actT = from;
		S.load = DOWN - from;
		S.safe = 6;
		S.goal = S.to = null;
		S.freeze = LET - from + 0.05;
		rain.forEach((q) => (q.t = -1));
	};
	/** The camera, no nearer to a wall than it may be. */
	const look = (eye, to, fov) => {
		const n = 16;
		let k = 1;
		for (let i = 3; i <= n; i++) {
			const q = i / n,
				x = mix(to[0], eye[0], q),
				y = mix(to[1], eye[1], q),
				z = mix(to[2], eye[2], q);
			if (solids.at(x, y, z, 0.25, true)) {
				k = Math.max(0.2, (i - 1.5) / n);
				break;
			}
		}
		const e = [mix(to[0], eye[0], k), mix(to[1], eye[1], k), mix(to[2], eye[2], k)],
			j = (S.shake ?? 0) * 0.35;
		e[1] = Math.max(e[1], at(e[0], e[2]) + 0.35, 0.4);
		for (let i = 0; i < 3; i++) e[i] += (R() - 0.5) * j;
		S.shot = { eye: e, look: to, fov };
	};
	const soar = (dt) => {
		if (!sky) return;
		const s = sky,
			{ x, y, z } = S.p,
			{ X, Y, Z, f, g } = s,
			// to his left
			lx = g,
			lz = -f,
			spot = (fwd, left, up) => [x + f * fwd + lx * left, y + up, z + g * fwd + lz * left];
		s.t += dt;
		const t = s.t,
			high = S.high ?? 0,
			tall = matchMedia?.('(orientation: portrait)').matches ? 1.45 : 1;
		if (!still) {
			if (t < UP) {
				// his face, from below, as the wind comes to him
				S.lit = 3.2;
				const k = ss(0, UP, t),
					h = hero.where('head');
				look(spot(mix(1.75, 1.2, k) * tall, mix(0.95, 0.42, k) * tall, mix(0.95, 1.05, k)), [h[0] - lx * 0.1, h[1] + 0.05, h[2] - lz * 0.1], mix(42, 36, k));
			} else if (t < AIM) {
				// from in front and below: he opens his wings
				const k = ss(UP, AIM, t);
				S.lit = 7;
				look(spot(mix(4.6, 4.9, k) * tall, mix(2.2, 0.7, k) * tall, mix(0.6, 0.5, k) + high * 0.75), [x, y + high + mix(0.9, 1.35, k), z], mix(54, 48, k));
			} else if (t < LET + 1.06) {
				// over his shoulder, along the arrow; then back, to take in the sky
				S.lit = 6.5;
				const k = ss(AIM, LET - 0.1, t),
					b = ss(LET + 0.04, LET + 0.6, t),
					// from the side he opens to, so that his wings stand behind him
					eye = spot(mix(mix(-1.9, -2.5, k), -7.5, b) * tall, -mix(mix(4, 3, k), 3.4, b) * tall, high + mix(mix(1.9, 2, k), 1.6, b)),
					w = mix(0.12, 0.42, b);
				look(eye, [mix(x, X, w), mix(y + high + 1.1, Y + 0.6, mix(w, 0.5, b)), mix(z, Z, w)], mix(mix(56, 50, k), 58, b));
			} else S.shot = null;
		}
		S.dim = t < UP ? ss(0.05, 0.4, t) * 0.96 : t < AIM ? mix(0.96, 0.72, ss(UP, UP + 0.6, t)) : 0.5 * (1 - ss(LET + 0.1, LET + 1, t));
		once(0.05, () => {
			plume(x, z, 2.7, 1.6, SEA, PALE, { n: 11, spin: 5 });
			for (let i = 0; i < 3; i++) after(i * 0.2, () => swirl(x, y + 0.05 + i * 0.12, z, 0.95 - i * 0.12, 0.95, i === 1 ? BLUE : SEA, PALE, { tall: 0.25, turns: 1.3, rise: 0.5, spin: 7 + i * 2, open: 0.7, from: i * 2 }));
		});
		if (t < UP) for (let i = 0; i < 2; i++) {
			// it draws small feathers in
			const a = R() * 6.28,
				r = 1.6 + R() * 1.6;
			spark(x + Math.sin(a) * r, y + 0.1 + R() * 1.4, z + Math.cos(a) * r, -Math.sin(a) * r + Math.cos(a) * 2, 0.8 + R(), -Math.cos(a) * r - Math.sin(a) * 2, i ? 0.14 : 0.08, 0.9, i ? pale : tone, i ? 3 : 1);
		}
		once(UP, () => {
			S.flash = 0.4;
			cry('sky-rise', x, y + 1, z);
			shake(0.32);
			pillar(x, y, z, 1.5, 11, 0.9, SEA, PALE);
			ripple(x, z, 6.5, 1.9, 0.9, SEA, PALE);
			plume(x, z, 4.4, 2.2, SEA, PALE, { n: 13, spin: 2.4 });
			burst(x, y + 0.2, z, 26, [tone, WHITE], 6, 0.24, 0.8, 1);
			down(x, y + 0.6, z, 26, 1.6, 4);
			for (let i = 0; i < 3; i++) ribbon([0.2, 0.2, 0.06][i], [SEA, BLUE, CORAL][i], '#ffffff', (q) => (q > 0.85 ? null : [x + Math.sin(i * 2.09 + q * 13) * (1.3 - q * 0.5), y + 0.1 + q * 7, z + Math.cos(i * 2.09 + q * 13) * (1.3 - q * 0.5)]), 1.7, 0.7);
		});
		once(1.5, () => {
			// they are open
			cry('sky-wings', x, y + 3, z);
			S.flash = 0.22;
			flare(x - f * 0.6, y + high + 1.4, z - g * 0.6, 2.6, 0.5, SEA, '#ffffff', 0.7);
			circle(x - f * 0.9, z - g * 0.9, 2.5, 1.5, SEA, PALE, { n: -11, y: y + 6.4 * S.loft + 0.3, tilt: [Math.PI / 2, S.yaw, 0, 'YXZ'], spin: 1.6 });
			down(x, y + high + 1.4, z, 34, 3.4, 1.6);
			swirl(x, y + high + 0.4, z, 1.6, 0.9, SEA, PALE, { tall: 0.5, turns: 1.4, spin: 8, grow: 1.4, tilt: [0.2, 0, 0.1] });
		});
		if (t > 1.5 && t < 4 && R() > 0.4) down(x + (R() - 0.5) * 4, y + high + 1.8, z + (R() - 0.5) * 2, 1, 1, 0.2);
		once(AIM + 0.1, () => {
			cry('sky-draw', x, y + 3, z);
			plume(X, Z, 6.6, 2.6, SEA, PALE, { n: 15, spin: 1.2 });
			// one behind the other along the arrow
			const from = [x, y + high + 1.4, z],
				dx = X - from[0],
				dy = Y - from[1],
				dz = Z - from[2],
				n = Math.hypot(dx, dy, dz),
				yaw = Math.atan2(dx, dz),
				lean = Math.PI / 2 - Math.asin(dy / n);
			[1.5, 2.5, 3.7].forEach((q, i) => after(0.18 + i * 0.12, () => circle(from[0] + (dx / n) * q, from[2] + (dz / n) * q, 0.55 + i * 0.28, 0.85 - i * 0.1, i === 1 ? CORAL : SEA, PALE, { n: -(7 + i * 2), y: from[1] + (dy / n) * q, tilt: [lean, yaw, 0, 'YXZ'], spin: i % 2 ? -4 : 4 })));
		});
		once(LET, () => {
			const from = hand();
			S.flash = 0.35;
			S.freeze = 0;
			shake(0.4);
			twang(from, hand('dir'), 2.6);
			cry('sky-loose', ...from);
			after(0.35, () => cry('sky-rain', X, Y + 1, Z));
			flare(...from, 1.5, 0.3, SEA, '#ffffff', 1.2);
			s.from = from;
			const foes = critters.within(X, Z, 7.5);
			rain.forEach((q, i) => {
				const c = i % 3 === 0 && foes[(i / 3) % foes.length | 0],
					a = i * 2.4,
					r = 6.4 * Math.sqrt((i + 0.5) / rain.length);
				q.x = c ? c.p.x + (R() - 0.5) * 1.3 : X + Math.sin(a) * r + (R() - 0.5);
				q.z = c ? c.p.z + (R() - 0.5) * 1.3 : Z + Math.cos(a) * r + (R() - 0.5);
				q.y = Math.max(at(q.x, q.z), 0);
				q.wait = 0.16 + (i / rain.length) * 0.78 + R() * 0.05;
				q.t = 0;
			});
		});
		if (t > LET) {
			for (const [i, q] of rain.entries()) {
				if (q.t < 0) continue;
				q.t += dt;
				if (q.t < q.wait + 0.42) continue;
				q.t = -1;
				stick(q.x, q.z, f * 0.8, g * 0.8, 1.1);
				burst(q.x, q.y + 0.15, q.z, 5, [tone, WHITE], 3, 0.2, 0.4, 1);
				if (i % 4 === 0) ripple(q.x, q.z, 1.5, 0.45, 0.4, SEA, PALE);
				if (i % 5 === 0) flare(q.x, q.y + 0.4, q.z, 1.1, 0.22, i % 2 ? CORAL : SEA, '#ffffff', 0.8);
				shake(0.12);
			}
			for (const [k, much] of [[0.4, 760], [0.6, 760], [0.8, 760], [1, 760]]) once(LET + k, () => area(X, Z, 7.2, much, k === 0.6 ? BLUE : SEA, 0.6, 1.6));
			once(LET + 1.26, () => {
				S.flash = 0.25;
				cry('sky-end', X, Y + 1, Z);
				shake(0.5);
				pillar(X, Y, Z, 4.4, 15, 1, SEA, PALE);
				ripple(X, Z, 8.5, 1.3, 0.8, SEA, PALE);
				orb(X, Y + 0.8, Z, 5.5, 0.6, SEA, PALE);
				for (let i = 0; i < 3; i++) swirl(X, Y + 0.3 + i * 0.7, Z, 2.4 + i * 0.7, 1.1, i === 1 ? BLUE : SEA, PALE, { tall: 0.9, turns: 1.4, rise: 1.4, spin: 6 + i * 2, grow: 0.7, from: i * 2 });
				down(X, Y + 1, Z, 50, 6, 4.5);
				area(X, Z, 7.5, 2600, SEA, 7, 7);
			});
		}
		once(DOWN - 0.02, () => {
			ripple(x, z, 3, 0.7, 0.6, SEA, PALE);
			down(x, y + 0.8, z, 18, 2.4, 1.6);
			// everything he let fall is his to call
			S.ready[2] = 0;
		});
		if (t > DOWN + 0.3) {
			sky = null;
			S.shot = null;
			S.dim = 0;
		}
	};

	/** Something hits him while feathers circle: two of them take it, and fly at whoever it was. */
	const ward = (ax, az) => {
		if (!(S.wards > 0)) return false;
		S.wards = Math.max(0, S.wards - 2);
		const from = [S.p.x - ax * 1.1, S.p.y + 1.1, S.p.z - az * 1.1],
			c = critters.within(S.p.x - ax * 2, S.p.z - az * 2, 4)[0];
		cry('block', ...from);
		flare(...from, 1.1, 0.28, SEA, '#ffffff', 0.8);
		swirl(...from, 0.5, 0.4, SEA, PALE, { tall: 0.35, turns: 1, spin: 14, grow: 1, tilt: [Math.PI / 2, Math.atan2(ax, az), 0] });
		down(...from, 6, 0.4, 1.4);
		if (c) after(0.1, () => loose(from, c, Math.atan2(-ax, -az), 360));
		return true;
	};

	const step = (dt, moving) => {
		const was = S.load;
		S.load = Math.max(0, S.load - dt);
		rest = Math.max(0, rest - dt);
		if (was > 0 && !S.load && again) attack();
		// he keeps his eyes on it, wherever he runs; and lets the bow go once he only runs
		if (/^(shoot|twin)/.test(S.act ?? '') && S.cast > 0) {
			if (S.mark && S.mark.gone <= 0) S.aim = Math.atan2(S.mark.p.x - S.p.x, S.mark.p.z - S.p.z);
			if (!moving) S.yaw += wrap(S.aim - S.yaw) * Math.min(1, dt * 12);
			else if (!S.load) S.cast = Math.min(S.cast, 0.3);
			else if (!S.mark) S.aim = S.yaw;
		}
		for (const q of arrows)
			if (q.on) fly(q, dt);
			else if (q.fade > 0) q.fade -= dt;
		const h = hero.where('rightHand');
		palm[0] = h[0];
		palm[1] = h[1];
		palm[2] = h[2];
		if (pulled >= 0 && (pulled += dt) > 2) pulled = -1;
		for (const b of beds) {
			if (b.on <= 0) continue;
			b.t += dt;
			if (b.home >= 0) fetch(b, dt);
			else b.on -= dt;
		}
		for (const b of pair) wing(b, dt);
		for (const d of doubles) double(d, dt);
		S.warded = Math.max(0, S.warded - dt);
		if (!S.warded && pulled < 0) S.wards = 0;
		soar(dt);
		wind.step(dt);
	};

	const dir = [0, 1, 0],
		face = [0, 0, 1],
		tail = [0, 0, 0],
		by = [0, 0, 0];
	const drawArrow = (from, nock, d, k, big) => {
		// a slim feather on the string, its quill the point
		const l = Math.hypot(from[0] - nock[0], from[1] - nock[1], from[2] - nock[2]) + 0.24;
		tail[0] = from[0] + d[0] * 0.24;
		tail[1] = from[1] + d[1] * 0.24;
		tail[2] = from[2] + d[2] * 0.24;
		dir[0] = -d[0];
		dir[1] = -d[1];
		dir[2] = -d[2];
		face[0] = d[2];
		face[1] = 0.25;
		face[2] = -d[0];
		feather(...tail, dir, face, l * k, 0.042, { al: k, tone: 1, glow: 0.5 + k * 0.4 });
		streak(nock, tail, 0.03 * big, SEA, 0.75 * k, { tail: 0.3 });
	};
	const draw = () => {
		wind.begin();
		const t = S.t;
		// the arrow he is drawing
		const { bow } = hero;
		if (bow.pull > 0.04 && bow.arm > 0.5) {
			const from = hand(),
				nock = hand('nock'),
				d = hand('dir'),
				k = ss(0.02, 0.6, bow.pull),
				big = S.act === 'sky' ? 4 : S.act === 'twin' ? 2.4 : S.act === 'shoot4' ? 1.7 : 1;
			drawArrow(from, nock, d, k, Math.min(2, big));
			if (big > 1 && S.actT % 0.09 < 0.03) spark(tail[0] + (R() - 0.5) * 0.9 * big, tail[1] + (R() - 0.5) * 0.9 * big, tail[2] + (R() - 0.5) * 0.9 * big, 0, 0, 0, 0.12, 0.3, tone, 1);
			// wind winds up along it
			for (let i = 0; i < (big > 2 ? 3 : 1); i++) {
				const a = t * 13 + i * 2.1,
					r = 0.07 * big * (1.2 - 0.5 * k);
				by[0] = mix(nock[0], tail[0], 0.6) + Math.sin(a) * r * d[2] * 2;
				by[1] = mix(nock[1], tail[1], 0.6) + Math.cos(a) * r * 2;
				by[2] = mix(nock[2], tail[2], 0.6) - Math.sin(a) * r * d[0] * 2;
				streak(nock, tail, 0.014 * big, i === 1 ? CORAL : PALE, k * 0.8, { by, tail: 0.5, kind: i });
			}
		}
		for (const q of arrows) {
			if (!q.on && q.fade <= 0) continue;
			const [x, y, z] = q.p,
				gone = Math.hypot(x - q.a[0], y - q.a[1], z - q.a[2]),
				left = q.on ? 1 : q.fade / 0.2,
				l = Math.min(gone, 6.5 * q.big) * left;
			dir[0] = -q.d[0];
			dir[1] = -q.d[1];
			dir[2] = -q.d[2];
			const a = t * 9 + q.seed * 6;
			face[0] = q.d[2] * Math.cos(a);
			face[1] = Math.sin(a);
			face[2] = -q.d[0] * Math.cos(a);
			if (q.on) feather(x + q.d[0] * 0.3, y + q.d[1] * 0.3, z + q.d[2] * 0.3, dir, face, 0.95 * q.big, 0.075, { tone: 1, glow: 0.7, seed: q.seed });
			tail[0] = x - q.d[0] * l;
			tail[1] = y - q.d[1] * l;
			tail[2] = z - q.d[2] * l;
			streak(tail, q.p, 0.15 * q.big, q.colour, 0.95 * left, { tail: 0.9 });
			by[0] = x - q.d[0] * l * 0.5 + q.d[2] * Math.sin(a) * 0.3;
			by[1] = y - q.d[1] * l * 0.5 + Math.cos(a) * 0.3;
			by[2] = z - q.d[2] * l * 0.5 - q.d[0] * Math.sin(a) * 0.3;
			streak(tail, q.p, 0.035 * q.big, CORAL, 0.85 * left, { by, tail: 0.8, kind: 2 });
		}
		// those that wait in the ground, and those on their way
		for (const b of beds) {
			if (b.on <= 0) continue;
			if (b.home < 0) {
				const k = b.t < 0.5 ? 1 + Math.exp(-b.t * 9) * Math.sin(b.t * 38) * 0.25 : 1,
					sway = Math.sin(t * 1.9 + b.seed * 9) * 0.05;
				dir[0] = b.d[0] + sway + (k - 1) * 0.6;
				dir[1] = 1;
				dir[2] = b.d[2] + sway * 0.6;
				feather(b.x, b.y, b.z, dir, b.f, b.l * Math.min(1, 0.4 + b.t * 8), 0.115, { al: Math.min(1, b.on * 1.4), tone: b.i % 4 ? 0 : 1, glow: 0.32 + 0.22 * Math.sin(t * 3 + b.seed * 9), bend: 0.1 * (b.seed - 0.5), seed: b.seed });
				continue;
			}
			const [x, y, z] = b.p,
				k = ss(0, b.late * 0.9, b.home),
				// from its quill to his hand
				hx = palm[0] - x,
				hy = palm[1] - y,
				hz = palm[2] - z,
				n = Math.hypot(hx, hy, hz) || 1;
			dir[0] = mix(b.d[0], -hx / n, k);
			dir[1] = mix(1, -hy / n, k);
			dir[2] = mix(b.d[2], -hz / n, k);
			feather(x, y, z, dir, b.f, b.l * (1 + 0.15 * k), 0.105, { tone: b.i % 3 ? 0 : 1, glow: 0.45 + 0.5 * k, seed: b.seed });
			if (b.home < b.late) {
				by[0] = (x + palm[0]) / 2;
				by[1] = (y + palm[1]) / 2 - 0.7 * (1 - k);
				by[2] = (z + palm[2]) / 2;
				streak(palm, b.p, 0.016 + 0.012 * k, CORAL, k * 0.85, { by, tail: 0.05, kind: b.seed });
			} else {
				const l = Math.min(2.8, 0.4 + (b.home - b.late) * 9);
				tail[0] = x - (hx / n) * l;
				tail[1] = y - (hy / n) * l;
				tail[2] = z - (hz / n) * l;
				streak(tail, b.p, 0.13, b.i % 3 ? SEA : CORAL, 0.9, { tail: 0.85 });
			}
		}
		// those that circle him
		if (S.wards > 0 && !sky) {
			const al = pulled >= 0 && !S.warded ? 0.9 : Math.min(1, S.warded * 1.2);
			for (let i = 0; i < S.wards; i++) {
				const a = t * 2.1 + (i / S.wards) * 6.2832,
					r = 0.98,
					sx = Math.sin(a),
					cz = Math.cos(a);
				dir[0] = cz * 0.55 + sx * 0.18;
				dir[1] = 1;
				dir[2] = -sx * 0.55 + cz * 0.18;
				face[0] = sx;
				face[1] = 0;
				face[2] = cz;
				feather(S.p.x + sx * r, S.p.y + 0.72 + Math.sin(t * 2.6 + i * 1.7) * 0.12, S.p.z + cz * r, dir, face, 0.62, 0.14, { al, tone: i % 4 ? 0 : 1, glow: 0.4, cup: 0.6, seed: i * 0.23 });
			}
		}
		for (const d of doubles) {
			d.m.visible = d.left > 0;
			if (!d.m.visible) continue;
			d.on.value = Math.min(1, (DOUBLES - d.left) * 2.6, d.left * 2.6);
			d.m.position.set(d.x, d.y + hero.sway(d.act, d.actT)[2], d.z);
			d.m.rotation.set(0, d.body, 0);
			Object.assign(how, { t: t + d.i * 1.7, act: d.act, actT: d.actT, armed: d.on.value });
			d.pose(how);
			d.m.updateMatrixWorld(true);
			if (d.bow.pull > 0.04 && d.bow.arm > 0.5) drawArrow(hand('grip', d.bow, d.m), hand('nock', d.bow, d.m), hand('dir', d.bow, d.m), ss(0.02, 0.6, d.bow.pull), 0.9);
		}
		if (sky) {
			const q = sky.t,
				open = ss(UP + 0.02, UP + 0.62, q) * (1 - 0.85 * ss(DOWN - 0.35, DOWN + 0.15, q)),
				al = ss(UP - 0.1, UP + 0.25, q) * (1 - ss(DOWN - 0.12, DOWN + 0.22, q));
			if (al > 0.01) {
				// one great stroke to rise, then he hangs on slow ones
				const beat = q < 1.75 ? 0.5 * Math.sin(ss(UP, 1.75, q) * 6.283 + 0.6) : 0.17 * Math.sin((q - 1.75) * 5.2) - (q > LET && q < LET + 0.4 ? 0.3 * Math.sin(((q - LET) / 0.4) * 3.14) : 0);
				m4.multiplyMatrices(hero.root.matrixWorld, hero.bones.upperChest);
				v.set(0, 1.37, -0.2).applyMatrix4(m4);
				const { x, y, z } = v;
				v.set(0, 0, 1).transformDirection(m4);
				wind.wings(x, y, z, Math.atan2(v.x, v.z), open, beat, al, 1, 0.45 + 0.4 * Math.exp(-Math.abs(q - 1.6) * 3));
			}
			// the great arrow goes, and the sky answers
			if (sky.from && q < LET + 0.4) {
				const k = (q - LET) / 0.4,
					b = [mix(sky.from[0], sky.X, Math.min(1, k * 4)), mix(sky.from[1], sky.Y + 0.4, Math.min(1, k * 4)), mix(sky.from[2], sky.Z, Math.min(1, k * 4))];
				streak(sky.from, b, 0.75 * (1 - k), SEA, 1 - k, { tail: 0.2 });
				streak(sky.from, b, 0.3 * (1 - k), PALE, 1 - k, { tail: 0.1 });
			}
			for (const n of rain) {
				if (n.t < n.wait) continue;
				const k = (n.t - n.wait) / 0.42,
					h = (1 - k) * 12.5,
					x = n.x - sky.f * h * 0.42,
					y = n.y + h,
					z = n.z - sky.g * h * 0.42;
				dir[0] = -sky.f * 0.42;
				dir[1] = 1;
				dir[2] = -sky.g * 0.42;
				face[0] = Math.sin(n.seed * 40);
				face[1] = 0.1;
				face[2] = Math.cos(n.seed * 40);
				feather(x, y, z, dir, face, 1.9, 0.09, { tone: 1, glow: 0.85, seed: n.seed });
				tail[0] = x - sky.f * 2.5;
				tail[1] = y + 6;
				tail[2] = z - sky.g * 2.5;
				by[0] = x;
				by[1] = y;
				by[2] = z;
				streak(tail, [x, y, z], 0.26, n.seed > 0.75 ? CORAL : n.seed > 0.4 ? SEA : BLUE, 0.9, { tail: 0.9 });
			}
		}
		wind.end();
	};
	return { attack, skills: [twin, gale, call, ascend], step, draw, drop, ward, clear, busy: () => !!sky };
}
