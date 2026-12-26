// How Willy fights: a four-stroke sword combo, three skills and a burst. Which part of the résumé
// each skill stands for is content: src/world/skills.ts, in the same order.
import * as T from 'three';
import { KINDS } from './beasts.js';
import { brush, robot } from './critters.js';
import { rgb } from './fx.js';
import { Kit, hex } from './kit.js';

/** Seconds before each skill can be used again. */
export const COOLDOWN = [9, 7, 12, 18];
const WHITE = [1, 1, 1],
	MINT = '#2fe0b4',
	PALE = '#eafff6',
	SEA = '#2f9dff',
	FOAM = '#e6f7ff',
	VIOLET = '#8a5cff',
	LILAC = '#f0e6ff',
	GOLD = '#ff9d1f',
	CREAM = '#ffedb8',
	STEEL = '#46c8ff',
	SHIELD = 9;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
	mix = (a, b, t) => a + (b - a) * t,
	ease = (t) => t * t * (3 - 2 * t);
const V = (x, y, z) => new T.Vector3(x, y, z);

export function makePowers({ SM, SURF, at, solids, scene, S, critters, fx, still }) {
	const { R, spark, burst, circle, slash, ribbon, pillar, ripple, orb, flare } = fx;
	S.ready = [0, 0, 0, 0];
	S.tally = 0;
	S.max = 1200;
	S.hp = S.max;
	S.armed = 0;
	/** Numbers for the page to show where a blow lands. */
	S.hits = [];
	const plan = [];
	const after = (secs, f) => plan.push([secs, f]);
	const shake = (n) => (S.shake = Math.max(S.shake ?? 0, still ? 0 : n));

	/** One blow on one critter: damage, sparks, a number, and the end of it if that was the last. */
	const hit = (c, much, tone, dx, dz, up = 0) => {
		const crit = R() > 0.55,
			n = Math.round(much * (crit ? 2.1 : 1) * (0.92 + R() * 0.16)),
			y = c.p.y + c.h + 0.55;
		S.hits.push({ x: c.p.x + (R() - 0.5) * 0.5, y: y + 0.5, z: c.p.z + (R() - 0.5) * 0.5, n, crit, tone });
		flare(c.p.x, y, c.p.z, crit ? 1.5 : 1, 0.22, tone, '#ffffff', 0.7);
		burst(c.p.x, y, c.p.z, 8, [rgb(tone), WHITE], 4.5, 0.2, 0.4, 1);
		if (!critters.hurt(c, n, dx, dz, up)) return;
		S.tally++;
		S.won = 2.5;
		S.hold = still ? 0 : 0.07;
		// it is thrown clear, and bursts where it gets to
		c.burst = () => shed(c, tone);
	};
	const shed = (c, tone) => {
		const y = c.p.y + c.h + 0.7;
		burst(c.p.x, y, c.p.z, 30, KINDS[c.code].bits.map(hex), 4.6, 0.18, 1, 2, 11);
		burst(c.p.x, y, c.p.z, 12, [rgb(GOLD), WHITE], 2.8, 0.42, 0.8, 1);
		orb(c.p.x, y, c.p.z, 1.8, 0.4, tone, '#ffffff');
		flare(c.p.x, y, c.p.z, 2.2, 0.3, GOLD, '#ffffff', 0.9);
		// what it leaves behind flies to him
		for (let i = 0; i < 5; i++) {
			const from = [c.p.x, y, c.p.z],
				a = R() * 6.28,
				w = 0.35 + i * 0.07;
			after(0.25, () =>
				ribbon(0.05, GOLD, CREAM, (t) => {
					const k = t / w;
					if (k > 1) return null;
					return [mix(from[0] + Math.sin(a) * k * 1.6, S.p.x, k * k), mix(from[1] + Math.sin(k * 3.1) * 1.2, S.p.y + 1, k * k), mix(from[2] + Math.cos(a) * k * 1.6, S.p.z, k * k)];
				}, w + 0.25, 0.25)
			);
		}
	};
	const area = (x, z, r, much, tone, push = 4, up = 0) => {
		const all = critters.within(x, z, r);
		all.forEach((c) => {
			const dx = c.p.x - x,
				dz = c.p.z - z,
				d = Math.hypot(dx, dz) || 1;
			hit(c, much, tone, (dx / d) * push, (dz / d) * push, up);
		});
		return all.length;
	};

	// ——— the sword ———
	const ARCS = [
		// from, sweep, tilt, reach, damage
		[-1.5, 3.1, -0.5, 2.5, 520],
		[1.6, -3.2, 0.42, 2.6, 560],
		[-2.4, 5.6, 0.06, 2.9, 690]
	];
	let stroke = 0,
		again = false,
		rest = 0;
	/** Turns to the critter in front of him, if one is near, and steps in. */
	const face = (reach) => {
		const near = critters
			.within(S.p.x, S.p.z, reach)
			.map((c) => {
				const a = Math.atan2(c.p.x - S.p.x, c.p.z - S.p.z),
					off = Math.abs(Math.atan2(Math.sin(a - S.yaw), Math.cos(a - S.yaw)));
				return [Math.hypot(c.p.x - S.p.x, c.p.z - S.p.z) + off * 1.2 - (c === S.foe ? 9 : 0), c, a];
			})
			.sort((a, b) => a[0] - b[0])[0];
		if (!near) return null;
		S.yaw = near[2];
		return near[1];
	};
	const attack = () => {
		if (S.lift || S.shot || S.stun > 0 || (S.air && S.fly)) return false;
		if (S.busy > 0) {
			again = S.busy < 0.3;
			return true;
		}
		const n = rest > 0 ? stroke : 0,
			foe = face(6),
			yaw = S.yaw,
			fx1 = Math.sin(yaw),
			fz1 = Math.cos(yaw);
		again = false;
		S.armed = 4;
		S.act = `cut${n + 1}`;
		S.actT = 0;
		S.busy = [0.36, 0.36, 0.46, 0.72][n];
		S.cast = S.busy + 0.12;
		stroke = (n + 1) % 4;
		rest = S.busy + 0.55;
		const gap = foe ? Math.hypot(foe.p.x - S.p.x, foe.p.z - S.p.z) - foe.r - 0.9 : 0.7;
		const push = clamp(gap, 0, 3.2) * 4.6;
		S.px += fx1 * push;
		S.pz += fz1 * push;
		if (n < 3) {
			const [from, sweep, tilt, r, much] = ARCS[n];
			after(0.09, () => {
				slash(S.p.x, S.p.y + 1.05, S.p.z, yaw, r, from, sweep, tilt, 0.42, STEEL, '#ffffff');
				if (n === 2) slash(S.p.x, S.p.y + 0.8, S.p.z, yaw, r * 0.86, from + 0.5, sweep, -0.2, 0.46, '#7d8bff', '#ffffff', { width: 0.4 });
			});
			after(0.15, () => {
				critters.within(S.p.x + fx1 * 0.7, S.p.z + fz1 * 0.7, r).forEach((c) => {
					const dx = c.p.x - S.p.x,
						dz = c.p.z - S.p.z;
					if (n < 2 && dx * fx1 + dz * fz1 < -0.4) return;
					hit(c, much, STEEL, fx1 * 3.4, fz1 * 3.4);
					S.hold = 0.05;
				});
			});
		} else {
			// the last: down from overhead, and a crescent that flies on
			after(0.26, () => {
				const { x, y, z } = S.p;
				slash(x, y + 1.1, z, yaw, 2.9, 2.3, -3.6, Math.PI / 2, 0.45, STEEL, '#ffffff', { width: 0.7 });
				ripple(x + fx1 * 1.6, z + fz1 * 1.6, 3, 0.6, 0.45, STEEL, '#ffffff');
				burst(x + fx1 * 1.8, y + 0.2, z + fz1 * 1.8, 16, [rgb(STEEL), WHITE], 5, 0.22, 0.5, 1);
				shake(0.16);
				area(x + fx1 * 1.6, z + fz1 * 1.6, 2.4, 940, STEEL, 6, 4.5);
				const struck = new Set();
				let gone = 0;
				[0.55, -0.55].forEach((tilt) =>
					slash(x, y + 0.95, z, yaw, 1.7, -1.35, 2.7, tilt, 0.75, STEEL, '#ffffff', {
						width: 0.5,
						at: (q) => {
							gone = q.t * 17;
							q.m.position.set(x + fx1 * gone, Math.max(at(x + fx1 * gone, z + fz1 * gone), y - 1) + 0.95, z + fz1 * gone);
							critters.within(x + fx1 * gone, z + fz1 * gone, 1.7).forEach((c) => !struck.has(c) && struck.add(c) && hit(c, 610, STEEL, fx1 * 5, fz1 * 5, 2));
						}
					})
				);
			});
		}
		return true;
	};

	// ——— E: the agents ———
	const K = new Kit();
	robot(K);
	const bodyG = K.geo(),
		look = brush(SM, SURF),
		bots = [0, 1, 2].map((i) => {
			const m = new T.Group();
			m.add(new T.Mesh(bodyG, look.fill), new T.Mesh(bodyG, look.ink));
			m.children.forEach((q) => (q.frustumCulled = false));
			m.visible = false;
			scene.add(m);
			return { m, i, p: V(0, 0, 0), on: 0, cool: 0 };
		});
	const swarm = () => {
		S.act = 'call';
		S.actT = 0;
		S.cast = 0.95;
		S.busy = 0.5;
		const { x, y, z } = S.p;
		circle(x, z, 3.4, 1.5, MINT, PALE, { n: 6 });
		circle(x, z, 1.7, 1.1, MINT, PALE, { n: 3, y: y + 2.6, spin: -3 });
		pillar(x, y, z, 0.8, 5, 0.6, MINT, PALE);
		for (let i = 0; i < 26; i++)
			after(i * 0.014, () => {
				const a = R() * 6.28;
				spark(x + Math.sin(a) * 3, at(x, z) + 0.2, z + Math.cos(a) * 3, -Math.sin(a) * 1.4, 2.5 + R() * 2, -Math.cos(a) * 1.4, 0.16, 0.9, i % 2 ? rgb(MINT) : WHITE, 3);
			});
		bots.forEach((b, i) =>
			after(0.3 + i * 0.13, () => {
				const a = S.yaw + (i / 3) * 6.283,
					X = S.p.x + Math.sin(a) * 1.7,
					Z = S.p.z + Math.cos(a) * 1.7,
					Y = Math.max(at(X, Z), S.p.y - 1);
				pillar(X, Y, Z, 0.5, 6, 0.55, MINT, '#ffffff');
				flare(X, Y + 1.2, Z, 1.4, 0.35, MINT, '#ffffff');
				burst(X, Y + 1.2, Z, 14, [rgb(MINT), WHITE], 3, 0.26, 0.6, 1);
				b.p.set(X, Y + 1.4, Z);
				b.on = 9;
				b.cool = 0.35 + i * 0.22;
			})
		);
		after(0.42, () => area(S.p.x, S.p.z, 3.2, 620, MINT, 5, 3));
	};
	/** A bolt from a robot, curving in on whatever it was fired at. */
	const bolt = (b, c) => {
		const from = [b.p.x, b.p.y, b.p.z],
			side = (R() - 0.5) * 5,
			rise = 1 + R() * 2,
			dx = c.p.x - from[0],
			dz = c.p.z - from[2],
			d = Math.hypot(dx, dz) || 1,
			secs = 0.28 + d * 0.022,
			mid = [from[0] + dx * 0.4 + (dz / d) * side, from[1] + rise, from[2] + dz * 0.4 - (dx / d) * side],
			end = [c.p.x, c.p.y + 0.6, c.p.z];
		const path = (t) => {
			const k = Math.min(1, t / secs);
			if (c.gone <= 0) end.splice(0, 3, c.p.x, c.p.y + c.h + 0.55, c.p.z);
			return [0, 1, 2].map((i) => (1 - k) ** 2 * from[i] + 2 * k * (1 - k) * mid[i] + k * k * end[i]);
		};
		ribbon(0.13, MINT, '#ffffff', (t) => (t > secs ? null : path(t)), secs + 0.3, 0.3);
		flare(...from, 0.7, secs + 0.05, MINT, '#ffffff', 0.2, path);
		flare(...from, 0.8, 0.16, MINT, '#ffffff', 0.4);
		b.kick = 0.16;
		after(secs, () => {
			circle(end[0], end[2], 1.1, 0.5, MINT, '#ffffff', { n: 5, spin: 4 });
			orb(...end, 0.9, 0.28, MINT, '#ffffff');
			if (c.gone <= 0) hit(c, 430, MINT, (dx / d) * 2.4, (dz / d) * 2.4);
		});
	};

	// ——— R: the data stream, a dragon of running water and digits ———
	const DN = 72,
		DM = 12;
	const dragonG = new T.BufferGeometry(),
		dPos = new T.BufferAttribute(new Float32Array(DN * (DM + 1) * 3), 3),
		dNor = new T.BufferAttribute(new Float32Array(DN * (DM + 1) * 3), 3);
	{
		const uv = [],
			id = [];
		for (let i = 0; i < DN; i++)
			for (let j = 0; j <= DM; j++) {
				uv.push(i / (DN - 1), j / DM);
				if (i < DN - 1 && j < DM) {
					const k = i * (DM + 1) + j;
					id.push(k, k + 1, k + DM + 1, k + 1, k + DM + 2, k + DM + 1);
				}
			}
		dragonG.setAttribute('position', dPos);
		dragonG.setAttribute('normal', dNor);
		dragonG.setAttribute('pq', new T.Float32BufferAttribute(uv, 2));
		dragonG.setIndex(id);
	}
	const water = { al: { value: 0 }, run: { value: 0 } },
		LIGHT = { transparent: true, depthWrite: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide, u: water },
		dragon = new T.Mesh(
			dragonG,
			SM(
				'in vec2 pq; out vec2 q; out vec3 n, w; void main(){ q = pq; n = normal; w = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
				`uniform float al, run; in vec2 q; in vec3 n, w; void main(){ vec3 e = normalize(uEye - w), N = normalize(n); float f = 1. - abs(dot(N, e)); vec2 g = vec2(q.x*70. - run*9., q.y*8.); vec2 c = floor(g), u = fract(g)*2. - 1.; float on = step(.45, h2(c)), one = step(.5, h2(c + 9.)); float r = length(u*vec2(1.5, 1.)); float d = on*(one > .5 ? step(abs(u.x), .16)*step(abs(u.y), .7) : step(.4, r)*step(r, .72));
				float s = vn(vec2(q.x*26. - run*7., q.y*4.)); float belly = smoothstep(.35, .5, abs(q.y - .5)); vec3 col = mix(vec3(.03,.25,.78), vec3(.16,.66,1.), s); col = mix(col, vec3(.85,.97,1.), f*f*.7 + smoothstep(.70, .75, s)*.55); col += vec3(.6,.9,1.)*d*.8; float a = al*(.72 + .28*f)*smoothstep(0., .02, q.x); O = vec4(col*a, a); }`,
				LIGHT
			)
		);
	const HK = new Kit(),
		cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n);
	const horn = (p, r) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((a) => V(...a))), 14, r, 6);
	HK.add(new T.SphereGeometry(0.5, 20, 14), '#2a86f0', { s: [0.92, 0.8, 1.1] })
		.add(new T.SphereGeometry(0.36, 18, 12), '#3f9dff', { p: [0, -0.06, 0.62], s: [0.9, 0.62, 1.25] })
		.add(new T.SphereGeometry(0.3, 16, 10), '#bfe8ff', { p: [0, -0.3, 0.42], r: [0.22, 0, 0], s: [0.85, 0.3, 1.6] })
		.add(new T.SphereGeometry(0.16, 10, 8), '#8fd3ff', { p: [0, 0.12, 0.98], s: [1.3, 0.7, 0.8] });
	[-1, 1].forEach((e) => {
		HK.add(horn([[e * 0.2, 0.32, -0.1], [e * 0.34, 0.75, -0.5], [e * 0.3, 1, -1], [e * 0.42, 1.25, -1.35]], 0.065), '#ffffff', { k: 2 })
			.add(horn([[e * 0.32, 0.72, -0.48], [e * 0.55, 0.95, -0.55], [e * 0.6, 1.15, -0.75]], 0.045), '#ffffff', { k: 2 })
			.add(horn([[e * 0.2, -0.04, 1], [e * 0.55, 0.12, 1.15], [e * 0.85, -0.1, 0.6], [e * 1.1, 0.1, -0.2]], 0.03), '#ffffff', { k: 2 })
			.add(new T.SphereGeometry(0.1, 10, 8), '#ffffff', { p: [e * 0.33, 0.2, 0.42], s: [0.6, 0.9, 1.2], k: 2 })
			.add(cone(0.05, 0.2), '#ffffff', { p: [e * 0.18, -0.24, 0.98], r: [Math.PI, 0, 0], k: 2 })
			.add(cone(0.17, 0.75), '#7cc8ff', { p: [e * 0.5, 0.05, -0.35], r: [-1.25, 0, -e * 0.55], k: 1 })
			.add(cone(0.14, 0.6), '#7cc8ff', { p: [e * 0.44, -0.2, -0.3], r: [-1.4, 0, -e * 0.75], k: 1 });
	});
	for (let i = 0; i < 4; i++) HK.add(cone(0.14 - i * 0.015, 0.5), '#bfe8ff', { p: [0, 0.38 - i * 0.02, 0.1 - i * 0.28], r: [-0.9, 0, 0], k: 1 });
	const head = new T.Mesh(
		HK.geo(),
		SM(
			'in vec3 color; in float kd; out vec3 n, w, c; out float k; void main(){ vec4 h = modelMatrix*vec4(position, 1.); w = h.xyz; n = mat3(modelMatrix)*normal; c = color; k = kd; gl_Position = projectionMatrix*viewMatrix*h; }',
			'uniform float al, run; in vec3 n, w, c; in float k; void main(){ vec3 e = normalize(uEye - w), N = normalize(n); float f = 1. - abs(dot(N, e)); float s = vn(w.xy*3. + run*4.); vec3 o = mix(c, vec3(.88,.98,1.), f*f*.85 + smoothstep(.68,.72,s)*.4); o *= k > 1.5 ? mix(vec3(.62,.82,1.05), vec3(1.05), f) : vec3(1.); float a = al*(k > 1.5 ? 1. : .86); O = vec4(o*a, a); }',
			LIGHT
		)
	);
	[dragon, head].forEach((m) => {
		m.frustumCulled = false;
		m.visible = false;
		m.renderOrder = 6;
		scene.add(m);
	});
	let worm = null;
	/** Where the dragon's body is, s metres along its way: once round him, then ahead in coils, and down. */
	const wormAt = (w, s) => {
		const { x, y, z, fx: f, fz: g } = w,
			rx = g,
			rz = -f;
		if (s < 11) {
			const k = s / 11,
				a = -0.6 + k * 7,
				r = 0.5 + 1.5 * Math.sin(k * 2.5);
			return [x + (rx * Math.sin(a) + f * Math.cos(a)) * r, y + 0.3 + k * 2.4, z + (rz * Math.sin(a) + g * Math.cos(a)) * r];
		}
		const d = (s - 11) * 0.82,
			k = Math.min(1, (s - 11) / 5),
			c = 0.95 * k,
			a = s * 0.85,
			X = x + f * (0.9 + d) + rx * Math.sin(a) * c,
			Z = z + g * (0.9 + d) + rz * Math.sin(a) * c,
			end = clamp((d - 9) / 4),
			ground = Math.max(at(X, Z), 0);
		return [X, Math.max(mix(y + 2.7, ground + 1.5, k) + Math.cos(a) * c * 0.8 + Math.sin(end * Math.PI) * 2.6 - end * end * 3.2, ground - 2), Z];
	};
	const stream = () => {
		S.act = 'thrust';
		S.actT = 0;
		S.cast = 1;
		S.busy = 0.55;
		face(14);
		const { x, y, z } = S.p,
			f = Math.sin(S.yaw),
			g = Math.cos(S.yaw);
		circle(x, z, 2.8, 1.3, SEA, FOAM, { n: 8, spin: 2 });
		circle(x + f * 1.4, z + g * 1.4, 1.5, 1.2, SEA, FOAM, { n: 5, y: y + 1.35, tilt: [Math.PI / 2, S.yaw, 0, 'YXZ'], spin: -4 });
		ripple(x, z, 3.5, 1.2, 0.7, SEA, FOAM);
		worm = { x, y, z, fx: f, fz: g, s: 0, struck: new Set(), done: false };
	};
	const L = 15;
	const crawl = (dt) => {
		if (!worm) return;
		const w = worm,
			last = 11 + 16;
		w.s += dt * (w.s < 11 ? 26 : 23);
		water.run.value += dt;
		const h = Math.min(w.s, last),
			p = wormAt(w, h);
		water.al.value = clamp(w.s / 3) * clamp((last + L - w.s) / 5);
		critters.within(p[0], p[2], 2).forEach((c) => {
			if (w.struck.has(c) || w.s < 9) return;
			w.struck.add(c);
			hit(c, 980, SEA, w.fx * 6, w.fz * 6, 5);
		});
		for (let i = 0; i < 3; i++) {
			const q = wormAt(w, Math.max(0, h - R() * L));
			spark(q[0] + (R() - 0.5), q[1] + (R() - 0.5), q[2] + (R() - 0.5), w.fx * 2, 1 - R() * 2, w.fz * 2, 0.17 + R() * 0.14, 0.7, i ? rgb('#8fd6ff') : WHITE, i === 2 ? 3 : 0, i === 1 ? 6 : 0);
		}
		if (w.s >= last && !w.done) {
			w.done = true;
			const [X, , Z] = p,
				Y = Math.max(at(X, Z), 0);
			circle(X, Z, 4.4, 1.3, SEA, FOAM, { n: 8, spin: 2 });
			pillar(X, Y, Z, 2.2, 10, 0.9, SEA, FOAM);
			pillar(X, Y, Z, 1, 14, 0.7, '#7fd0ff', '#ffffff');
			ripple(X, Z, 6.5, 1.9, 0.9, SEA, FOAM);
			orb(X, Y + 1, Z, 3.4, 0.5, SEA, '#ffffff');
			burst(X, Y + 0.6, Z, 60, [rgb('#7fd0ff'), WHITE, rgb(SEA)], 8, 0.3, 1.1, 0, 13);
			burst(X, Y + 1, Z, 26, [rgb('#7fd0ff'), WHITE], 6, 0.24, 1.3, 3, 5);
			shake(0.3);
			area(X, Z, 4.4, 1480, SEA, 6, 6.5);
		}
		if (w.s > last + L) worm = null;
	};
	const bend = () => {
		dragon.visible = head.visible = !!worm;
		if (!worm) return;
		const w = worm,
			top = Math.min(w.s, 27),
			tail = Math.min(L, w.s);
		const X = V(0, 0, 0),
			Y = V(0, 0, 0),
			D = V(0, 0, 0),
			A = V(0, 0, 0),
			B = V(0, 0, 0);
		for (let i = 0; i < DN; i++) {
			const k = i / (DN - 1),
				// the body follows the head into the ground
				s = clamp(w.s - tail * (1 - k), 0, top);
			A.set(...wormAt(w, s));
			B.set(...wormAt(w, s + 0.12));
			D.subVectors(B, A).normalize();
			X.crossVectors(D, Y.set(0, 1, 0)).normalize();
			Y.crossVectors(X, D);
			const r = 0.52 * Math.sin(Math.min(1, k * 1.5) * 1.5708) * (1 + 0.1 * Math.sin(k * 40 - w.s * 2)) * (k > 0.9 ? 1 - (k - 0.9) * 2.5 : 1) + 0.01;
			for (let j = 0; j <= DM; j++) {
				const a = (j / DM) * 6.28319,
					c = Math.cos(a),
					q = Math.sin(a),
					// a crest along its back
					e = r * (1 + 0.7 * Math.max(0, q) ** 14),
					v = i * (DM + 1) + j;
				dPos.setXYZ(v, A.x + (X.x * c + Y.x * q) * e, A.y + (X.y * c + Y.y * q) * e, A.z + (X.z * c + Y.z * q) * e);
				dNor.setXYZ(v, X.x * c + Y.x * q, X.y * c + Y.y * q, X.z * c + Y.z * q);
			}
		}
		dPos.needsUpdate = dNor.needsUpdate = true;
		head.visible = w.s < 27.5;
		A.set(...wormAt(w, top));
		B.set(...wormAt(w, top + 0.4));
		head.position.copy(A);
		head.up.set(0, 1, 0);
		head.lookAt(B);
		head.scale.setScalar(1.35 * clamp(w.s / 4));
	};

	// ——— T: the containers, crystals that rise round him and lock into a shield ———
	const prism = new T.CylinderGeometry(0.42, 0.62, 1, 6, 1).toNonIndexed().translate(0, 0.5, 0),
		point = new T.ConeGeometry(0.42, 0.34, 6, 1).toNonIndexed().translate(0, 1.17, 0),
		crysG = new T.BufferGeometry();
	crysG.setAttribute('position', new T.Float32BufferAttribute([...prism.attributes.position.array, ...point.attributes.position.array], 3));
	const crystals = [...Array(14)].map(() => {
		const { mat, u } = fx.glass(VIOLET, LILAC),
			m = new T.Mesh(crysG, mat);
		m.frustumCulled = false;
		m.visible = false;
		m.renderOrder = 6;
		scene.add(m);
		return { m, u, t: 9, secs: 0 };
	});
	const domeG = new T.SphereGeometry(1.55, 48, 32),
		domeU = { al: { value: 0 }, hit: { value: 0 }, grow: { value: 1 } },
		dome = new T.Mesh(
			domeG,
			SM(
				'out vec3 n, w, l; void main(){ l = position/1.55; vec4 h = modelMatrix*vec4(position, 1.); w = h.xyz; n = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*h; }',
				`uniform float al, hit, grow; in vec3 n, w, l; float hexa(vec2 p, out vec2 id){ vec2 r = vec2(1., 1.7320508), h = r*.5, a = mod(p, r) - h, b = mod(p - h, r) - h; vec2 g = dot(a, a) < dot(b, b) ? a : b; id = p - g; g = abs(g); return .5 - max(dot(g, normalize(r)), g.x); }
				void main(){ vec3 e = normalize(uEye - w); float f = pow(1. - abs(dot(normalize(n), e)), 1.8); vec2 u = vec2(atan(l.x, l.z)*2.55, asin(clamp(l.y, -1., 1.))*2.9), id; float d = hexa(u, id), r = h2(id); float born = smoothstep(id.y*.16 + .5 - .25, id.y*.16 + .5 + .1, grow*1.3); float line = smoothstep(.07, .02, d), run = smoothstep(.85, 1., sin(id.y*1.2 - uT*3.5 + r)*.5 + .5); float a = (line*.75 + f*.55 + run*.22 + step(.86, r)*.16 + hit*.8)*al*born*smoothstep(-.98, -.6, l.y + .3); O = vec4(mix(vec3(.45,.25,1.), vec3(.95,.90,1.), clamp(line*.35 + f*.45 + hit, 0., 1.))*a*1.12, min(.85, a*.65)); }`,
				{ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, side: T.DoubleSide, u: domeU }
			)
		);
	dome.visible = false;
	dome.frustumCulled = false;
	dome.renderOrder = 8;
	scene.add(dome);
	S.shield = 0;
	const shatter = (x, y, z) => {
		burst(x, y, z, 9, [rgb(VIOLET), rgb(LILAC), WHITE], 5, 0.26, 0.7, 2, 9);
		burst(x, y, z, 5, [rgb(LILAC)], 3, 0.4, 0.5, 1);
	};
	const shell = () => {
		S.act = 'slam';
		S.actT = 0;
		S.cast = 1.05;
		S.busy = 0.75;
		const { x, z } = S.p;
		circle(x, z, 4.4, 1.9, VIOLET, LILAC, { n: 6, spin: 0.8 });
		after(0.3, () => {
			shake(0.24);
			ripple(x, z, 6, 1.1, 0.7, VIOLET, LILAC);
			flare(x, at(x, z) + 0.4, z, 3.4, 0.4, VIOLET, '#ffffff');
			area(x, z, 4.6, 1160, VIOLET, 5, 7);
		});
		crystals.forEach((c, i) => {
			const outer = i >= 6,
				a = S.yaw + (i / (outer ? 8 : 6)) * 6.283 + (outer ? 0.3 : 0),
				r = outer ? 3.9 + R() * 0.7 : 2.5,
				X = x + Math.sin(a) * r,
				Z = z + Math.cos(a) * r;
			c.t = 9;
			after(0.3 + (outer ? 0.16 : 0) + i * 0.022, () => {
				if (solids.at(X, at(X, Z) + 0.6, Z, 0.3) || Math.cos(a - S.cy) > (outer ? 0.35 : 0.8)) return;
				c.t = 0;
				c.secs = 1 + i * 0.02;
				c.tall = outer ? 1 + R() * 0.8 : 2.5 + R() * 0.8;
				c.fat = outer ? 0.65 : 1;
				c.u.al.value = 1;
				c.m.position.set(X, at(X, Z) - 0.25, Z);
				c.m.rotation.set(Math.cos(a) * (outer ? 0.5 : 0.2), R() * 3, -Math.sin(a) * (outer ? 0.5 : 0.2));
				burst(X, at(X, Z) + 0.2, Z, 6, [rgb(VIOLET), [0.7, 0.62, 0.5]], 3.4, 0.2, 0.6, 2, 10);
			});
		});
		after(1.25, () => {
			S.shield = SHIELD;
			domeU.grow.value = 0;
			orb(S.p.x, S.p.y + 0.95, S.p.z, 2.2, 0.45, VIOLET, '#ffffff');
		});
	};
	const grow = (dt) => {
		crystals.forEach((c) => {
			if (c.t > c.secs) {
				if (c.m.visible) {
					// it breaks, and the pieces fly in to make the shield
					c.m.visible = false;
					const { x, y, z } = c.m.position;
					shatter(x, y + c.tall * 0.6, z);
					ribbon(0.12, VIOLET, LILAC, (t) => (t > 0.3 ? null : [mix(x, S.p.x, ease(t / 0.3)), mix(y + c.tall * 0.7, S.p.y + 1, t / 0.3) + Math.sin(t * 10) * 0.6, mix(z, S.p.z, ease(t / 0.3))]), 0.6, 0.3);
				}
				return;
			}
			c.t += dt;
			c.m.visible = true;
			const k = clamp(c.t / 0.14),
				up = 1 + 0.16 * Math.sin(k * Math.PI);
			c.m.scale.set(c.fat * (0.6 + 0.4 * k), c.tall * k * up, c.fat * (0.6 + 0.4 * k));
			c.u.hit.value = Math.max(0, 0.7 - c.t * 3) + clamp((c.t - c.secs + 0.15) / 0.15) * 0.8;
		});
		if (S.shield > 0) {
			S.shield = Math.max(0, S.shield - dt);
			domeU.grow.value = Math.min(1, domeU.grow.value + dt * 2.6);
			domeU.hit.value *= Math.exp(-dt * 7);
			if (!S.shield) {
				ripple(S.p.x, S.p.z, 6, 1.6, 0.7, VIOLET, LILAC);
				orb(S.p.x, S.p.y + 1, S.p.z, 4, 0.5, VIOLET, '#ffffff');
				for (let i = 0; i < 6; i++) shatter(S.p.x + Math.sin(i) * 1.4, S.p.y + 0.5 + (i % 3) * 0.5, S.p.z + Math.cos(i) * 1.4);
				area(S.p.x, S.p.z, 5, 890, VIOLET, 6, 4);
			}
		}
	};

	// ——— Q: Ship it. A paper plane the size of a house comes down out of a gate in the sky ———
	const { mat: planeM, u: planeU } = fx.glass('#ffc861', '#fffbe8'),
		planeG = new T.BufferGeometry();
	{
		const nose = [0, 0, 1.5],
			keel = [0, -0.42, -1],
			f = [];
		[-1, 1].forEach((s) => {
			const inn = [s * 0.13, 0.12, -1.05],
				fold = [s * 0.62, 0.26, -1.1],
				tip = [s * 1.25, 0.34, -1.05];
			f.push(...nose, ...inn, ...fold, ...nose, ...fold, ...tip, ...nose, ...inn, ...keel);
		});
		planeG.setAttribute('position', new T.Float32BufferAttribute(f, 3));
	}
	const plane = new T.Mesh(planeG, planeM);
	plane.frustumCulled = false;
	plane.visible = false;
	plane.renderOrder = 7;
	scene.add(plane);
	let ship = null;
	const CUT = 1.25,
		DROP = 2.35,
		LAND = 2.95;
	const shipIt = () => {
		const cut = still ? 0 : CUT;
		face(16);
		const { x, z } = S.p,
			y = S.p.y,
			f = Math.sin(S.yaw),
			g = Math.cos(S.yaw),
			foes = critters.within(x + f * 6, z + g * 6, 9);
		// where it lands: among them, or a little way ahead
		let X = x + f * 7,
			Z = z + g * 7;
		if (foes.length) {
			X = foes.reduce((n, c) => n + c.p.x, 0) / foes.length;
			Z = foes.reduce((n, c) => n + c.p.z, 0) / foes.length;
		}
		const Y = Math.max(at(X, Z), 0);
		S.act = 'glasses';
		S.actT = 0;
		S.cast = LAND + 0.5;
		S.busy = LAND + 0.3;
		S.safe = LAND + 1;
		S.goal = S.to = null;
		ship = { t: CUT - cut, x, y, z, X, Y, Z, f, g, fired: new Set() };
		S.freeze = cut + 0.05;
	};
	/** What happens once, `at` seconds in. */
	const once = (when, f) => {
		if (ship.t >= when && !ship.fired.has(when)) {
			ship.fired.add(when);
			f();
		}
	};
	const sail = (dt) => {
		if (!ship) return;
		const s = ship,
			{ x, y, z, X, Y, Z, f, g } = s,
			SKY = Y + 26;
		s.t += dt;
		const t = s.t;
		// the close-up: he pushes up his glasses, they flash, and he points at the sky
		if (t < CUT) {
			const k = t / CUT,
				near = ease(clamp(k * 1.6)),
				a = 0.5 - k * 0.28,
				d = mix(1.75, 1.25, near) + 0.25 * k,
				rx = g,
				rz = -f;
			S.shot = { eye: [x + (f * Math.cos(a) + rx * Math.sin(a)) * d, y + 1.5 - k * 0.14, z + (g * Math.cos(a) + rz * Math.sin(a)) * d], look: [x - rx * 0.12, y + 1.55, z - rz * 0.12], fov: 38 };
			S.dim = clamp(t * 7);
			once(0.02, () => circle(x - f * 1.3, z - g * 1.3, 1.9, CUT, GOLD, CREAM, { n: 8, y: y + 1.45, tilt: [Math.PI / 2, S.yaw, 0, 'YXZ'], spin: 3 }));
			once(0.55, () => {
				flare(x + f * 0.16 + rx * 0.05, y + 1.6, z + g * 0.16 + rz * 0.05, 0.3, 0.45, GOLD, '#ffffff', 0.4);
				S.flash = 0.35;
			});
			if (R() > 0.3) spark(x + (R() - 0.5) * 2, y + 0.4 + R(), z + (R() - 0.5) * 2, 0, 1.2 + R() * 2, 0, 0.09, 0.8, rgb(GOLD), 1);
			return;
		}
		// then from low behind him: the gate opens overhead
		once(CUT, () => {
			S.act = 'command';
			S.actT = 0;
			S.flash = 0.5;
			circle(x, z, 3.6, 2.2, GOLD, CREAM, { n: 8, spin: 1.6 });
			circle(X, Z, 9, 2.6, GOLD, CREAM, { n: 12, spin: 0.5 });
			[13, 9.5, 6].forEach((r, i) => after(i * 0.14, () => circle(X, Z, r, 1.9 - i * 0.14, i % 2 ? '#ff8f5a' : GOLD, CREAM, { n: [12, 8, 5][i], y: SKY - i * 2.4, spin: (i % 2 ? -1 : 1) * (0.7 + i) })));
			pillar(x, y, z, 1, 9, 0.8, GOLD, CREAM);
		});
		if (!still) {
			const k = ease(clamp((t - CUT) / (LAND - CUT))),
				back = mix(4.4, 8.5, k),
				rx = g * 2.4,
				rz = -f * 2.4,
				e = [x - f * back + rx, 0, z - g * back + rz],
				up = Math.max(at(e[0], e[2]) + 0.55, y + mix(0.6, 1.8, k)),
				j = (S.shake ?? 0) * 0.5;
			S.shot =
				t < LAND + 0.75
					? { eye: [e[0] + (R() - 0.5) * j, up + (R() - 0.5) * j, e[2] + (R() - 0.5) * j], look: [mix(x + f * 2, X, k), mix(y + 7, clamp(plane.visible ? plane.position.y : 99, Y + 3.2, y + 12), ease(clamp((t - CUT) / 0.5))), mix(z + g * 2, Z, k)], fov: mix(62, 54, k) }
					: null;
		}
		S.dim = 0.62 * clamp((LAND + 0.05 - t) * 5);
		if (t < LAND) {
			const k = clamp((t - (DROP - 0.55)) / (LAND - DROP + 0.55)),
				h = mix(SKY, Y + 0.8, k ** 2.6);
			plane.visible = k > 0;
			plane.position.set(X - f * (h - Y) * 0.12, h, Z - g * (h - Y) * 0.12);
			plane.rotation.set(Math.PI / 2 - 0.12, S.yaw, 0, 'YXZ');
			plane.scale.setScalar(4.6 * ease(clamp(k * 3)));
			planeU.hit.value = 0.22 + 0.35 * k * k;
			once(DROP - 0.54, () => {
				[-1, 0, 1].forEach((e) => ribbon(e ? 0.35 : 1, e ? '#ff8f5a' : GOLD, CREAM, () => (ship && ship.t < LAND ? [plane.position.x + g * e * 4, plane.position.y + 4, plane.position.z - f * e * 4] : null), 2, 0.5));
				flare(X, SKY, Z, 12, 0.7, GOLD, '#ffffff');
			});
			for (let i = 0; i < 3; i++) {
				const a = R() * 6.28,
					r = 3 + R() * 7;
				spark(X + Math.sin(a) * r, Y + 0.3, Z + Math.cos(a) * r, 0, 5 + R() * 6, 0, 0.26, 0.8, i ? rgb(GOLD) : WHITE, 1);
			}
			return;
		}
		once(LAND, () => {
			plane.visible = false;
			S.flash = 0.42;
			S.freeze = 0;
			shake(0.9);
			pillar(X, Y, Z, 5.2, 34, 1.4, GOLD, CREAM);
			pillar(X, Y, Z, 2, 46, 1.1, '#ffd36b', '#ffffff');
			orb(X, Y + 1, Z, 9, 0.8, GOLD, CREAM);
			orb(X, Y + 1, Z, 5.5, 0.55, '#ff7a5a', CREAM);
			ripple(X, Z, 15, 3.4, 1.1, GOLD, CREAM);
			after(0.16, () => ripple(X, Z, 11, 2, 1, '#ff7a5a', CREAM));
			circle(X, Z, 11, 3.4, GOLD, CREAM, { n: 12, spin: 0.6 });
			flare(X, Y + 3, Z, 10, 0.6, GOLD, CREAM, 1.2);
			burst(X, Y + 1, Z, 80, [rgb(GOLD), WHITE, rgb('#ff8f7a')], 15, 0.45, 1.6, 1, 6);
			burst(X, Y + 1, Z, 60, [rgb('#6f6a5e'), rgb('#a89c80')], 9, 0.36, 1.2, 2, 13);
			// a fleet of small ones, set free
			for (let i = 0; i < 46; i++) {
				const a = R() * 6.28,
					r = R() * 6;
				spark(X + Math.sin(a) * r, Y + 1 + R() * 3, Z + Math.cos(a) * r, Math.sin(a) * (2 + R() * 3), 4 + R() * 7, Math.cos(a) * (2 + R() * 3), 0.55, 2.6, i % 3 ? [1, 0.98, 0.9] : rgb(GOLD), 4, 2);
			}
			area(X, Z, 11, 5200, GOLD, 9, 9);
		});
		for (const [k, r] of [[0.45, 4], [0.7, 7], [0.95, 9]])
			once(LAND + k, () => {
				for (let i = 0; i < 6; i++) {
					const a = i * 1.047 + k * 3,
						px = X + Math.sin(a) * r,
						pz = Z + Math.cos(a) * r;
					pillar(px, Math.max(at(px, pz), 0), pz, 0.7, 12, 0.6, GOLD, CREAM);
				}
				area(X, Z, 11, 900, GOLD, 1);
			});
		if (t > LAND + 1.3) {
			ship = null;
			S.shot = null;
			S.dim = 0;
		}
	};

	/** Starts one of his acts (acts.js) for `secs`; `still` of those his feet stay put, and in `stun` he can do nothing else. */
	const play = (name, secs, feet = 0, stun = 0) => {
		S.act = name;
		S.actT = 0;
		S.cast = secs;
		S.busy = Math.max(S.busy ?? 0, feet);
		S.stun = Math.max(S.stun, stun);
	};
	/** Whether his hands are free for something that does not matter. */
	const idle = () => !ship && !S.busy && !S.stun && S.cast <= 0.1 && !S.air && !S.lift;
	/** A ghost of light where he was, for what is too quick to see. */
	const ghost = (a, b) => {
		const { x, y, z } = S.p;
		for (let i = 0; i < 12; i++) spark(x + (R() - 0.5) * 0.5, y + 0.15 + i * 0.13, z + (R() - 0.5) * 0.5, 0, 0.2, 0, 0.42, 0.4, rgb(i % 3 ? a : b));
	};
	/** Beaten: he sinks to his knees and the critters lose interest. The page takes him to a waypoint, where he gets up again. */
	const faint = () => {
		play('down', 3, 3, 3);
		S.safe = 6;
		S.out = 3.2;
		S.to = S.foe = null;
		S.hits.push({ x: S.p.x, y: S.p.y + 2, z: S.p.z, word: 'Out of energy' });
	};
	/** Somebody's attack, from (x, z), has reached him. A `heavy` one takes him off his feet. */
	S.struck = (much, x, z, heavy = false) => {
		if (S.safe > 0 || S.auto) return;
		const dx = S.p.x - x,
			dz = S.p.z - z,
			d = Math.hypot(dx, dz) || 1,
			ax = dx / d,
			az = dz / d;
		if (S.dash > 0) {
			// at the last moment: a turn on one foot, and time slows for the others
			S.hits.push({ x: S.p.x, y: S.p.y + 1.9, z: S.p.z, word: 'Dodged' });
			S.safe = 0.7;
			ghost(STEEL, '#ffffff');
			play('evade', 0.5, 0.2);
			S.freeze = still ? 0 : 0.35;
			ripple(S.p.x, S.p.z, 2.4, 0.5, 0.5, STEEL, '#ffffff');
			return;
		}
		if (S.shield > 0) {
			domeU.hit.value = 1;
			S.shield = Math.max(0.5, S.shield - 0.8);
			S.hits.push({ x: S.p.x, y: S.p.y + 1.9, z: S.p.z, word: 'Blocked' });
			S.safe = 0.25;
			if (idle()) {
				S.yaw = Math.atan2(-ax, -az);
				play('guard', 0.45, 0.2);
			}
			S.px += ax * 2;
			S.pz += az * 2;
			flare(S.p.x - ax * 1.4, S.p.y + 1.1, S.p.z - az * 1.4, 1.3, 0.3, VIOLET, '#ffffff', 0.8);
			burst(S.p.x - ax * 1.4, S.p.y + 1.1, S.p.z - az * 1.4, 8, [rgb(VIOLET), rgb(LILAC)], 3.4, 0.2, 0.4, 2, 7);
			return;
		}
		const n = Math.round(much * (0.9 + R() * 0.2)),
			y = S.p.y + 1.05;
		S.hp = Math.max(0, S.hp - n);
		S.hurt = heavy ? 0.9 : 0.65;
		S.pain = 1;
		S.calm = 0;
		S.hits.push({ x: S.p.x, y: S.p.y + 1.9, z: S.p.z, n, mine: true });
		// where it caught him
		flare(S.p.x - ax * 0.35, y, S.p.z - az * 0.35, heavy ? 1 : 0.65, 0.2, '#ff6a4a', '#ffffff', 0.9);
		burst(S.p.x - ax * 0.3, y, S.p.z - az * 0.3, heavy ? 18 : 9, [[1, 0.5, 0.36], [1, 0.86, 0.6], WHITE], heavy ? 6 : 4, 0.2, 0.42, 1);
		S.hold = still ? 0 : heavy ? 0.09 : 0.05;
		if (!S.hp) return faint();
		// room behind him to fall, or he only staggers
		let room = !S.air || !S.fly;
		for (let q = 0.4; q < 3.6; q += 0.4) {
			const X = S.p.x + ax * q,
				Z = S.p.z + az * q;
			if (Math.abs(at(X, Z) - S.p.y) > 0.35 + q * 0.6 || solids.at(X, S.p.y + 0.5, Z, 0.35)) room = false;
		}
		if (heavy && room) {
			S.yaw = Math.atan2(-ax, -az);
			S.armed = 0;
			again = false;
			play('knock', 2, 2, 1.75);
			S.safe = 2.6;
			S.px += ax * 7;
			S.pz += az * 7;
			S.to = null;
			shake(0.42);
			after(0.46, () => {
				ripple(S.p.x + ax * 0.8, S.p.z + az * 0.8, 1.9, 0.45, 0.45, '#d8c8a0', CREAM);
				burst(S.p.x + ax * 0.8, S.p.y + 0.15, S.p.z + az * 0.8, 14, [[0.6, 0.56, 0.44], [0.75, 0.7, 0.55]], 2.6, 0.3, 0.6, 0, 3);
				shake(0.16);
			});
			return;
		}
		// which side it came from decides how he takes it
		const side = Math.atan2(Math.sin(Math.atan2(-ax, -az) - S.yaw), Math.cos(Math.atan2(-ax, -az) - S.yaw)),
			way = Math.abs(side) < 0.8 ? 'F' : Math.abs(side) > 2.35 ? 'B' : side > 0 ? 'L' : 'R';
		S.safe = 0.7;
		// a blow does not stop a skill, only a stroke of the sword
		if (S.busy < 0.05 || S.act?.startsWith('cut')) {
			again = false;
			play(`flinch${way}`, 0.48, heavy ? 0.42 : 0.24, heavy ? 0.42 : 0.2);
		}
		S.px += ax * (heavy ? 7 : 4.5);
		S.pz += az * (heavy ? 7 : 4.5);
		shake(heavy ? 0.34 : 0.2);
	};
	/** What his legs and the wing report. */
	S.on = (what, hard = 0) => {
		const { x, y, z } = S.p;
		if (what === 'jump') {
			// a push off the ground, and no more
			for (let i = 0; i < 8; i++) spark(x, y + 0.08, z, Math.sin(i * 0.785) * 1.5, 0.4, Math.cos(i * 0.785) * 1.5, 0.34, 0.35, [0.55, 0.53, 0.42]);
		} else if (what === 'open') {
			play('open', 0.55);
			ghost('#ffffff', '#9fdcff');
			circle(x, z, 1.5, 0.7, '#7fd0ff', '#ffffff', { n: 5, y: y + 0.1, spin: 5 });
			[-1, 1].forEach((e) =>
				ribbon(0.06, '#9fdcff', '#ffffff', (t) => (t > 1 || !S.fly ? null : [S.p.x + Math.cos(S.yaw) * e * 1.6, S.p.y + 2.15, S.p.z - Math.sin(S.yaw) * e * 1.6]), 1.5, 0.4)
			);
		} else if (what === 'launch') {
			play('launch', 1.25);
			circle(x, z, 3, 1.5, STEEL, '#ffffff', { n: 8, spin: 4 });
			// the wind comes in to him from all round
			for (let i = 0; i < 5; i++) {
				const a = i * 1.257;
				after(i * 0.12, () => ribbon(0.07, STEEL, '#ffffff', (t) => (t > 0.8 ? null : [S.p.x + Math.sin(a + t * 6) * (3.2 - t * 3.6), S.p.y + 0.2 + t * 1.2, S.p.z + Math.cos(a + t * 6) * (3.2 - t * 3.6)]), 1.1, 0.3));
			}
		} else if (what === 'soar') {
			play('soar', 1.05);
			pillar(x, y, z, 1.3, 12, 0.8, STEEL, '#ffffff');
			ripple(x, z, 5.5, 1.8, 0.8, '#bfe6ff', '#ffffff');
			burst(x, y + 0.2, z, 26, [[0.6, 0.57, 0.45], [0.8, 0.9, 1]], 5, 0.42, 0.8, 0, 3);
			shake(0.3);
			[0, 2.09, 4.19].forEach((a) => ribbon(0.09, '#bfe6ff', '#ffffff', (t) => (t > 1.2 ? null : [S.p.x + Math.sin(a + t * 9) * 0.8, S.p.y + 0.3, S.p.z + Math.cos(a + t * 9) * 0.8]), 1.7, 0.5));
		} else if (what === 'land') {
			if (hard > 13) {
				play('landHard', 0.75, 0.5);
				ripple(x, z, 3.2, 0.7, 0.55, '#e6d9b0', '#ffffff');
				shake(0.22);
			} else if (hard > 4) play('land', 0.28);
		} else if (what === 'touch') play('touch', 0.45);
		else if (what === 'dash') {
			play('dash', 0.4);
			ghost(STEEL, '#ffffff');
			ripple(x, z, 1.7, 0.35, 0.3, STEEL, '#ffffff');
		}
	};
	/** To somebody he meets: Bit, a star, or a critter that has not minded him. */
	const meet = (x, z, how) => {
		if (!idle()) return;
		S.yaw = Math.atan2(x - S.p.x, z - S.p.z);
		play(how, { greet: 1.2, reach: 1.7, pat: 1.8 }[how], how === 'pat' ? 1.5 : 0.4);
	};
	/** Makes a friend of a dozing critter close by: it wakes, and follows him for a while. */
	const pat = () => {
		const c = critters.tame(S);
		if (!c || !idle()) return false;
		S.to = S.foe = null;
		// down to its height, an arm's length away
		const a = Math.atan2(S.p.x - c.p.x, S.p.z - c.p.z);
		S.px += Math.sin(a) * Math.max(0, c.r + 0.75 - Math.hypot(S.p.x - c.p.x, S.p.z - c.p.z)) * 3;
		S.pz += Math.cos(a) * Math.max(0, c.r + 0.75 - Math.hypot(S.p.x - c.p.x, S.p.z - c.p.z)) * 3;
		meet(c.p.x, c.p.z, 'pat');
		after(0.8, () => critters.befriend(c));
		return true;
	};

	const skills = [swarm, stream, shell, shipIt];
	/** Uses a skill, by its place in the list. False while it is still recharging. */
	const cast = (i) => {
		if (S.ready[i] > 0 || ship || S.stun > 0 || S.busy > 0.35 || (S.air && S.fly && i !== 0)) return false;
		S.ready[i] = COOLDOWN[i];
		S.armed = 0;
		again = false;
		skills[i]();
		// the camera stands back for a moment to take it in
		S.wideFor = [1.6, 2.2, 2, 0][i];
		return true;
	};
	const arrive = () => {
		const { x, y, z } = S.p;
		circle(x, z, 3.2, 1.6, STEEL, '#ffffff', { n: 8, spin: 2 });
		pillar(x, y, z, 1.1, 9, 0.9, STEEL, '#ffffff');
		ripple(x, z, 4, 2.2, 0.9, STEEL, '#ffffff');
		for (let i = 0; i < 34; i++) {
			const a = R() * 6.28,
				r = 0.4 + R() * 0.7;
			spark(x + Math.sin(a) * r, y + R() * 1.6, z + Math.cos(a) * r, 0, 1.6 + R() * 2.4, 0, 0.32, 0.9, i % 2 ? rgb(STEEL) : WHITE, 1);
		}
	};

	let dust = 0,
		aloft = 0,
		bored = 0,
		fought = false,
		mark = null;
	const step = (dt) => {
		for (let i = 0; i < 4; i++) S.ready[i] = Math.max(0, S.ready[i] - dt);
		for (let i = plan.length - 1; i >= 0; i--) if ((plan[i][0] -= dt) <= 0) plan.splice(i, 1)[0][1]();
		S.wideFor = Math.max(0, (S.wideFor ?? 0) - dt);
		const was = S.busy ?? 0;
		S.busy = Math.max(0, was - dt);
		S.actT = (S.actT ?? 0) + dt;
		rest = Math.max(0, rest - dt);
		S.armed = Math.max(0, S.armed - dt);
		S.safe = Math.max(0, (S.safe ?? 0) - dt);
		S.shake = (S.shake ?? 0) * Math.exp(-dt * 6);
		S.flash = Math.max(0, (S.flash ?? 0) - dt * 2.2);
		S.hurt = Math.max(0, (S.hurt ?? 0) - dt * 1.6);
		S.pain = Math.max(0, (S.pain ?? 0) - dt * 2.4);
		S.out = Math.max(0, (S.out ?? 0) - dt);
		// the last of them is beaten: a fist in the air
		if (S.fight) fought = true;
		else if (fought && idle() && S.sp < 1 && S.goal == null) {
			if (S.won > 0) play('cheer', 1.5);
			fought = false;
		}
		S.won = Math.max(0, (S.won ?? 0) - dt);
		// left to himself he looks round, stretches, or sees to his glasses
		bored = idle() && S.sp < 0.3 && !S.fight && !S.auto && S.see == null && !still ? bored + dt : 0;
		if (bored > 7) {
			bored = -5;
			const act = ['scan', 'stretch', 'glasses'][Math.floor(R() * 3)];
			play(act, { scan: 3.1, stretch: 2.6, glasses: 1.4 }[act]);
		}
		if ((S.act === 'scan' || S.act === 'stretch') && S.sp > 0.5) S.cast = Math.min(S.cast, 0.1);
		// he gets his breath back once things are quiet
		S.calm = S.fight || S.out ? 0 : (S.calm ?? 0) + dt;
		if (S.calm > 3) S.hp = Math.min(S.max, S.hp + S.max * 0.22 * dt);
		if (was > 0 && !S.busy && again) attack();
		// one click on a critter, and he sees it through
		if (S.foe) {
			if (S.foe.gone > 0) S.foe = null;
			else if (!S.busy && Math.hypot(S.foe.p.x - S.p.x, S.foe.p.z - S.p.z) < S.foe.r + 2.3) attack();
		}
		// where he was sent
		if (S.to && !S.foe && mark?.to !== S.to) {
			mark = circle(S.to.x, S.to.z, 0.75, 60, GOLD, CREAM, { n: 4, spin: 2.4 });
			mark.to = S.to;
			ripple(S.to.x, S.to.z, 1.1, 0.35, 0.4, GOLD, CREAM);
		} else if (mark && mark.to !== S.to) {
			mark.secs = Math.min(mark.secs, mark.t + 0.25);
			mark = null;
		}
		// dust from running feet, and from a landing
		dust += S.air ? 0 : S.sp * dt;
		if (dust > 1.7) {
			dust = 0;
			for (let i = 0; i < 2; i++) spark(S.p.x + (R() - 0.5) * 0.4, S.p.y + 0.1, S.p.z + (R() - 0.5) * 0.4, (R() - 0.5) * 0.6, 0.7, (R() - 0.5) * 0.6, 0.34, 0.45, [0.5, 0.48, 0.38]);
		}
		if (aloft && !S.air) for (let i = 0; i < 14; i++) spark(S.p.x, S.p.y + 0.1, S.p.z, Math.sin(i * 0.45) * 2.6, 0.5, Math.cos(i * 0.45) * 2.6, 0.5, 0.45, [0.55, 0.53, 0.42]);
		aloft = S.air;
		if (S.dash) for (let i = 0; i < 3; i++) spark(S.p.x, S.p.y + 0.3 + R() * 1.4, S.p.z, 0, 0, 0, 0.4, 0.35, rgb(STEEL), i);
		bots.forEach((b) => {
			if (b.on <= 0) return;
			b.on -= dt;
			b.cool -= dt;
			b.kick = Math.max(0, (b.kick ?? 0) - dt);
			const foe = critters.within(S.p.x, S.p.z, 15).sort((p, q) => Math.hypot(p.p.x - b.p.x, p.p.z - b.p.z) - Math.hypot(q.p.x - b.p.x, q.p.z - b.p.z))[b.i % 2] ?? critters.within(S.p.x, S.p.z, 15)[0],
				a = S.t * 1.5 + (b.i / 3) * 6.283,
				to = [S.p.x + Math.sin(a) * 1.7, S.p.y + 1.75 + Math.sin(S.t * 3 + b.i * 2) * 0.2, S.p.z + Math.cos(a) * 1.7],
				k = Math.min(1, dt * 7);
			b.p.set(mix(b.p.x, to[0], k), mix(b.p.y, to[1], k), mix(b.p.z, to[2], k));
			solids.clear(b.p, b.p.y - 0.2, 0.4, 0.25);
			b.p.y = Math.max(b.p.y, at(b.p.x, b.p.z) + 0.35);
			b.face = foe ? Math.atan2(foe.p.x - b.p.x, foe.p.z - b.p.z) : a + 1.57;
			if (foe && b.cool <= 0 && b.on > 0.5) {
				b.cool = 0.85;
				bolt(b, foe);
			}
			if (R() > 0.55) spark(b.p.x, b.p.y - 0.2, b.p.z, 0, -0.8, 0, 0.18, 0.4, rgb(MINT));
			if (b.on <= 0) {
				flare(b.p.x, b.p.y, b.p.z, 1.2, 0.35, MINT, '#ffffff');
				burst(b.p.x, b.p.y, b.p.z, 14, [rgb(MINT), WHITE], 2.4, 0.26, 0.6, 1);
			}
		});
		crawl(dt);
		grow(dt);
		sail(dt);
		fx.step(dt);
	};
	const draw = (px) => {
		fx.draw(px);
		bend();
		dome.visible = S.shield > 0;
		if (dome.visible) {
			dome.position.set(S.p.x, S.p.y + 0.95, S.p.z);
			dome.rotation.y = S.t * 0.35;
			domeU.al.value = Math.min(1, S.shield * 1.5) * (S.shield < 2 ? 0.7 + 0.3 * Math.sin(S.t * 18) : 1);
		}
		bots.forEach((b) => {
			b.m.visible = b.on > 0;
			if (!b.m.visible) return;
			b.m.position.copy(b.p);
			b.m.position.x -= Math.sin(b.face ?? 0) * (b.kick ?? 0) * 1.6;
			b.m.position.z -= Math.cos(b.face ?? 0) * (b.kick ?? 0) * 1.6;
			b.m.rotation.set(-(b.kick ?? 0) * 2, b.face ?? 0, Math.sin(S.t * 6 + b.i) * 0.1, 'YXZ');
			b.m.scale.setScalar(1.5 * Math.min(1, b.on * 4, (9 - b.on) * 5 + 0.05));
		});
	};
	return { cast, attack, step, draw, arrive, meet, pat };
}
