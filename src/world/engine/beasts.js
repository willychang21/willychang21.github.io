// The bodies of the critters: models made by scripts/critters, the way they are lit, and how each one moves.
import * as T from 'three';

const { sin, cos, abs, max, min, PI } = Math;
const SIDES = [
	['L', 1],
	['R', -1]
];
/** Legs in turn: `n` pairs, each foot half a step from its neighbours. */
const creep = (b, q, n, sweep, lift) => {
	for (let i = 0; i < n; i++)
		for (const [s, k] of SIDES) {
			const a = q.ph + (i % 2 ? PI : 0) + (k > 0 ? 0 : PI),
				B = b[`leg${i}${s}`];
			B.r.y = sin(a) * sweep * q.w * -k;
			B.r.z = max(0, cos(a)) * lift * q.w * k;
		}
};
/** Four legs, crosswise. */
const trot = (b, q, swing) => {
	for (const [s, k] of SIDES) {
		b[`fl${s}`].r.x = sin(q.ph + (k > 0 ? 0 : PI)) * swing * q.w;
		b[`hl${s}`].r.x = sin(q.ph + (k > 0 ? PI : 0)) * swing * 0.7 * q.w;
	}
};
const blink = (b, q) => SIDES.forEach(([s]) => (b[`eye${s}`].s.y = q.eye));

/**
 * The kinds, two for each city. Lengths are in metres, except in `move`, which turns the bones.
 *   scale  metres to one unit of the model        r      how much room it takes, from its middle
 *   tall   where its life bar floats              back   how far it reaches behind its middle
 *   hover  how far off the ground it hangs        soft   how much it squashes
 *   tips   how far it leans back, to show its face
 *   likes  how far from Willy it stays            lasts  seconds its attack takes
 *   starts how much further off than that it may be to attack
 * `move(bones, q)` has in q: t the time, ph and w the step and how briskly it walks, mad how roused it is,
 * tell and act (0 to 1) the wind-up and the attack, two whether it is the second of its attacks, rest and nap (0 or 1),
 * eye how open its eyes are, and from 0 to 1: hurt, afraid, dizzy, glad, and trick, something it does for its own pleasure.
 */
export const KINDS = {
	jelly: {
		city: 'TPE', name: 'Milk-cap Jelly', scale: 0.52, hover: 0.8, tips: -0.2, tall: 2.35, r: 0.62, back: 0.5, soft: 1, likes: 7, lasts: 1.1,
		bits: ['#3a2420', '#d9a877', '#ffffff'],
		move: (b, q) => {
			const p = sin(q.t * 2.6);
			b.cap.s.set(1 + p * 0.035 + q.tell * 0.1, 1 - p * 0.05, 1 + p * 0.035 + q.tell * 0.1);
			for (let i = 0; i < 6; i++) {
				const a = ((i + 0.5) / 3) * PI,
					out = 0.1 + 0.1 * sin(q.t * 2.6 - 0.9 + i * 0.4) + q.tell * 0.25;
				b[`r${i}`].r.set(-cos(a) * out + q.w * 0.35, 0, sin(a) * out);
			}
			SIDES.forEach(([s, k]) => (b[`arm${s}`].r.z = k * (0.12 * sin(q.t * 2.6 + 0.6) + q.act * (0.24 * sin(q.t * 18) - 0.12))));
			blink(b, q);
			// the cap goes round; struck, or falling on somebody, its skirt flies out
			b.cap.r.y = q.trick * 6.28;
			for (let i = 0; i < 6; i++) {
				const a = ((i + 0.5) / 3) * PI,
					out = 0.32 * q.hurt - 0.22 * (q.two ? q.act : 0) + 0.16 * q.glad * sin(q.t * 10 + i);
				b[`r${i}`].r.x -= cos(a) * out;
				b[`r${i}`].r.z += sin(a) * out;
			}
			// (its arms swing out freely, but meet each other when they swing in by more than 0.25)
			SIDES.forEach(([s, k]) => (b[`arm${s}`].r.z -= k * (0.5 * q.glad * (0.6 + 0.4 * sin(q.t * 12)) + 0.35 * q.hurt - 0.1 * q.afraid + 0.3 * q.trick)));
		}
	},
	crab: {
		city: 'TPE', name: 'Boba Hermit', scale: 0.6, hover: 0, tall: 1.85, r: 0.78, back: 0.45, soft: 0.25, likes: 7.5, lasts: 0.9,
		bits: ['#3a2420', '#e0622f', '#5fc2a0'],
		move: (b, q) => {
			creep(b, q, 3, 0.1, 0.13);
			b.cup.r.set(0.02 * sin(q.t * 2) - q.tell * 0.05 + 0.03 * max(0, sin(q.act * PI)), 0, 0);
			SIDES.forEach(([s, k]) => {
				b[`claw${s}`].r.set(-0.16 * q.mad - 0.14 * q.tell + 0.05 * sin(q.t * 2.2 + k), k * (0.05 * sin(q.t * 1.7 + k) + 0.14 * q.tell), 0);
				b[`stalk${s}`].r.set(0.08 * sin(q.t * 1.3 + k), 0, 0.09 * sin(q.t * 1.1 + k * 2));
				b[`stalk${s}`].s.y = 1 - 0.35 * max(q.tell, q.nap);
			});
			blink(b, q);
			SIDES.forEach(([s, k]) => {
				// snips in turn, claps for joy, hides behind them
				const snip = max(q.two ? max(q.tell, q.act) : 0, q.trick);
				b[`claw${s}`].r.x -= 0.16 * snip * max(0, sin(q.t * 17 + k * 1.57)) + 0.2 * q.glad * (0.5 + 0.5 * sin(q.t * 11 + k)) + 0.16 * q.hurt;
				b[`claw${s}`].r.y -= k * 0.08 * q.afraid;
				b[`stalk${s}`].s.y *= 1 - 0.45 * max(q.hurt, q.afraid);
				b[`stalk${s}`].r.z += k * 0.2 * q.hurt + 0.14 * q.dizzy * sin(q.t * 8 + k);
			});
			b.cup.r.z = 0.05 * q.hurt * sin(q.t * 30) + 0.03 * q.trick * sin(q.t * 9);
		}
	},
	lizard: {
		city: 'SEA', name: 'Brolly Lizard', scale: 0.56, hover: 0, tall: 1.75, r: 0.88, back: 0.88, soft: 0.25, likes: 4, starts: 0.4, lasts: 0.8,
		bits: ['#6db9ee', '#2f8fae', '#ffffff'],
		move: (b, q) => {
			trot(b, q, 0.18);
			// the umbrella: half shut in peace, open when roused, snapped wide to strike
			const o = 0.84 + 0.16 * q.mad - 0.14 * q.tell + 0.1 * sin(min(1, q.act * 1.4) * PI) + 0.01 * sin(q.t * 2);
			b.frill.s.set(o, o, 1);
			b.frill.r.z = q.act ? sin(q.act * 40) * 0.05 * (1 - q.act) : 0;
			b.neck.r.x = 0.03 * sin(q.t * 1.8) - 0.05 * q.tell + 0.12 * q.nap;
			b.head.r.y = 0.12 * sin(q.t * 0.9) * (1 - q.mad);
			b.t1.r.y = 0.07 * sin(q.t * 1.5) + 0.05 * sin(q.ph) * q.w;
			b.t2.r.y = 0.14 * sin(q.t * 1.5 - 0.8);
			b.t3.r.y = 0.14 * sin(q.t * 1.5 - 1.6);
			blink(b, q);
			// shakes itself dry; under a blow the umbrella claps shut and the head goes back
			b.frill.r.z += 0.15 * q.trick * sin(q.t * 16) + (q.two && q.act ? 0.12 * sin(q.t * 40) : 0);
			const shut = 1 - 0.22 * max(q.hurt, q.afraid);
			b.frill.s.x *= shut;
			b.frill.s.y *= shut;
			b.head.r.z = 0.1 * q.trick * sin(q.t * 16) + 0.12 * q.dizzy * sin(q.t * 8);
			b.neck.r.x -= 0.09 * q.hurt - 0.05 * q.glad * sin(q.t * 10);
			b.t2.r.y += 0.22 * q.glad * sin(q.t * 11);
			b.t3.r.y += 0.24 * q.glad * sin(q.t * 11 - 0.7);
		}
	},
	bat: {
		city: 'SEA', name: 'Brolly Bat', scale: 0.46, hover: 1, tall: 2.35, r: 0.95, back: 0.3, soft: 0.4, likes: 6, lasts: 0.9,
		bits: ['#4b8fc4', '#dff1fb', '#f4c868'],
		move: (b, q) => {
			const f = sin(q.t * (q.mad ? 9 : 6.5)),
				fold = min(1, max(q.tell, q.act > 0 && q.act < 0.85 ? 1 : 0));
			SIDES.forEach(([s, k]) => {
				b[`wing${s}`].r.set(0, k * 0.55 * fold, k * (0.26 * f * (1 - fold) + 0.05));
				b[`ear${s}`].r.z = k * -0.06 * f;
			});
			b.head.r.x = -0.04 * f;
			b.t1.r.x = 0.12 * sin(q.t * 3) + 0.25 * q.w;
			b.t2.r.x = 0.14 * sin(q.t * 3 - 0.8);
			b.drops.p.y = 0.12 * sin(q.t * 2.1);
			b.drops.s.setScalar(1 - fold * 0.99);
			blink(b, q);
			// each crescent is a beat of both wings; struck, they are blown back
			const beat = q.two && q.act ? max(0, sin(q.act * 3 * PI * 2 * 0.73 - 0.5)) : 0;
			SIDES.forEach(([s, k]) => {
				if (q.two) b[`wing${s}`].r.set(0, k * (0.12 * q.tell - 0.3 * beat), k * (0.36 * q.tell * (1 - min(1, q.act * 5)) + 0.26 * f * q.act - 0.1 * beat));
				b[`wing${s}`].r.y += k * 0.4 * q.hurt;
				b[`wing${s}`].r.z += k * (0.2 * q.trick * sin(q.t * 20) + 0.14 * q.glad * sin(q.t * 14));
				b[`ear${s}`].r.z -= k * 0.12 * max(q.hurt, q.afraid);
			});
			b.t1.r.x += 0.2 * q.hurt + 0.16 * q.glad * sin(q.t * 9);
		}
	},
	flower: {
		// buried up to the cob while nobody is about, it passes for an ear of corn
		city: 'CMI', name: 'Corn Mimic', scale: 0.55, hover: 0, tall: 1.8, r: 0.85, back: 0.4, soft: 1, hops: true, sinks: 0.8, likes: 6.4, lasts: 1,
		bits: ['#fff6d8', '#ffd84d', '#6fae45'],
		move: (b, q) => {
			b.stem.r.set(0.05 * sin(q.t * 2.1) - 0.12 * q.tell + 0.16 * sin(q.act * PI), 0, 0.05 * sin(q.t * 1.7));
			b.head.r.set(0.01 * sin(q.t * 2.1 - 0.6), 0, 0.012 * sin(q.t * 1.7 - 0.7));
			SIDES.forEach(([s, k]) => {
				b[`leaf${s}`].r.z = k * (0.09 * sin(q.t * 2.3 + k) + 0.12 * q.tell - 0.22 * sin(q.act * PI));
				b[`pop${s}`].s.setScalar(max(0.001, q.act > 0.15 ? 0 : q.mad * (1 + 0.15 * q.tell)));
				b[`pop${s}`].p.y = 0.08 * sin(q.t * 3 + k);
				b[`pop${s}`].r.z = q.t * k;
			});
			blink(b, q);
			// sways to a tune of its own; a blow bends it right back
			b.stem.r.x -= 0.2 * q.hurt - 0.08 * q.afraid;
			b.stem.r.z += 0.13 * max(q.trick, q.glad) * sin(q.t * 8) + 0.1 * q.dizzy * sin(q.t * 7);
			SIDES.forEach(([s, k]) => {
				b[`leaf${s}`].r.z -= k * (0.14 * max(q.trick, q.glad) * (1 + sin(q.t * 8 + k)) + 0.22 * q.hurt + (q.two ? 0.24 * sin(q.act * PI) : 0));
			});
		}
	},
	pango: {
		city: 'CMI', name: 'Kernel Pangolin', scale: 0.62, hover: 0, tall: 1.5, r: 1.02, back: 0.95, soft: 0.25, likes: 6, lasts: 1.1,
		bits: ['#ffd84d', '#e8892a', '#6fae45'],
		move: (b, q) => {
			trot(b, q, 0.26 * (1 - max(q.tell, q.act ? 1 : 0)));
			// curls up into its armour: the feet and the tail go in, the nose goes down
			const c = max(q.tell ** 2, q.act > 0 ? min(1, (1 - q.act) * 6) : 0),
				way = 1 - c;
			b.t1.s.setScalar(1 - 0.93 * c);
			b.t1.r.y = 0.08 * sin(q.t * 1.6) * way;
			b.t2.r.y = 0.12 * sin(q.t * 1.6 - 0.8) * way;
			b.t3.r.y = 0.1 * sin(q.t * 1.6 - 1.5) * way;
			b.head.r.set(0.45 * c + 0.03 * sin(q.t * 1.9), 0.09 * sin(q.t * 0.8) * (1 - q.mad), q.rest * 0.12 * sin(q.t * 9));
			SIDES.forEach(([s, k]) => {
				b[`ear${s}`].r.z = k * (0.05 * sin(q.t * 2.7 + k) - 0.15 * c);
				b[`fl${s}`].s.setScalar(1 - 0.93 * c);
				b[`hl${s}`].s.setScalar(1 - 0.93 * c);
			});
			blink(b, q);
			if (q.two) {
				// not curled up now: up on its toes, then the tail comes down
				for (const n of ['t1', 'flL', 'flR', 'hlL', 'hlR']) b[n].s.setScalar(1);
				b.head.r.x = -0.14 * q.tell + 0.1 * sin(q.act * PI);
				const slap = q.tell - (q.act ? abs(sin(q.act * PI * 2.6)) * (1 - q.act) : 0);
				b.t1.r.x = 0.1 * slap;
				b.t2.r.x = 0.14 * slap;
				b.t3.r.x = 0.14 * slap;
			} else b.t1.r.x = b.t2.r.x = b.t3.r.x = 0;
			b.t2.r.y += (0.2 * q.trick + 0.22 * q.glad) * sin(q.t * 10);
			b.t3.r.y += (0.2 * q.trick + 0.22 * q.glad) * sin(q.t * 10 - 0.7);
			b.head.r.y += 0.16 * q.trick * sin(q.t * 5) + 0.12 * q.dizzy * sin(q.t * 8);
			b.head.r.x += 0.14 * max(q.hurt, q.afraid);
		}
	},
	beetle: {
		city: 'SJC', name: 'Chip Beetle', scale: 0.6, hover: 0, tall: 1.45, r: 0.92, back: 0.9, soft: 0.2, likes: 5.4, lasts: 0.5,
		bits: ['#a86be8', '#ffd35e', '#f1ebe6'],
		move: (b, q) => {
			creep(b, q, 3, 0.06, 0.07);
			const open = max(0.7 * q.tell, q.act ? 1 : 0),
				buzz = open * (1 + sin(q.t * 70));
			SIDES.forEach(([s, k]) => {
				b[`ely${s}`].r.z = k * 0.2 * open;
				b[`soft${s}`].r.z = k * (0.05 * buzz + 0.05 * q.w);
				b[`jaw${s}`].r.y = k * (0.05 * sin(q.t * 2.4) + 0.24 * q.tell - (q.act ? 0.05 : 0));
			});
			b.head.r.set(0.03 * sin(q.t * 1.7) - 0.12 * q.tell, 0.06 * sin(q.t * 1.1) * (1 - q.mad), 0);
			b.spark.s.setScalar((0.6 + 0.4 * q.mad) * (1 + 0.25 * sin(q.t * 31) * q.mad));
			SIDES.forEach(([s, k]) => {
				// hums with its wing cases ajar
				const hum = max(q.trick, q.glad, q.two ? q.act : 0) * 0.55;
				b[`ely${s}`].r.z = k * 0.2 * max(open * (q.two && q.act ? 0.5 : 1), hum, 0.5 * q.hurt);
				b[`soft${s}`].r.z += k * 0.05 * hum * (1 + sin(q.t * 70));
				b[`jaw${s}`].r.y += k * 0.1 * (q.two ? q.act : 0) * sin(q.t * 34) + k * 0.12 * q.hurt;
			});
			b.head.r.x -= 0.08 * q.hurt - 0.08 * q.afraid;
			b.head.r.y += 0.1 * q.dizzy * sin(q.t * 8);
			b.spark.s.multiplyScalar(1 + 0.6 * (q.two ? max(q.tell, q.act) * (0.6 + 0.4 * sin(q.t * 40)) : 0));
		}
	},
	ruin: {
		city: 'SJC', name: 'Relic Chip', scale: 0.64, hover: 0, tall: 1.5, r: 0.84, back: 0.9, soft: 0, likes: 8, lasts: 1.2,
		bits: ['#cdb491', '#ffa23a', '#5a3a2c'],
		move: (b, q) => {
			creep(b, q, 4, 0.1, 0.16);
			SIDES.forEach(([s, k]) => b[`ant${s}`].r.set(0.05 * sin(q.t * 1.4 + k) + 0.35 * max(q.tell, q.act ? 1 : 0), k * 0.06 * sin(q.t * 1.1), 0));
			for (let i = 0; i < 3; i++) {
				b[`sh${i}`].p.y = 0.07 * sin(q.t * 1.6 + i * 2) + 0.12 * q.mad;
				b[`sh${i}`].r.y = q.t * (0.4 + i * 0.13) * (i % 2 ? 1 : -1);
			}
			for (let i = 0; i < 3; i++) {
				// the pieces that hang over it: thrown up when it is struck, and spinning when it wakes
				const wake = q.two ? max(q.tell, q.act ? 1 : 0) : 0;
				b[`sh${i}`].p.y += 0.3 * q.hurt + 0.14 * wake * (1 + sin(q.t * 14 + i * 2)) + 0.1 * max(q.trick, q.glad) * sin(q.t * 9 + i * 2);
				b[`sh${i}`].r.y += (wake * 6 + q.trick * 6.28) * (i % 2 ? 1 : -1);
			}
			SIDES.forEach(([s, k]) => (b[`ant${s}`].r.x += 0.18 * max(q.hurt, q.afraid) + 0.12 * max(q.trick, q.glad) * sin(q.t * 13 + k)));
		}
	}
};

/** Reads what scripts/critters/bake.py wrote: a header, then the points and the triangles. */
export function readBeast(bytes) {
	const size = new DataView(bytes).getUint32(0, true),
		head = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, size))),
		n = head.verts;
	let at = 4 + size;
	const take = (Type, count) => {
		const a = new Type(bytes, at, count);
		at += a.byteLength;
		return a;
	};
	const attributes = {
			aPos: new T.BufferAttribute(take(Uint16Array, n * 4), 4, true),
			aNor: new T.BufferAttribute(take(Int8Array, n * 4), 4, true),
			aCol: new T.BufferAttribute(take(Uint8Array, n * 4), 4, true),
			aBone: new T.BufferAttribute(take(Uint8Array, n * 4), 4)
		},
		shape = (count) => {
			const g = new T.BufferGeometry();
			Object.assign(g.attributes, attributes);
			return g.setIndex(new T.BufferAttribute(take(Uint16Array, count), 1));
		};
	return { near: shape(head.near), far: shape(head.far), lo: head.lo, size: head.hi.map((h, i) => h - head.lo[i]), bones: head.bones };
}

const MAX = 16;
/** A skeleton for one critter. `pose` turns the bones' r (angles), p (shift) and s (size) into the matrices the shader takes. */
export function skeleton(bones) {
	const all = bones.map(([name, up, ...at]) => ({ name, up, at: new T.Vector3(...at), r: new T.Euler(), p: new T.Vector3(), s: new T.Vector3(1, 1, 1), w: new T.Matrix4() })),
		q = new T.Quaternion(),
		v = new T.Vector3(),
		m = new T.Matrix4();
	return {
		by: Object.fromEntries(all.map((b) => [b.name, b])),
		pose(out) {
			// each bone turns about its own joint; the root stays as it is
			for (let i = 1; i < all.length; i++) {
				const b = all[i];
				b.w.compose(v.copy(b.at).add(b.p), q.setFromEuler(b.r), b.s).multiply(m.makeTranslation(-b.at.x, -b.at.y, -b.at.z));
				if (b.up) b.w.premultiply(all[b.up].w);
				out[i].copy(b.w);
			}
		}
	};
}

const VS = (ink) => `in vec4 aPos, aNor, aCol, aBone; uniform mat4 B[${MAX}]; uniform vec3 lo, size; out vec3 w, n, c; out vec4 k; out float ao;
void main(){ vec3 p = lo + aPos.xyz * size; int i = int(aBone.x + .5), j = int(aBone.y + .5); mat4 M = B[j] * (1. - aNor.w) + B[i] * aNor.w; mat4 W = modelMatrix * M;
	vec3 N = normalize(mat3(W) * aNor.xyz); vec4 h = W * vec4(p, 1.); ao = aPos.w; c = aCol.rgb; float gm = aBone.z / 255.; k = vec4(aCol.a, gm > .5 ? 0. : gm * 2., gm > .5 ? gm * 2. - 1. : 0., aBone.w / 255.);
	${ink ? 'h.xyz += N * clamp(length(h.xyz - uEye) * .0011, .0025, .02) * (1. - .7 * k.x);' : ''} w = h.xyz; n = N; gl_Position = projectionMatrix * viewMatrix * h; }`;
const FILL = `uniform vec4 hot; in vec3 w, n, c; in vec4 k; in float ao; void main(){ if (tooNear(w)) discard;
	vec3 N = normalize(n), V = normalize(uEye - w); float d = dot(N, uSun), sun = sunFar(w + vec3(0.,.3,0.), N), lit = smoothstep(0., .16, d) * sun * smoothstep(.12, .5, ao), a = smoothstep(.05, .95, ao);
	// the shade keeps the hue and leans to violet; thin parts stay warm
	vec3 dark = c * mix(vec3(.56,.50,.68), vec3(.76,.72,.88), a); dark = mix(dark, c * vec3(.80,.62,.62), k.w * .7);
	vec3 b = mix(dark, c * (.92 + .12 * smoothstep(.25, .85, d)) * vec3(1.03,1.,.95), lit) * mix(.62, 1., ao); b += c * vec3(.10,.13,.22) * smoothstep(.1, -.9, N.y) * .5;
	float sp = dot(N, normalize(uSun + V)); b += k.y * (smoothstep(.968, .985, sp) * .7 + smoothstep(.80, .98, sp) * .12) * lit * mix(vec3(1.), c, .25);
	vec3 R = reflect(-V, N); float m = R.y * .6 - R.x * .25 + R.z * .25; vec3 mt = c * mix(vec3(.40,.34,.46), vec3(1.12,1.06,.98), smoothstep(-.35, .45, m)); mt += c * .7 * smoothstep(.62, .7, m) * smoothstep(.95, .8, m); b = mix(b, mt * mix(.75, 1., lit) * mix(.55, 1., ao), k.z);
	float f = 1. - max(dot(N, V), 0.); b += (c * .65 + .2) * smoothstep(.6, .82, f) * (.3 + .5 * smoothstep(-.2, .7, d)) * .5 * mix(.4, 1., ao); b += k.w * (c * .9 + .1) * pow(f, 1.6) * .45;
	b = min(b, vec3(1.02)); b = mix(b, c * (1.05 + .9 * k.x), min(1., k.x)); b = mix(b, hot.rgb * 1.25, hot.a); O = vec4(air(b, w), 1.); }`;
const INK = 'in vec3 w, n, c; in vec4 k; in float ao; void main(){ if (tooNear(w)) discard; O = vec4(air(mix(c * c * vec3(.42,.34,.46), c, min(1., k.x)), w), 1.); }';

/** The two materials of one critter, the matrices of its bones, and `hot`: a colour laid over all of it, and how much. */
export function skin(SM) {
	const hot = { value: new T.Vector4(1, 1, 1, 0) },
		B = { value: Array.from({ length: MAX }, () => new T.Matrix4()) },
		lo = { value: new T.Vector3() },
		size = { value: new T.Vector3(1, 1, 1) },
		u = { hot, B, lo, size };
	return { hot, B, lo, size, fill: SM(VS(false), FILL, { u }), ink: SM(VS(true), INK, { u, side: T.BackSide }) };
}
