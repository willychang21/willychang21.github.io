// Willy's four skills and the light they are made of. Which part of the résumé each one
// stands for is content: src/world/skills.ts, in the same order.
import * as T from 'three';
import { KINDS, brush, robot } from './critters.js';
import { Kit, hex } from './kit.js';
import { STOPS, rnd } from './terrain.js';

/** Seconds before each skill can be used again. */
export const COOLDOWN = [8, 5, 10, 15];
const N = 900,
	CYAN = hex('#58e6ff'),
	GOLD = hex('#ffd45e'),
	BLUE = hex('#5aa2ff'),
	ROSE = hex('#ff7fa8'),
	WHITE = [1, 1, 1];

export function makePowers({ SM, SURF, at, solids, scene, S, critters }) {
	S.ready = [0, 0, 0, 0];
	S.tally = 0;
	let seed = 1;
	const R = () => rnd((seed = (seed + 1) % 9973));

	// sparks: one buffer of points, moved here. kind 0 is a glow, 1 a four-pointed star, 2 a tumbling chip
	const P = new Float32Array(N * 3),
		C = new Float32Array(N * 4),
		A = new Float32Array(N * 3),
		v = new Float32Array(N * 3),
		life = new Float32Array(N),
		span = new Float32Array(N).fill(1),
		heavy = new Float32Array(N);
	let next = 0;
	const g = new T.BufferGeometry(),
		aP = new T.BufferAttribute(P, 3),
		aC = new T.BufferAttribute(C, 4),
		aA = new T.BufferAttribute(A, 3);
	g.setAttribute('position', aP);
	g.setAttribute('tint', aC);
	g.setAttribute('a', aA);
	const scale = { value: 800 },
		dots = new T.Points(
			g,
			SM(
				'in vec4 tint; in vec3 a; uniform float uS; out vec4 c; out float kd, tn; void main(){ c = tint; kd = a.y; tn = a.z; vec4 p = viewMatrix * vec4(position, 1.); gl_PointSize = tint.a <= 0. ? 0. : clamp(a.x * uS / -p.z, 1., 220.); gl_Position = projectionMatrix * p; }',
				'in vec4 c; in float kd, tn; void main(){ vec2 p = gl_PointCoord*2. - 1.; float s = sin(tn), o = cos(tn); p = mat2(o, -s, s, o) * p; float r = length(p); if (kd > 1.5) { if (max(abs(p.x), abs(p.y)) > .66) discard; float e = c.a; O = vec4(c.rgb * (p.y < 0. ? 1. : .84) * e, e); return; } float k = kd > .5 ? max(smoothstep(.13, 0., abs(p.x))*smoothstep(1., .1, abs(p.y)), smoothstep(.13, 0., abs(p.y))*smoothstep(1., .1, abs(p.x))) + smoothstep(.5, 0., r)*.6 : pow(max(0., 1. - r), 1.7); O = vec4(mix(c.rgb, vec3(1.), k*k*.55) * k * c.a * 1.25, k * c.a * .25); }',
				{ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, u: { uS: scale } }
			)
		);
	dots.frustumCulled = false;
	dots.renderOrder = 8;
	scene.add(dots);
	const spark = (x, y, z, vx, vy, vz, size, secs, col, kind = 0, w = 0) => {
		const i = (next = (next + 1) % N);
		P.set([x, y, z], i * 3);
		v.set([vx, vy, vz], i * 3);
		C.set([...col, 1], i * 4);
		A.set([size, kind, R() * 6], i * 3);
		life[i] = span[i] = secs;
		heavy[i] = w;
	};
	const burst = (x, y, z, n, col, speed, size, secs, kind = 0, w = 0) => {
		for (let i = 0; i < n; i++) {
			const a = R() * 6.283,
				u = R() * 1.6 - 0.5,
				q = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))),
				s = speed * (0.45 + R() * 0.75);
			spark(x, y, z, Math.sin(a) * q * s, u * s + (w ? speed * 0.6 : 0), Math.cos(a) * q * s, size * (0.6 + R() * 0.7), secs * (0.6 + R() * 0.6), Array.isArray(col[0]) ? col[i % col.length] : col, kind, w);
		}
	};

	// a wall of light that runs out along the ground
	const rings = [0, 1, 2].map(() => {
		const G = new T.BufferGeometry(),
			n = 72,
			pos = new T.BufferAttribute(new Float32Array((n + 1) * 6), 3),
			up = [],
			id = [];
		for (let i = 0; i <= n; i++) up.push(0, 1);
		for (let i = 0; i < n; i++) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
		G.setAttribute('position', pos);
		G.setAttribute('up', new T.Float32BufferAttribute(up, 1));
		G.setIndex(id);
		const col = { value: V3(CYAN) },
			al = { value: 0 },
			m = new T.Mesh(
				G,
				SM('in float up; out float h; void main(){ h = up; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', 'uniform vec3 col; uniform float al; in float h; void main(){ float k = pow(1. - h, 2.2); O = vec4(mix(col, vec3(1.), k*.4) * k * al * 1.3, 1.); }', {
					transparent: true,
					depthWrite: false,
					side: T.DoubleSide,
					blending: T.AdditiveBlending,
					u: { col, al }
				})
			);
		m.frustumCulled = false;
		m.renderOrder = 7;
		m.visible = false;
		scene.add(m);
		return { m, pos, n, col, al, t: 9, x: 0, z: 0, r: 8, tall: 1, secs: 1 };
	});
	function V3(c) {
		return new T.Vector3(...c);
	}
	const ripple = (x, z, r, tall, secs, col) => {
		const q = rings.reduce((a, b) => (b.t / b.secs > a.t / a.secs ? b : a));
		Object.assign(q, { x, z, r, tall, secs, t: 0 });
		q.col.value.set(...col);
	};

	// the shield: a ball of glowing triangles
	const ballG = new T.IcosahedronGeometry(1.45, 2);
	ballG.setAttribute('b', new T.Float32BufferAttribute([...Array(ballG.attributes.position.count)].flatMap((_, i) => [+(i % 3 === 0), +(i % 3 === 1), +(i % 3 === 2)]), 3));
	const ballA = { value: 0 },
		ball = new T.Mesh(
			ballG,
			SM(
				'in vec3 b; out vec3 e, n, w, l; void main(){ e = b; l = position; vec4 h = modelMatrix * vec4(position, 1.); w = h.xyz; n = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix * viewMatrix * h; }',
				'uniform float al; in vec3 e, n, w, l; void main(){ vec3 f = fwidth(e); vec3 s = smoothstep(vec3(0.), f*1.6 + .015, e); float line = 1. - min(s.x, min(s.y, s.z)); float rim = pow(1. - abs(dot(normalize(n), normalize(uEye - w))), 2.4); float run = smoothstep(.82, 1., sin(l.y*3.4 - uT*5.)*.5 + .5); O = vec4(vec3(.35,.72,1.) * (line*.42 + rim*.75 + run*.18) * al, 1.); }',
				{ transparent: true, depthWrite: false, blending: T.AdditiveBlending, u: { al: ballA } }
			)
		);
	ball.visible = false;
	ball.frustumCulled = false;
	ball.renderOrder = 7;
	scene.add(ball);

	// the robots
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
			return { m, i, p: V3([0, 0, 0]), on: 0, aim: null };
		});

	// beams for the big one
	const beamG = new T.CylinderGeometry(0.42, 0.42, 26, 16, 1, true).translate(0, 13, 0),
		beams = [...Array(14)].map(() => {
			const al = { value: 0 },
				m = new T.Mesh(
					beamG,
					SM(
						'out vec3 n, e; out float y; void main(){ vec4 h = modelMatrix*vec4(position, 1.); y = position.y/26.; n = normal; e = normalize(uEye - h.xyz); gl_Position = projectionMatrix*viewMatrix*h; }',
						'uniform float al; in vec3 n, e; in float y; void main(){ float f = abs(dot(normalize(n), normalize(vec3(e.x, 0., e.z)))); O = vec4(mix(vec3(1.,.78,.30), vec3(1.,.98,.9), f*f) * f * f * al * (1.1 - y*.8), 1.); }',
						{ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, u: { al } }
					)
				);
			m.visible = false;
			m.frustumCulled = false;
			m.renderOrder = 7;
			scene.add(m);
			return { m, al, t: 9 };
		});

	const plan = [];
	const after = (secs, f) => plan.push([secs, f]);
	/** Sends off every critter near (x, z), in a puff of what it was made of. */
	const reach = (x, z, r) =>
		critters.within(x, z, r).forEach((c) => {
			const y = c.p.y + 0.5;
			c.gone = 18 + R() * 8;
			burst(c.p.x, y, c.p.z, 20, KINDS[STOPS[c.kind].code].bits.map(hex), 3.2, 0.17, 0.9, 2, 11);
			burst(c.p.x, y, c.p.z, 7, [GOLD, WHITE], 2.4, 0.4, 0.6, 1);
			burst(c.p.x, y, c.p.z, 1, WHITE, 0, 2.4, 0.25);
			S.tally++;
		});
	let shield = 0;

	const skills = [
		// Agents: three robots fly out and see to whoever is near
		() => {
			S.cast = 0.7;
			S.pose = 1;
			bots.forEach((b) => {
				b.on = 8;
				b.aim = null;
				b.p.set(S.p.x + Math.sin(S.yaw) * 0.6, S.p.y + 1.4, S.p.z + Math.cos(S.yaw) * 0.6);
			});
			burst(S.p.x + Math.sin(S.yaw) * 0.6, S.p.y + 1.4, S.p.z + Math.cos(S.yaw) * 0.6, 26, [CYAN, WHITE], 3, 0.3, 0.7, 1);
			ripple(S.p.x, S.p.z, 3.5, 0.7, 0.6, CYAN);
		},
		// Data stream: packets run along the ground ahead of him
		() => {
			S.cast = 0.6;
			S.pose = 2;
			const a = S.yaw,
				fx = Math.sin(a),
				fz = Math.cos(a),
				{ x, z } = S.p;
			for (let i = 1; i <= 16; i++)
				after(i * 0.035, () => {
					const d = 0.9 + i * 0.85,
						X = x + fx * d,
						Z = z + fz * d,
						Y = at(X, Z);
					if (solids.at(X, Y + 0.6, Z, 0, true)) return;
					for (let k = -2; k <= 2; k++) {
						const o = k * 0.36 * (1 + i * 0.05);
						spark(X + fz * o, Y + 0.35 + Math.sin(i * 0.9 + k) * 0.22, Z - fx * o, fx * 2, 1.6 + R(), fz * 2, 0.24, 0.65, k % 2 ? BLUE : CYAN, 2, 5);
						spark(X + fz * o, Y + 0.4, Z - fx * o, 0, 1, 0, 0.7, 0.4, BLUE);
					}
					reach(X, Z, 1.9);
				});
		},
		// Container shield
		() => {
			S.cast = 0.7;
			S.pose = 3;
			shield = 7;
			ripple(S.p.x, S.p.z, 5, 1.1, 0.7, BLUE);
			burst(S.p.x, S.p.y + 1, S.p.z, 24, [BLUE, WHITE], 4, 0.3, 0.6, 1);
			reach(S.p.x, S.p.z, 3.2);
		},
		// Ship it: he rises, gathers light, and it all lands at once
		() => {
			S.cast = 1.9;
			S.pose = 3;
			S.lift = 1.3;
			S.vy = 5.2;
			S.air = 1;
			S.fly = 0;
			S.goal = null;
			for (let i = 0; i < 40; i++)
				after(i * 0.022, () => {
					const a = R() * 6.28,
						r = 2.6 + R(),
						y = S.p.y + 1.6 + (R() - 0.5) * 2;
					spark(S.p.x + Math.sin(a) * r, y, S.p.z + Math.cos(a) * r, -Math.sin(a) * r * 1.9, (S.p.y + 1.9 - y) * 1.9, -Math.cos(a) * r * 1.9, 0.42, 0.5, i % 3 ? GOLD : ROSE, 1);
				});
			const { x, z } = S.p;
			beams.forEach((b, i) =>
				after(0.95 + i * 0.055, () => {
					const a = i * 2.4,
						r = 2.2 + Math.sqrt(i / 14) * 8.5,
						X = x + Math.sin(a) * r,
						Z = z + Math.cos(a) * r,
						Y = at(X, Z);
					if (solids.at(X, Y + 1, Z, 0.4, true)) return;
					b.m.position.set(X, Y, Z);
					b.t = 0;
					burst(X, Y + 0.3, Z, 9, [GOLD, WHITE], 4, 0.42, 0.7, 1);
				})
			);
			after(1.25, () => {
				ripple(x, z, 15, 2.6, 0.9, GOLD);
				burst(x, at(x, z) + 1, z, 46, [GOLD, WHITE, ROSE, CYAN], 9, 0.34, 1.2, 1, 4);
				reach(x, z, 14);
			});
			after(1.45, () => ripple(x, z, 11, 1.4, 0.8, ROSE));
		}
	];
	/** Uses a skill, by its place in the list. False while it is still recharging. */
	const cast = (i) => {
		if (S.ready[i] > 0 || S.lift) return false;
		S.ready[i] = COOLDOWN[i];
		skills[i]();
		return true;
	};
	const arrive = () => {
		ripple(S.p.x, S.p.z, 4, 2.2, 0.9, CYAN);
		for (let i = 0; i < 34; i++) {
			const a = R() * 6.28,
				r = 0.4 + R() * 0.7;
			spark(S.p.x + Math.sin(a) * r, S.p.y + R() * 1.6, S.p.z + Math.cos(a) * r, 0, 1.6 + R() * 2.4, 0, 0.32, 0.9, i % 2 ? CYAN : WHITE, 1);
		}
	};

	let dust = 0,
		aloft = 0;
	const step = (dt) => {
		for (let i = 0; i < 4; i++) S.ready[i] = Math.max(0, S.ready[i] - dt);
		for (let i = plan.length - 1; i >= 0; i--) if ((plan[i][0] -= dt) <= 0) plan.splice(i, 1)[0][1]();
		// dust from running feet, and from a landing
		dust += S.air ? 0 : S.sp * dt;
		if (dust > 1.7) {
			dust = 0;
			for (let i = 0; i < 2; i++) spark(S.p.x + (R() - 0.5) * 0.4, S.p.y + 0.1, S.p.z + (R() - 0.5) * 0.4, (R() - 0.5) * 0.6, 0.7, (R() - 0.5) * 0.6, 0.34, 0.45, [0.5, 0.48, 0.38]);
		}
		if (aloft && !S.air) for (let i = 0; i < 14; i++) spark(S.p.x, S.p.y + 0.1, S.p.z, Math.sin(i * 0.45) * 2.6, 0.5, Math.cos(i * 0.45) * 2.6, 0.5, 0.45, [0.55, 0.53, 0.42]);
		aloft = S.air;
		if (S.dash) spark(S.p.x, S.p.y + 0.4 + R() * 1.2, S.p.z, 0, 0, 0, 0.5, 0.4, CYAN);
		if (shield > 0) {
			shield = Math.max(0, shield - dt);
			reach(S.p.x, S.p.z, 1.9);
		}
		bots.forEach((b) => {
			if (b.on <= 0) return;
			b.on -= dt;
			if (b.aim?.gone > 0) b.aim = null;
			b.aim ??= critters.within(S.p.x, S.p.z, 17).filter((c) => !bots.some((o) => o.aim === c)).sort((p, q) => Math.hypot(p.p.x - b.p.x, p.p.z - b.p.z) - Math.hypot(q.p.x - b.p.x, q.p.z - b.p.z))[0] ?? null;
			const a = S.t * 1.7 + (b.i / 3) * 6.283,
				to = b.aim ? [b.aim.p.x, b.aim.p.y + 0.5, b.aim.p.z] : [S.p.x + Math.sin(a) * 1.35, S.p.y + 1.5 + Math.sin(S.t * 3 + b.i) * 0.15, S.p.z + Math.cos(a) * 1.35],
				dx = to[0] - b.p.x,
				dy = to[1] - b.p.y,
				dz = to[2] - b.p.z,
				d = Math.hypot(dx, dy, dz),
				go = Math.min(d, Math.max(b.aim ? 13 : S.sp + 6, d * 2) * dt);
			if (d > 0.01) b.p.set(b.p.x + (dx / d) * go, b.p.y + (dy / d) * go, b.p.z + (dz / d) * go);
			solids.clear(b.p, b.p.y - 0.2, 0.4, 0.25);
			b.p.y = Math.max(b.p.y, at(b.p.x, b.p.z) + 0.35);
			b.face = d > 0.3 ? Math.atan2(dx, dz) : S.yaw;
			if (b.aim) {
				spark(b.p.x, b.p.y, b.p.z, 0, 0, 0, 0.36, 0.35, CYAN);
				if (Math.hypot(b.aim.p.x - b.p.x, b.aim.p.z - b.p.z) < 0.7) {
					reach(b.aim.p.x, b.aim.p.z, 0.8);
					b.aim = null;
				}
			}
			if (b.on <= 0) burst(b.p.x, b.p.y, b.p.z, 10, [CYAN, WHITE], 1.8, 0.28, 0.5, 1);
		});
		for (let i = 0; i < N; i++) {
			if (life[i] <= 0) continue;
			life[i] -= dt;
			const k = i * 3,
				f = Math.max(0, life[i] / span[i]);
			v[k + 1] -= heavy[i] * dt;
			P[k] += v[k] * dt;
			P[k + 1] += v[k + 1] * dt;
			P[k + 2] += v[k + 2] * dt;
			if (heavy[i]) {
				const y = at(P[k], P[k + 2]) + 0.06;
				if (P[k + 1] < y) {
					P[k + 1] = y;
					v[k + 1] *= -0.45;
					v[k] *= 0.6;
					v[k + 2] *= 0.6;
				}
			}
			A[k + 2] += dt * 4;
			C[i * 4 + 3] = f > 0.6 ? 1 : f / 0.6;
		}
		rings.forEach((q) => {
			q.t += dt;
			q.m.visible = q.t < q.secs;
			if (!q.m.visible) return;
			const f = q.t / q.secs,
				r = q.r * (1 - (1 - f) ** 3);
			q.al.value = (1 - f) ** 1.3;
			for (let i = 0; i <= q.n; i++) {
				const a = (i / q.n) * 6.2832,
					x = q.x + Math.sin(a) * r,
					z = q.z + Math.cos(a) * r,
					y = Math.max(at(x, z), 0);
				q.pos.setXYZ(i * 2, x, y - 0.05, z);
				q.pos.setXYZ(i * 2 + 1, x, y + q.tall * (1 - f * 0.5), z);
			}
			q.pos.needsUpdate = true;
		});
		beams.forEach((b) => {
			b.t += dt;
			b.m.visible = b.t < 0.75;
			b.al.value = Math.min(1, b.t * 14) * Math.max(0, 1 - b.t / 0.75);
			const w = 0.5 + 0.8 * Math.max(0, 1 - b.t * 1.6);
			b.m.scale.set(w, 1, w);
		});
	};
	const draw = (px) => {
		scale.value = px;
		aP.needsUpdate = aC.needsUpdate = aA.needsUpdate = true;
		ball.visible = shield > 0;
		if (ball.visible) {
			ball.position.set(S.p.x, S.p.y + 0.95, S.p.z);
			ball.rotation.y = S.t * 0.5;
			const born = Math.min(1, (7 - shield) * 4);
			ball.scale.setScalar(born * (1 + (1 - born) * 0.4));
			ballA.value = Math.min(1, shield * 2);
		}
		bots.forEach((b) => {
			b.m.visible = b.on > 0;
			b.m.position.copy(b.p);
			b.m.rotation.set(0, b.face ?? 0, Math.sin(S.t * 6 + b.i) * 0.12);
			b.m.scale.setScalar(1.35 * Math.min(1, b.on * 4, (8 - b.on) * 5 + 0.05));
		});
	};
	return { cast, step, draw, arrive };
}
