import * as T from 'three';
import { acts, fall, loose, rise, spent } from './acts.js';
import { makeBow } from './bow.js';
import { Kit } from './kit.js';

// Willy. Body: a CC0 VRoid sample model, recoloured. Moves: CC0 clips. Glasses, pack and paper glider are built here; the bow is in bow.js.
const heroGLSL = `
float ramp(float d, float s){ return smoothstep(-.03, .05, d) * s; }
vec3 cel(vec3 c, vec3 N, vec3 w, float kind, float sh){ vec3 v = normalize(uEye - w); float l = ramp(dot(N, uSun), sh); vec3 dark = kind > .5 && kind < 1.5 || kind > 2.5 ? vec3(.88,.69,.70) : vec3(.60,.60,.82); vec3 q = mix(c*dark, c*vec3(1.10,1.05,.97), l); float r = 1. - max(dot(N, v), 0.); q += (c*.5 + .12) * vec3(1.,.93,.78) * smoothstep(.62, .74, r) * (.25 + .75*l) * (kind > 2.5 ? .25 : .8); return q; }`;
export function makeHero(bytes, atlas, SM) {
	const dv = new DataView(bytes),
		L = dv.getUint32(0, true),
		meta = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, L))),
		base = 4 + L,
		view = (A, k) => new A(bytes, base + meta[k][0], meta[k][1]),
		nb = meta.bones.length,
		ix = Object.fromEntries(meta.bones.map((b, i) => [b, i]));
	const attr = (g, name, A, k, n, norm) => g.setAttribute(name, new T.BufferAttribute(view(A, k), n, norm));
	const pad = (k) => {
		const a = new Float32Array(meta.n * 3),
			s = view(Int16Array, k);
		for (let i = 0; i < s.length; i++) a[i] = s[i] / 3e5;
		return new T.BufferAttribute(a, 3);
	};
	const geo = (idx) => {
			const g = new T.BufferGeometry();
			attr(g, 'position', Float32Array, 'P', 3);
			attr(g, 'uv', Uint16Array, 'U', 2, true);
			attr(g, 'nrm', Int8Array, 'N', 4, true);
			attr(g, 'sj', Uint8Array, 'J', 4);
			attr(g, 'sw', Uint8Array, 'W', 4, true);
			attr(g, 'kd', Uint8Array, 'K', 1);
			g.setAttribute('m1', mo[0]);
			g.setAttribute('m2', mo[1]);
			g.setIndex(new T.BufferAttribute(view(Uint16Array, idx), 1));
			return g;
		},
		mo = [pad('M1'), pad('M2')];
	const g0 = geo('I0'),
		g1 = geo('I1'),
		root = new T.Group(),
		bm = [...Array(nb)].map(() => new T.Matrix4()),
		world = [...Array(nb)].map(() => new T.Matrix4());
	const H = meta.pos[ix.head],
		u = { uB: { value: bm }, uM: { value: new T.Vector2() }, map: { value: atlas } };
	const VS = `uniform mat4 uB[${nb}]; uniform vec2 uM; in vec4 nrm, sj, sw; in float kd; in vec3 m1, m2; out vec3 w, n; out vec2 q; out float k; void main(){ vec3 p = position + m1*uM.x + m2*uM.y; k = kd; q = uv; vec3 N0 = kd > 2.5 && kd < 3.5 ? normalize(mix(normalize(nrm.xyz), normalize(p - vec3(${H[0]}, ${H[1] + 0.07}, ${H[2] - 0.06})) * vec3(1.,.45,1.), .75)) : normalize(nrm.xyz); mat4 S = uB[int(sj.x)]*sw.x + uB[int(sj.y)]*sw.y + uB[int(sj.z)]*sw.z + uB[int(sj.w)]*sw.w; vec4 a = modelMatrix * S * vec4(p, 1.); n = mat3(modelMatrix) * mat3(S) * N0; w = a.xyz; `;
	const end = 'gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
		TEX = 'uniform sampler2D map; in vec3 w, n; in vec2 q; in float k; ';
	const body = SM(
		VS + end,
		heroGLSL +
			TEX +
			'void main(){ vec4 t = texture(map, q); if (t.a < .5) discard; vec3 N = normalize(n); if (!gl_FrontFacing && k < .5) N = -N; float sh = heroSun(w, N); vec3 c = k > 3.5 ? t.rgb * mix(vec3(.80,.72,.80), vec3(1.02), sh*.7+.3) : cel(t.rgb, N, w, k, sh); O = vec4(air(c, w), 1.); }',
		{ side: T.DoubleSide, u }
	);
	const over = SM(VS + end, TEX + 'void main(){ vec4 t = texture(map, q); O = vec4(air(t.rgb, w), t.a); }', {
		side: T.DoubleSide,
		transparent: true,
		depthWrite: false,
		polygonOffset: true,
		polygonOffsetFactor: -2,
		polygonOffsetUnits: -2,
		u
	});
	const ink = SM(
		VS +
			`float d = length(w - uEye); w += normalize(n) * clamp(d * .0011, .0006, .012) * (k > 3.5 ? -1. : k > 2.5 ? .7 : 1.); vec4 z = projectionMatrix * viewMatrix * vec4(w, 1.); z.z += .00004 * z.w; gl_Position = z; }`,
		TEX +
			'void main(){ vec4 t = texture(map, q); if (t.a < .5) discard; O = vec4(t.rgb * (k > .5 && k < 1.5 || k > 2.5 ? vec3(.52,.27,.24) : vec3(.26,.24,.36)), 1.); }',
		{ side: T.BackSide, u }
	);
	const add = (g, m, o = 0) => {
		const q = new T.Mesh(g, m);
		q.frustumCulled = false;
		q.renderOrder = o;
		root.add(q);
		return q;
	};
	const cast = SM(VS + end, 'uniform sampler2D map; in vec2 q; void main(){ if (texture(map, q).a < .5) discard; O = vec4(1.); }', {
			side: T.DoubleSide,
			u
		}),
		casters = [];
	casters.push([add(g0, body, 1), cast]);
	add(g0, ink, 2);
	add(g1, over, 3);

	// hard parts carried by one bone
	const RV =
			'in vec3 color; in float kd; out vec3 w, n, c; out float k; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; n = mat3(modelMatrix) * normal; c = color; k = kd; ',
		RF =
			heroGLSL +
			'in vec3 w, n, c; in float k; void main(){ vec3 N = normalize(n); if (!gl_FrontFacing) N = -N; vec3 v = normalize(uEye - w); vec3 q = cel(c, N, w, 0., heroSun(w, N)); if (k > .5) q += vec3(1.,.96,.85) * smoothstep(.93, .96, dot(N, normalize(v + uSun))) * .8; O = vec4(air(q, w), 1.); }';
	const hard = SM(RV + end, RF, { side: T.DoubleSide }),
		hardInk = SM(
			RV + 'w += normalize(n) * clamp(length(w - uEye) * .0011, .0004, .012); ' + end,
			'in vec3 c; void main(){ O = vec4(c * vec3(.32,.24,.32), 1.); }',
			{ side: T.BackSide }
		),
		hardCast = SM(RV + end, 'void main(){ O = vec4(1.); }', { side: T.DoubleSide });
	const rig = (bone, f, ol = 1) => {
			const b = new Kit();
			f(b);
			const g = b.geo(),
				h = new T.Group();
			h.matrixAutoUpdate = false;
			h.userData.bone = ix[bone];
			root.add(h);
			[[hard, 1], ol && [hardInk, 2]].filter(Boolean).forEach(([m, o]) => {
				const q = new T.Mesh(g, m);
				q.frustumCulled = false;
				q.renderOrder = o;
				h.add(q);
				if (o === 1) casters.push([q, hardCast]);
			});
			parts.push(h);
			return h;
		},
		parts = [];
	const V = (x, y, z) => new T.Vector3(x, y, z),
		tube = (p, r, n = 24, s = 8, close = false) =>
			new T.TubeGeometry(
				new T.CatmullRomCurve3(
					p.map((a) => V(...a)),
					close
				),
				n,
				r,
				s,
				close
			);
	const puff = (w, h, d, e = 3.4) => {
		const g = new T.SphereGeometry(1, 36, 26),
			P = g.attributes.position;
		for (let i = 0; i < P.count; i++) {
			const a = [P.getX(i), P.getY(i), P.getZ(i)],
				k = Math.pow(
					a.reduce((s, v) => s + Math.abs(v) ** e, 0),
					-1 / e
				);
			P.setXYZ(i, (a[0] * k * w) / 2, (a[1] * k * h) / 2, (a[2] * k * d) / 2);
		}
		g.computeVertexNormals();
		return g;
	};
	const ey = meta.pos[ix.leftEye],
		B = meta.pos[ix.upperChest];
	rig(
		'head',
		(b) => {
			const y = ey[1] - 0.003,
				z = 0.1215;
			[-1, 1].forEach((s) => {
				const r = [...Array(28)].map((_, i) => {
					const a = (i / 28) * 6.2832,
						x = Math.cos(a) * 0.0285,
						yy = Math.sin(a) * 0.0265;
					return [s * 0.036 + x, y + yy, z - Math.max(0, Math.abs(s * 0.036 + x) - 0.025) * 0.42];
				});
				b.add(tube(r, 0.0021, 56, 8, true), '#17181f', { k: 1 });
				b.add(
					tube(
						[
							[s * 0.064, y + 0.008, z - 0.016],
							[s * 0.078, y + 0.011, z - 0.05],
							[s * 0.081, y + 0.008, z - 0.1],
							[s * 0.08, y - 0.006, z - 0.135]
						],
						0.0018,
						20,
						6
					),
					'#17181f',
					{ k: 1 }
				);
			});
			b.add(
				tube(
					[
						[-0.0085, y + 0.006, z - 0.001],
						[0, y + 0.0095, z + 0.002],
						[0.0085, y + 0.006, z - 0.001]
					],
					0.0018,
					10,
					6
				),
				'#17181f',
				{ k: 1 }
			);
		},
		0
	);
	rig('upperChest', (b) => {
		const y = B[1] - 0.03,
			z = -0.205;
		b.add(puff(0.27, 0.36, 0.145), '#e6a23f', { p: [0, y, z] })
			.add(puff(0.2, 0.16, 0.07), '#d58d2d', { p: [0, y - 0.075, z - 0.075] })
			.add(puff(0.262, 0.13, 0.152), '#8a4f35', { p: [0, y + 0.125, z - 0.004] });
		[-0.06, 0.06].forEach((x) => {
			b.add(new T.BoxGeometry(0.018, 0.13, 0.008), '#6d3b2a', { p: [x, y + 0.045, z - 0.08] }).add(
				new T.TorusGeometry(0.0125, 0.003, 8, 16),
				'#f3d58a',
				{ p: [x, y + 0.005, z - 0.087], k: 1 }
			);
		});
		b.add(new T.CylinderGeometry(0.052, 0.052, 0.29, 26), '#f7eed8', { p: [0, y - 0.225, z + 0.005], r: [0, 0, 1.5708] });
		[-1, 1].forEach((s) =>
			b
				.add(new T.TorusGeometry(0.0535, 0.006, 8, 28), '#e2543f', { p: [s * 0.085, y - 0.225, z + 0.005], r: [0, 1.5708, 0] })
				.add(new T.CircleGeometry(0.034, 22), '#e2cfa5', { p: [s * 0.1452, y - 0.225, z + 0.005], r: [0, s * 1.5708, 0] })
		);
		b.add(
			tube(
				[
					[-0.03, y + 0.175, z + 0.03],
					[-0.025, y + 0.215, z + 0.03],
					[0.025, y + 0.215, z + 0.03],
					[0.03, y + 0.175, z + 0.03]
				],
				0.006,
				16,
				8
			),
			'#6d3b2a'
		);
		b.add(new T.BoxGeometry(0.034, 0.05, 0.006), '#e2543f', { p: [0.1, y - 0.02, z - 0.088], r: [0, 0, 0.12] });
		[-1, 1].forEach((s) => {
			const c = new T.CatmullRomCurve3(
					[
						[s * 0.075, y + 0.13, z + 0.07],
						[s * 0.085, y + 0.195, -0.07],
						[s * 0.092, y + 0.185, 0.02],
						[s * 0.098, y + 0.1, 0.098],
						[s * 0.108, y - 0.02, 0.112],
						[s * 0.135, y - 0.12, 0.07],
						[s * 0.14, y - 0.15, -0.04],
						[s * 0.1, y - 0.14, z + 0.06]
					].map((a) => V(...a))
				);
			const g = new T.TubeGeometry(c, 44, 0.0165, 8);
			b.add(g, '#7a4632');
		});
	});
	const bow = makeBow({ SM, cel: heroGLSL });
	root.add(bow.root);
	casters.push(...bow.casters);

	// paper glider with an airmail edge
	const wing = new T.Group();
	root.add(wing);
	{
		const b = new Kit(),
			tri = (p, c, o) => {
				const g = new T.BufferGeometry();
				g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3));
				g.computeVertexNormals();
				b.add(g, c, o);
			},
			at = (a, c, t) => a.map((v, i) => v + (c[i] - v) * t);
		[-1, 1].forEach((s) => {
			const nose = [0, 0.02, 1.25],
				keel = [0, -0.26, -0.8],
				inn = [s * 0.14, 0.1, -0.95],
				tip = [s * 1.7, 0.27, -1.0],
				crease = [s * 0.62, 0.2, -1.02];
			tri([nose, inn, crease], '#fffdf6');
			tri([nose, crease, tip], '#f4f1ea');
			tri([nose, inn, keel], '#dfe5ee');
			const n = 26;
			for (let i = 0; i < n; i++) {
				const a = at(nose, tip, 0.04 + (i / n) * 0.96),
					c = at(nose, tip, 0.04 + ((i + 0.55) / n) * 0.96),
					a2 = at(nose, crease, 0.04 + (i / n) * 0.96),
					c2 = at(nose, crease, 0.04 + ((i + 0.55) / n) * 0.96),
					f = 0.05 + 0.05 * (1 - i / n),
					up = (p) => [p[0], p[1] + 0.006, p[2]];
				tri([up(a), up(c), up(at(c, c2, f)), up(a), up(at(c, c2, f)), up(at(a, a2, f))], i % 2 ? '#d94a3d' : '#33608f');
				tri(
					[a, c, at(c, c2, f), a, at(c, c2, f), at(a, a2, f)].map((p) => [p[0], p[1] - 0.006, p[2]]),
					i % 2 ? '#d94a3d' : '#33608f'
				);
			}
		});
		b.add(new T.CylinderGeometry(0.014, 0.014, 0.52, 10), '#9a6a45', { p: [0, -0.27, -0.12], r: [0, 0, 1.5708] });
		[-1, 1].forEach((s) =>
			b.add(
				tube(
					[
						[s * 0.22, -0.27, -0.12],
						[s * 0.3, 0.1, -0.3]
					],
					0.006,
					6,
					6
				),
				'#9a6a45'
			)
		);
		const g = b.geo();
		[
			[hard, 1],
			[hardInk, 2]
		].forEach(([m, o]) => {
			const q = new T.Mesh(g, m);
			q.frustumCulled = false;
			q.renderOrder = o;
			wing.add(q);
			if (o === 1) casters.push([q, hardCast]);
		});
	}

	// pose: blend clips bone by bone, then lay the glide pose on top
	const clips = Object.fromEntries(
		Object.entries(meta.clips).map(([k, c]) => [k, { T: c.T, n: c.n, q: view(Int16Array, 'q_' + k), h: view(Float32Array, 'h_' + k) }])
	);
	const Q = new T.Quaternion(),
		Q2 = new T.Quaternion(),
		Q3 = new T.Quaternion(),
		E = new T.Euler(),
		M = new T.Matrix4(),
		one = V(1, 1, 1),
		P = V(0, 0, 0),
		hip = V(0, 0, 0),
		loc = new T.Matrix4();
	const samp = (c, t, i, q) => {
		const f = ((((t / c.T) % 1) + 1) % 1) * c.n,
			a = f | 0,
			b = (a + 1) % c.n,
			o = i * 4,
			A = a * nb * 4 + o,
			B2 = b * nb * 4 + o;
		q.set(c.q[A], c.q[A + 1], c.q[A + 2], c.q[A + 3]).normalize();
		Q3.set(c.q[B2], c.q[B2 + 1], c.q[B2 + 2], c.q[B2 + 3]).normalize();
		q.slerp(Q3, f - a);
		return q;
	};
	const hipAt = (c, t, v) => {
		const f = (((((t / c.T) % 1) + 1) % 1) * c.n) | 0;
		return v.set(c.h[f * 3], c.h[f * 3 + 1], c.h[f * 3 + 2]);
	};
	const S = (x, y, z) => [x, y, z],
		glide = {
			hips: S(0.42, 0, 0),
			spine: S(-0.12, 0, 0),
			chest: S(-0.1, 0, 0),
			neck: S(-0.12, 0, 0),
			head: S(-0.15, 0, 0),
			leftUpperArm: S(0, -0.35, 1.12),
			rightUpperArm: S(0, 0.35, -1.12),
			leftLowerArm: S(0, -0.1, 0.32),
			rightLowerArm: S(0, 0.1, -0.32),
			leftUpperLeg: S(0.12, 0, 0.03),
			rightUpperLeg: S(-0.12, 0, -0.03),
			leftLowerLeg: S(0.35, 0, 0),
			rightLowerLeg: S(0.7, 0, 0),
			leftFoot: S(0.45, 0, 0),
			rightFoot: S(0.5, 0, 0)
		},
		fist = /(Index|Middle|Ring|Little)(Proximal|Intermediate|Distal)/;
	/** A set of bones in a pose: his own, or one of his doubles'. */
	const frame = (bones, places) => ({
		bones,
		places,
		// what is on show, and what was when the act changed: one flows into the other
		now: places.map(() => new T.Quaternion()),
		old: places.map(() => new T.Quaternion()),
		act: null,
		actT: 0,
		t: 0,
		blend: 1,
		hip: 0,
		hipOld: 0
	});
	const his = frame(bm, world);
	let blink = 0;
	const hw = V(0, 0, 0),
		QA = new T.Quaternion(),
		QB = new T.Quaternion(),
		QR = new T.Quaternion(),
		SHARE = { spine: 0.3, chest: 0.4, upperChest: 0.3 };
	/** Between which two of an act's poses he is, and how far. */
	const beat = (keys, t) => {
		let i = 0;
		while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
		const [a, b] = [keys[i], keys[i + 1]],
			f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
		const e = b[2]?.e;
		return [a, b, e === 1 ? f * f * (3 - 2 * f) : e === 2 ? f : e === 3 ? f * f : 1 - (1 - f) ** 2.2];
	};
	const between = ([a, b, f], k) => (a[2]?.[k] ?? 0) * (1 - f) + (b[2]?.[k] ?? 0) * f;
	/** How an act moves the whole of him: round, over, and off the ground. */
	const sway = (name, t) => {
		if (!acts[name]) return [0, 0, 0];
		const now = beat(acts[name], t);
		return ['turn', 'pitch', 'up'].map((k) => between(now, k));
	};
	/** Works out where every bone of `me` is. */
	const solve = (o, me) => {
		const { t, ph, run, move, air, fly, look = 0 } = o,
			mv = Math.max(0, Math.min(1, move));
		hipAt(clips.idle, t, hip).multiplyScalar(1 - mv);
		hipAt(clips.run, ph * clips.run.T, P);
		hip.addScaledVector(P, mv * run);
		hipAt(clips.walk, ph * clips.walk.T, P);
		hip.addScaledVector(P, mv * (1 - run));
		hip.multiplyScalar(1 - air);
		const climb = Math.max(0, Math.min(1, (3.5 - (o.vy ?? 0)) / 7)),
			legs = loose.has(o.act) ? 1 - mv : 1,
			worn = (o.worn ?? 0) * (1 - mv) * (1 - air) * (1 - o.cast);
		if (worn) hip.y -= worn * (0.075 + 0.012 * Math.sin(t * 5));
		const act = o.cast > 0.01 && acts[o.act] && beat(acts[o.act], o.actT);
		const pull = act ? between(act, 'pull') * o.cast : 0,
			aim = act ? between(act, 'aim') : 0,
			// his fingers hold the string until it goes
			hooked = Math.max(pull * 3, o.actT < 0.25 ? 1 : 0);
		if (act) hip.y += o.cast * legs * between(act, 'hip');
		// from one act to the next without a jump, wherever he was in the last one
		const name = act ? o.act : null;
		if (name !== me.act || (act && o.actT < me.actT)) {
			me.blend = 0;
			me.hipOld = me.hip;
			for (let i = 0; i < nb; i++) me.old[i].copy(me.now[i]);
		}
		me.blend = Math.min(1, me.blend + (t > me.t ? Math.min(0.05, t - me.t) : 0.016) / (/^(flinch|knock)/.test(name) ? 0.05 : 0.13));
		me.act = name;
		me.actT = o.actT;
		me.t = t;
		const flow = me.blend * me.blend * (3 - 2 * me.blend);
		me.hip = hip.y += (me.hipOld - hip.y) * (1 - flow) * (air > 0.5 ? 0 : 1);
		for (let i = 0; i < nb; i++) {
			const n = meta.bones[i];
			samp(clips.idle, t, i, Q);
			if (mv > 0.001) {
				samp(clips.walk, ph * clips.walk.T, i, Q2);
				if (run > 0.001) {
					samp(clips.run, ph * clips.run.T, i, QR);
					Q2.slerp(QR, run);
				}
				Q.slerp(Q2, mv);
			}
			if (o.wave > 0.01 && /^right(Shoulder|UpperArm|LowerArm|Hand)$/.test(n)) {
				samp(clips.wave, t, i, Q2);
				Q.slerp(Q2, o.wave);
			}
			if (air > 0.001) {
				const g = glide[n] ?? rise[n];
				if (g) {
					// climbing, falling, and under the wing
					QA.identity();
					QB.identity();
					if (rise[n]) QA.setFromEuler(E.set(...rise[n]));
					if (fall[n]) QB.setFromEuler(E.set(...fall[n]));
					QA.slerp(QB, climb);
					QB.identity();
					if (glide[n]) QB.setFromEuler(E.set(...glide[n]));
					QA.slerp(QB, fly);
					if (/Leg|Foot|LowerArm/.test(n)) QA.multiply(QB.setFromEuler(E.set(Math.sin(t * (fly > 0.5 ? 2.1 : 7) + i) * 0.06, 0, 0)));
					Q.slerp(QA, air);
				}
			}
			if (act && (act[0][1][n] || act[1][1][n])) {
				const a = act[0][1][n],
					b = act[1][1][n];
				QA.identity();
				QB.identity();
				if (a) QA.setFromEuler(E.set(...a));
				if (b) QB.setFromEuler(E.set(...b));
				Q.slerp(QA.slerp(QB, act[2]), o.cast * (/Leg|Foot/.test(n) ? legs : 1));
			}
			// his legs go one way, and he shoots another
			if (o.twist && SHARE[n]) Q.premultiply(Q2.setFromEuler(E.set(0, o.twist * SHARE[n], 0)));
			if (worn && spent[n]) {
				E.set(...spent[n]);
				if (n === 'chest') E.x += Math.sin(t * 5) * 0.05;
				Q.slerp(Q2.setFromEuler(E), worn);
			}
			const m = n.match(fist);
			if (m) {
				const s = n[0] === 'l' ? 1 : -1;
				E.set(0, 0, -s * (o.armed > 0.3 && n[0] === 'l' ? 1.1 : o.armed > 0.3 && aim > 0.5 ? 0.25 + 0.65 * Math.min(1, hooked) : (0.25 + 0.75 * fly) * (1 - 0.8 * (o.cast || 0))) * (m[2] === 'Proximal' ? 0.7 : 0.8));
				Q.setFromEuler(E);
			}
			if (flow < 1) Q.slerpQuaternions(me.old[i], Q2.copy(Q), flow);
			me.now[i].copy(Q);
			if (n === 'head' || n === 'neck') {
				E.set(0, look * 0.5, 0);
				Q.multiply(Q2.setFromEuler(E));
			}
			const p = meta.par[i],
				a = meta.pos[i],
				b = p < 0 ? [0, 0, 0] : meta.pos[p];
			P.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
			if (p < 0) P.add(hip);
			loc.compose(P, Q, one);
			if (p < 0) me.places[i].copy(loc);
			else me.places[i].multiplyMatrices(me.places[p], loc);
			me.bones[i].copy(me.places[i]).multiply(M.makeTranslation(-a[0], -a[1], -a[2]));
		}
		return { arm: o.armed ?? 0, pull, aim, t };
	};
	const pose = (o) => {
		const { t, fly, smile = 0 } = o;
		bow.set(world[ix.leftHand], world[ix.rightHand], solve(o, his));
		parts.forEach((h) => {
			h.matrix.copy(bm[h.userData.bone]);
		});
		const c = t % 4.3;
		blink = c < 0.16 ? Math.sin((c / 0.16) * Math.PI) : 0;
		// his eyes screw shut when it hurts
		u.uM.value.set(Math.max(blink, o.pain ?? 0), smile * (1 - (o.pain ?? 0)));
		wing.visible = fly > 0.12;
		if (wing.visible) {
			P.setFromMatrixPosition(world[ix.leftHand]);
			hw.setFromMatrixPosition(world[ix.rightHand]).add(P).multiplyScalar(0.5);
			wing.position.set(0, Math.max(hw.y + 0.29, 2.0 + (1 - fly) * 0.7), hw.z + 0.16);
			wing.scale.setScalar(fly * fly);
			wing.rotation.set(0.2 + Math.sin(t * 1.9) * 0.02, 0, Math.sin(t * 1.3) * 0.03);
		}
		root.updateMatrixWorld(true);
	};
	/** A double of light, with a bow of its own. */
	const shade = () => {
		const me = frame(bm.map(() => new T.Matrix4()), world.map(() => new T.Matrix4())),
			on = { value: 0 },
			m = new T.Group(),
			its = makeBow({ SM, cel: heroGLSL, light: true }),
			skin = new T.Mesh(
				g0,
				SM(VS + end, TEX + 'uniform float on; void main(){ if (texture(map, q).a < .5) discard; float y = w.y*3.1 + vn(w.xz*5. + vec2(0., w.y*2. - uT*1.6))*1.6, band = smoothstep(.62, .98, sin(y*2.4 - uT*5.)*.5 + .5); float fade = vn(w.xy*9. + w.z*7.); if (fade > on*1.25) discard; float r = pow(1. - abs(dot(normalize(n), normalize(uEye - w))), 1.6), edge = smoothstep(.16, 0., on*1.25 - fade)*step(on, .99); vec3 t = texture(map, q).rgb; float l = dot(t, vec3(.3, .59, .11)); O = vec4((mix(vec3(.05,.50,.56), vec3(.42,.98,.90), l*.8 + band*.25) * (.55 + band*.25) + vec3(.62,1.,.95)*(r*.95 + edge*.9)), .84); }', {
					side: T.FrontSide,
					transparent: true,
					blending: T.CustomBlending,
					blendSrc: T.OneFactor,
					blendDst: T.OneMinusSrcAlphaFactor,
					u: { uB: { value: me.bones }, uM: { value: new T.Vector2() }, map: { value: atlas }, on }
				})
			);
		skin.frustumCulled = false;
		skin.renderOrder = 7;
		m.add(skin, its.root);
		m.visible = false;
		return { m, on, bow: its, pose: (o) => its.set(me.places[ix.leftHand], me.places[ix.rightHand], solve(o, me)) };
	};
	const spot = V();
	/** Where one of his bones is in the world. */
	const where = (bone) => spot.setFromMatrixPosition(world[ix[bone]]).applyMatrix4(root.matrixWorld).toArray();
	return { root, pose, sway, casters, meta, bow, shade, where, bones: { upperChest: bm[ix.upperChest] } };
}
