// The bow: two wings of white feathers on limbs of pale gold. It is made of light when he
// reaches for it and goes back to light when he is done.
import * as T from 'three';
import { Kit } from './kit.js';
import { horn, quill } from './plume.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
	quarter = Math.PI / 2,
	/** Where the string is tied: up from the grip, and back towards him. */
	TIP = [0.8, -0.17],
	SIZE = 0.98;
const GOLD = '#f3d083',
	WHITE = '#fbfffd',
	MINT = '#b4f0e6',
	TEAL = '#38b9b4',
	DEEP = '#1f4c63',
	CORAL = '#ff7f6c';

/** The bow stands along y and shoots along z. `k` 2 marks a feather, for the shader. */
function shape() {
	const K = new Kit();
	for (const e of [1, -1]) {
		const y = (p) => p.map(([a, b, c]) => [a, b * e, c]);
		K.add(horn(y([[0, 0.055, 0.012], [0, 0.13, 0.05], [0, 0.26, 0.095], [0, 0.42, 0.075], [0, 0.58, -0.02], [0, 0.71, -0.125], [0, 0.8, -0.17], [0, 0.87, -0.13], [0, 0.885, -0.07], [0, 0.85, -0.05]]), (u) => 0.019 * (1 - u) ** 0.6 + 0.0045, 56, 10), GOLD, { k: 1 });
		// an inlay of teal along the front of the limb
		K.add(horn(y([[0, 0.11, 0.062], [0, 0.26, 0.112], [0, 0.42, 0.09], [0, 0.56, 0.004]]), (u) => 0.0075 * Math.sin(Math.PI * u) + 0.0015, 24, 6), TEAL, { k: 1 });
		// three rows, laid over each other like a wing's: long ones, then shorter, then down
		const row = (list, c, x) =>
			list.forEach(([at, z, l, w, a, bend], i) => {
				const g = quill(l, w, { bend: bend * w, cup: 0.3 * (x < 0 ? -1 : 1), seed: i + l * 9 })
					.rotateY(quarter)
					.rotateX(a);
				if (e < 0) {
					g.scale(1, -1, 1);
					// mirrored, its faces must be turned round again
					const I = g.index.array;
					for (let k = 0; k < I.length; k += 3) [I[k], I[k + 1]] = [I[k + 1], I[k]];
					g.computeVertexNormals();
				}
				K.add(g, c[i % c.length], { p: [x + i * 0.0014 * Math.sign(x), at * e, z], k: 2 });
			});
		// `a` turns a feather from up along the bow (0) to forward (quarter)
		row([[0.1, 0.05, 0.42, 0.046, 0.98, 0.5], [0.17, 0.08, 0.46, 0.048, 0.76, 0.6], [0.25, 0.095, 0.47, 0.047, 0.55, 0.7], [0.34, 0.09, 0.44, 0.044, 0.34, 0.8], [0.43, 0.07, 0.39, 0.04, 0.12, 0.9], [0.52, 0.03, 0.32, 0.034, -0.1, 1]], [WHITE, '#f1fffb'], -0.004);
		for (const x of [0.012, -0.016]) {
			row([[0.12, 0.055, 0.25, 0.036, 1.1, 0.4], [0.2, 0.085, 0.27, 0.036, 0.84, 0.5], [0.29, 0.092, 0.27, 0.035, 0.58, 0.6], [0.38, 0.08, 0.25, 0.032, 0.34, 0.7], [0.47, 0.05, 0.21, 0.028, 0.1, 0.8]], [MINT, '#cdf7ef'], x);
			row([[0.11, 0.05, 0.13, 0.024, 1.15, 0.2], [0.18, 0.078, 0.14, 0.024, 0.9, 0.2], [0.26, 0.09, 0.14, 0.023, 0.62, 0.2], [0.34, 0.084, 0.13, 0.021, 0.4, 0.2]], [TEAL], x * 1.7);
		}
		// a bead where the string is tied, and a collar at the root of the wing
		K.add(new T.OctahedronGeometry(0.017), CORAL, { p: [0, 0.803 * e, -0.172], s: [0.8, 1.3, 0.8], k: 1 })
			.add(new T.TorusGeometry(0.0225, 0.0055, 8, 20), GOLD, { p: [0, 0.082 * e, 0.026], r: [quarter - 0.42 * e, 0, 0], k: 1 })
			.add(new T.SphereGeometry(0.009, 10, 8), WHITE, { p: [0, 0.85 * e, -0.05], k: 1 });
	}
	// the grip, bound in cord, and a green stone in a ring of gold
	K.add(horn([[0, -0.085, 0.022], [0, -0.03, 0], [0, 0.03, 0], [0, 0.085, 0.022]], (u) => 0.0165 + 0.003 * Math.cos(u * 6.28), 18, 12), DEEP);
	for (let i = -2; i <= 2; i++) K.add(new T.TorusGeometry(0.0172, 0.0022, 6, 18), '#7fd6cf', { p: [0, i * 0.02, Math.abs(i) * 0.0025], r: [quarter + (i % 2 ? 0.2 : -0.2), 0, 0] });
	K.add(new T.OctahedronGeometry(0.04), '#3ff0d6', { p: [0, 0, 0.078], s: [0.55, 1.25, 0.72], k: 3 })
		.add(new T.TorusGeometry(0.047, 0.0055, 8, 28), GOLD, { p: [0, 0, 0.076], r: [0, quarter, 0], k: 1 })
		.add(new T.CylinderGeometry(0.006, 0.01, 0.045, 8), GOLD, { p: [0, 0, 0.034], r: [quarter, 0, 0], k: 1 });
	for (const e of [1, -1]) K.add(new T.ConeGeometry(0.007, 0.05, 6), GOLD, { p: [0, 0.055 * e, 0.09], r: [e > 0 ? 0.5 : Math.PI - 0.5, 0, 0], k: 1 });
	return K.geo();
}
/** Two red cords with a bead and a tuft, tied to the lower end. */
function tassel() {
	const K = new Kit();
	K.add(new T.CylinderGeometry(0.0028, 0.0028, 0.07, 6), CORAL, { p: [0, -0.035, 0] })
		.add(new T.SphereGeometry(0.0125, 12, 8), '#3ff0d6', { p: [0, -0.078, 0], k: 1 })
		.add(new T.CylinderGeometry(0.0085, 0.0085, 0.014, 10), GOLD, { p: [0, -0.096, 0], k: 1 })
		.add(new T.CylinderGeometry(0.0075, 0.018, 0.085, 12), CORAL, { p: [0, -0.144, 0] });
	return K.geo();
}

let made = null;
/** One bow and its string. `light` makes it of light alone, for his doubles. */
export function makeBow({ SM, cel, light = false }) {
	made ??= { bow: shape(), tassel: tassel(), cord: new T.CylinderGeometry(1, 1, 1, 5) };
	const root = new T.Group(),
		on = { value: 0 },
		hum = { value: 0 };
	root.matrixAutoUpdate = false;
	const VS = (grow) =>
			`in vec3 color, mq; in float kd; out vec3 w, n, c, l; out vec2 q; out float k; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; l = position; n = mat3(modelMatrix) * normal; c = color; q = mq.xy; k = kd; ${grow ? 'w += normalize(n) * clamp(length(w - uEye) * .0010, .0003, .012);' : ''} gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
		// it grows out of the grip to both ends, with a bright edge
		GROW = 'uniform float on, hum; in vec3 w, n, c, l; in vec2 q; in float k; float edge(){ float r = abs(l.y) + vn(l.yz*34.)*.09, e = on*1.12; if (r > e) discard; return on > .995 ? 0. : exp(-(e - r)*26.); } ',
		fill = light
			? SM(VS(false), GROW + 'void main(){ float e = edge(), r = pow(1. - abs(dot(normalize(n), normalize(uEye - w))), 1.4); O = vec4(mix(vec3(.12,.82,.76), vec3(.85,1.,.97), clamp(r + step(1.5, k)*.35, 0., 1.))*(.6 + r*.6 + e), .85) * min(1., on*1.2); }', { side: T.DoubleSide, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, u: { on, hum } })
			: SM(
					VS(false),
					cel +
						GROW +
						`void main(){ float e = edge(); vec3 N = normalize(n); if (!gl_FrontFacing) N = -N; vec3 v = normalize(uEye - w), a = c; float f = 0.;
						if (k > 1.5 && k < 2.5) { float x = abs(q.x), d = q.y*30. - x*5., near = clamp(1.5 - fwidth(d)*1.6, 0., 1.); a *= 1. - .13*near*smoothstep(.55, .95, fract(d)); a = mix(a, vec3(.30,.80,.78), smoothstep(.62, 1.02, q.y + x*.12)*.75); a = mix(a, vec3(1.), smoothstep(.10, .04, x)*step(q.y, .94)*.8); f = .16; }
						vec3 o = cel(a, N, w, 0., heroSun(w, N)); o = mix(o, a*1.02, f); if (k > .5 && k < 1.5) o += vec3(1.,.96,.85) * smoothstep(.92, .955, dot(N, normalize(v + uSun))) * .75;
						if (k > 2.5) o = mix(a*.75, vec3(.92,1.,.98), pow(1. - max(dot(N, v), 0.), 2.) + smoothstep(.6, .9, dot(N, uSun))*.5)*(1.05 + hum*.5);
						o += vec3(.16,.85,.78)*hum*(k > 1.5 ? .22 : .08); O = vec4(air(o, w) + vec3(.35,1.05,.98)*e*1.3, 1.); }`,
					{ side: T.DoubleSide, u: { on, hum } }
				),
		ink = light ? null : SM(VS(true), GROW + 'void main(){ edge(); O = vec4(c * vec3(.25,.33,.42), 1.); }', { side: T.BackSide, u: { on, hum } }),
		cast = light ? null : SM(VS(false), GROW + 'void main(){ edge(); O = vec4(1.); }', { side: T.DoubleSide, u: { on, hum } });
	const part = (g, m, order, to) => {
		const q = new T.Mesh(g, m);
		q.frustumCulled = false;
		q.renderOrder = order;
		to.add(q);
		return q;
	};
	const body = new T.Group(),
		tail = new T.Group();
	body.matrixAutoUpdate = false;
	root.add(body);
	const casters = [];
	for (const [g, to] of [[made.bow, body], !light && [made.tassel, tail]].filter(Boolean)) {
		const q = part(g, fill, light ? 7 : 1, to);
		if (light) continue;
		casters.push([q, cast]);
		part(g, ink, 2, to);
	}
	root.add(tail);
	const cordM = SM('out float y; void main(){ y = position.y + .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', 'uniform float on, hum; in float y; void main(){ O = vec4(mix(vec3(.80,.98,.95), vec3(1.05,1.25,1.2), hum), 1.); }', { u: { on, hum } }),
		cords = [0, 1].map(() => part(made.cord, cordM, 2, root));
	const L = V(),
		R = V(),
		d = V(),
		up = V(),
		side = V(),
		mid = V(),
		tips = [V(), V()],
		q = new T.Quaternion(),
		to = V(),
		s3 = V(SIZE, SIZE, SIZE),
		Y = V(0, 1, 0);
	let was = 0,
		rang = 9,
		clock = 0,
		swing = 0,
		lastX = 0;
	const self = {
		root,
		casters,
		arm: 0,
		pull: 0,
		/** Where he holds it, where the string is, and which way it points: as he stands, before he is turned or moved. */
		grip: L,
		nock: mid,
		dir: d,
		/** `left` and `right` are his hands' matrices; `arm` how much of it is there, `pull` how far it is drawn, `aim` whether it follows the string hand. */
		set(left, right, { arm, pull, aim, t }) {
			self.arm = arm;
			self.pull = pull;
			root.visible = body.visible = arm > 0.03;
			on.value = Math.min(1, arm * 1.05);
			if (!root.visible) {
				tail.visible = false;
				return;
			}
			const dt = Math.max(0, Math.min(0.05, t - clock));
			clock = t;
			if (was > 0.5 && pull < 0.3) rang = 0;
			rang += dt;
			was = pull;
			hum.value = Math.max(pull * pull, Math.exp(-rang * 7));
			L.set(0.075, -0.012, 0).applyMatrix4(left);
			R.set(-0.1, -0.02, 0.01).applyMatrix4(right);
			q.setFromRotationMatrix(left);
			d.set(1, 0, 0).applyQuaternion(q);
			up.set(0, 0, 1).applyQuaternion(q).lerp(Y, aim * 0.85);
			to.copy(L).sub(R).normalize();
			d.lerp(to, aim).normalize();
			up.addScaledVector(d, -up.dot(d)).normalize();
			side.crossVectors(up, d);
			body.matrix.makeBasis(side, up, d).scale(s3).setPosition(L);
			tips.forEach((p, i) => p.copy(L).addScaledVector(up, (i ? -1 : 1) * TIP[0] * SIZE).addScaledVector(d, TIP[1] * SIZE));
			// let go, the string sings
			mid.copy(tips[0]).add(tips[1]).multiplyScalar(0.5).lerp(R, pull);
			if (rang < 0.5) mid.addScaledVector(d, Math.sin(rang * 95) * 0.045 * Math.exp(-rang * 11));
			cords.forEach((c, i) => {
				to.copy(tips[i]).sub(mid);
				const l = to.length() * Math.min(1, on.value * 1.1);
				c.scale.set(0.0032, l, 0.0032);
				c.quaternion.setFromUnitVectors(Y, to.normalize());
				c.position.copy(mid).addScaledVector(to, l / 2);
			});
			// the tassel hangs, and lags behind
			swing += (Math.max(-1, Math.min(1, (tips[1].x - lastX) * -14)) - swing) * 0.16;
			lastX = tips[1].x;
			tail.position.copy(tips[1]);
			tail.rotation.set(Math.sin(t * 2.3) * 0.1, 0, swing + Math.sin(t * 1.7) * 0.08);
			tail.visible = on.value > 0.9;
		}
	};
	return self;
}
