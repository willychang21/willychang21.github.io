import * as T from 'three';
import { Kit } from './kit.js';

// Willy. Body: a CC0 VRoid sample model, recoloured. Moves: CC0 clips. Glasses, pack and paper glider are built here.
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
	// the sword: its guard is a pair of braces, its blade is light
	const sword = new T.Group(),
		edge = { on: { value: 0 } };
	{
		const b = new Kit(),
			brace = (e) =>
				tube(
					[
						[e * 0.02, 0, 0],
						[e * 0.06, 0.004, 0],
						[e * 0.085, 0.03, 0],
						[e * 0.088, 0.07, 0],
						[e * 0.125, 0.09, 0],
						[e * 0.088, 0.11, 0],
						[e * 0.085, 0.16, 0],
						[e * 0.05, 0.19, 0]
					],
					0.0105,
					40,
					8
				);
		b.add(new T.CylinderGeometry(0.013, 0.016, 0.2, 12), '#2c3350', { p: [0, -0.09, 0] })
			.add(new T.OctahedronGeometry(0.03), '#58e6ff', { p: [0, -0.21, 0], k: 1 })
			.add(new T.TorusGeometry(0.017, 0.006, 8, 16), '#f3d58a', { p: [0, -0.17, 0], r: [1.5708, 0, 0], k: 1 })
			.add(new T.OctahedronGeometry(0.036), '#ffe39a', { p: [0, 0.02, 0], s: [1.2, 1, 0.8], k: 1 });
		[-1, 1].forEach((e) => b.add(brace(e), '#f3d58a', { k: 1 }));
		const g = b.geo();
		[
			[hard, 1],
			[hardInk, 2]
		].forEach(([m, o]) => {
			const q = new T.Mesh(g, m);
			q.renderOrder = o;
			sword.add(q);
			if (o === 1) casters.push([q, hardCast]);
		});
		// six flat sides, so that it catches the light like cut glass
		const outline = [[0.03, 0.05], [0.043, 0.2], [0.036, 0.75], [0.046, 0.92], [0, 1.18]],
			f = [];
		for (let i = 0; i < outline.length - 1; i++) {
			const [w0, y0] = outline[i],
				[w1, y1] = outline[i + 1];
			[-1, 1].forEach((z) =>
				[-1, 1].forEach((x) => {
					const A = [0, y0, z * 0.011],
						B = [x * w0, y0, 0],
						C = [0, y1, z * 0.011 * (w1 ? 1 : 0)],
						D = [x * w1, y1, 0];
					f.push(...A, ...B, ...D, ...A, ...D, ...C);
				})
			);
		}
		const bg = new T.BufferGeometry();
		bg.setAttribute('position', new T.Float32BufferAttribute(f, 3));
		sword.add(
			new T.Mesh(
				bg,
				SM(
					'out vec3 w, l; void main(){ l = position; vec4 h = modelMatrix * vec4(position, 1.); w = h.xyz; gl_Position = projectionMatrix * viewMatrix * h; }',
					'uniform float on; in vec3 w, l; void main(){ if (l.y > .05 + on*1.2) discard; vec3 n = normalize(cross(dFdx(w), dFdy(w))), e = normalize(uEye - w); float f = 1. - abs(dot(n, e)), run = smoothstep(.75, 1., sin(l.y*9. - uT*6.)*.5 + .5); float side = smoothstep(.012, .04, abs(l.x)); O = vec4(mix(vec3(.10,.55,.95), vec3(.86,.99,1.), clamp(f*.6 + side*.55 + run*.5, 0., 1.))*1.35 + exp(-abs(l.y - .05 - on*1.2)*24.)*2., 1.); }',
					{ side: T.DoubleSide, u: edge }
				)
			)
		);
		sword.children.forEach((q) => (q.frustumCulled = false));
		const hold = new T.Group(),
			hp = meta.pos[ix.rightHand];
		hold.matrixAutoUpdate = false;
		hold.userData.bone = ix.rightHand;
		sword.position.set(hp[0] - 0.075, hp[1] - 0.022, hp[2] + 0.02);
		// along the thumb, leaning out from the arm
		sword.quaternion.setFromUnitVectors(V(0, 1, 0), V(-0.55, 0, 0.83).normalize());
		hold.add(sword);
		root.add(hold);
		parts.push(hold);
	}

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
		// what he does when he strikes or uses a skill: [seconds, bones, { turn, hip }], one after the other
		deep = { leftUpperLeg: S(-0.75, 0, 0.12), leftLowerLeg: S(0.75, 0, 0), rightUpperLeg: S(0.55, 0, -0.1), rightLowerLeg: S(0.4, 0, 0), rightFoot: S(0.3, 0, 0) },
		acts = {
			cut1: [
				[0, { chest: S(0, -0.6, 0), spine: S(0, -0.35, 0), rightUpperArm: S(0, -0.35, -0.75), rightLowerArm: S(0, 0.9, 0), leftUpperArm: S(0, -0.5, -0.8), leftLowerArm: S(0, -0.8, 0), ...deep }],
				[0.16, { chest: S(0.12, 0.6, 0), spine: S(0.1, 0.4, 0), rightUpperArm: S(0, 1.75, 0.55), rightLowerArm: S(0, 0.25, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.6, 0), ...deep }, { hip: -0.13 }],
				[0.42, { chest: S(0.12, 0.7, 0), spine: S(0.1, 0.45, 0), rightUpperArm: S(0, 1.95, 0.7), rightLowerArm: S(0, 0.35, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.6, 0), ...deep }, { hip: -0.13 }]
			],
			cut2: [
				[0, { chest: S(0.12, 0.7, 0), spine: S(0.1, 0.45, 0), rightUpperArm: S(0, 1.95, 0.5), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.6, 0), ...deep }, { hip: -0.13 }],
				[0.16, { chest: S(0, -0.65, 0), spine: S(0, -0.4, 0), rightUpperArm: S(0, 0.2, -0.45), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -0.9, -0.5), leftLowerArm: S(0, -0.9, 0), rightUpperLeg: S(-0.7, 0, -0.1), rightLowerLeg: S(0.7, 0, 0), leftUpperLeg: S(0.5, 0, 0.1), leftLowerLeg: S(0.4, 0, 0) }, { hip: -0.12 }],
				[0.42, { chest: S(0, -0.75, 0), spine: S(0, -0.45, 0), rightUpperArm: S(0, 0, -0.55), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -0.9, -0.5), leftLowerArm: S(0, -0.9, 0), rightUpperLeg: S(-0.7, 0, -0.1), rightLowerLeg: S(0.7, 0, 0), leftUpperLeg: S(0.5, 0, 0.1), leftLowerLeg: S(0.4, 0, 0) }, { hip: -0.12 }]
			],
			cut3: [
				[0, { chest: S(0.1, -0.5, 0), rightUpperArm: S(0, 0.2, 0.1), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.2, -0.3), leftLowerArm: S(0, -0.3, 0), ...deep }, { hip: -0.16, turn: -0.4 }],
				[0.36, { chest: S(0.14, 0.4, 0), rightUpperArm: S(0, 0.7, 0.1), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.2, -0.2), leftLowerArm: S(0, -0.3, 0), ...deep }, { hip: -0.2, turn: 6.28319 }],
				[0.55, { chest: S(0.14, 0.5, 0), rightUpperArm: S(0, 0.9, 0.2), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.2, -0.3), leftLowerArm: S(0, -0.3, 0), ...deep }, { hip: -0.2, turn: 6.28319 }]
			],
			cut4: [
				[0, { chest: S(-0.2, -0.3, 0), rightUpperArm: S(0, 0.2, -0.9), rightLowerArm: S(0, 0.7, -0.4), leftUpperArm: S(0, -0.4, 0.9), leftLowerArm: S(0, -0.7, 0.4), leftUpperLeg: S(-0.8, 0, 0), leftLowerLeg: S(1.2, 0, 0), rightLowerLeg: S(0.5, 0, 0) }, { hip: 0.1 }],
				[0.2, { chest: S(-0.35, -0.2, 0), spine: S(-0.15, 0, 0), rightUpperArm: S(0, 0.1, -1.25), rightLowerArm: S(0, 0.9, -0.3), leftUpperArm: S(0, -0.1, 1.2), leftLowerArm: S(0, -0.9, 0.3), leftUpperLeg: S(-1, 0, 0), leftLowerLeg: S(1.4, 0, 0), rightUpperLeg: S(0.2, 0, 0), rightLowerLeg: S(0.9, 0, 0) }, { hip: 0.42 }],
				[0.3, { chest: S(0.5, 0.2, 0), spine: S(0.35, 0, 0), rightUpperArm: S(0, 1.45, 0.75), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -1.35, -0.75), leftLowerArm: S(0, -0.3, 0), leftUpperLeg: S(-1.15, 0, 0.1), leftLowerLeg: S(1.25, 0, 0), rightUpperLeg: S(0.5, 0, -0.1), rightLowerLeg: S(1, 0, 0), rightFoot: S(0.4, 0, 0) }, { hip: -0.36 }],
				[0.8, { chest: S(0.5, 0.2, 0), spine: S(0.35, 0, 0), rightUpperArm: S(0, 1.45, 0.85), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -1.3, -0.8), leftLowerArm: S(0, -0.3, 0), leftUpperLeg: S(-1.15, 0, 0.1), leftLowerLeg: S(1.25, 0, 0), rightUpperLeg: S(0.5, 0, -0.1), rightLowerLeg: S(1, 0, 0), rightFoot: S(0.4, 0, 0) }, { hip: -0.36 }]
			],
			// draws a circle in the air and throws the hand up
			call: [
				[0, { chest: S(0.12, -0.3, 0), rightUpperArm: S(0, 0.6, 0.9), rightLowerArm: S(0, 0.7, 0), leftUpperArm: S(0, -0.3, -0.95), leftLowerArm: S(0, -1.1, 0) }],
				[0.28, { chest: S(-0.16, 0.3, 0), rightUpperArm: S(0, 0.55, -1.2), rightLowerArm: S(0, 0.15, -0.15), leftUpperArm: S(0, 0.15, -0.8), leftLowerArm: S(0, -0.5, 0), head: S(-0.22, 0.2, 0), leftUpperLeg: S(-0.3, 0, 0.1), leftLowerLeg: S(0.3, 0, 0), rightUpperLeg: S(0.25, 0, -0.08) }, { hip: -0.03 }],
				[0.9, { chest: S(-0.16, 0.3, 0), rightUpperArm: S(0, 0.5, -1.25), rightLowerArm: S(0, 0.1, -0.1), leftUpperArm: S(0, 0.15, -0.8), leftLowerArm: S(0, -0.5, 0), head: S(-0.22, 0.2, 0), leftUpperLeg: S(-0.3, 0, 0.1), leftLowerLeg: S(0.3, 0, 0), rightUpperLeg: S(0.25, 0, -0.08) }, { hip: -0.03 }]
			],
			// gathers at the hip, then both palms out
			thrust: [
				[0, { chest: S(0.1, -0.6, 0), spine: S(0, -0.3, 0), rightUpperArm: S(0, 0.2, 0.95), rightLowerArm: S(0, 1.3, 0), leftUpperArm: S(0, -1.2, -0.9), leftLowerArm: S(0, -1, 0), ...deep }, { hip: -0.14 }],
				[0.32, { chest: S(0.1, -0.75, 0), spine: S(0, -0.35, 0), rightUpperArm: S(0, 0, 0.95), rightLowerArm: S(0, 1.5, 0), leftUpperArm: S(0, -1.2, -0.9), leftLowerArm: S(0, -1.2, 0), ...deep }, { hip: -0.2 }],
				[0.44, { chest: S(0.16, 0.25, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.02), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, -1.4, -0.1), leftLowerArm: S(0, -0.1, 0), ...deep }, { hip: -0.16 }],
				[1, { chest: S(0.16, 0.25, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.02), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, -1.4, -0.1), leftLowerArm: S(0, -0.1, 0), ...deep }, { hip: -0.16 }]
			],
			// up on his toes, then a palm to the ground
			slam: [
				[0, { chest: S(-0.2, 0, 0), rightUpperArm: S(0, 0.3, -1), rightLowerArm: S(0, 0.4, 0), leftUpperArm: S(0, -0.2, -0.6), leftLowerArm: S(0, -0.6, 0) }, { hip: 0.02 }],
				[0.2, { chest: S(-0.3, -0.2, 0), rightUpperArm: S(0, 0.3, -1.3), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, -0.2, -0.5), leftLowerArm: S(0, -0.6, 0), leftUpperLeg: S(-0.7, 0, 0), leftLowerLeg: S(1.1, 0, 0) }, { hip: 0.22 }],
				[0.31, { chest: S(0.7, 0.25, 0), spine: S(0.5, 0.1, 0), rightUpperArm: S(0, 1.1, 1.05), rightLowerArm: S(0, 0, 0), leftUpperArm: S(0, 0.7, -0.35), leftLowerArm: S(0, -0.3, 0), head: S(-0.5, 0, 0), leftUpperLeg: S(-1.55, 0, 0.15), leftLowerLeg: S(1.75, 0, 0), rightUpperLeg: S(0.1, 0, -0.1), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(0.5, 0, 0) }, { hip: -0.52 }],
				[1.1, { chest: S(0.7, 0.25, 0), spine: S(0.5, 0.1, 0), rightUpperArm: S(0, 1.1, 1.05), rightLowerArm: S(0, 0, 0), leftUpperArm: S(0, 0.7, -0.35), leftLowerArm: S(0, -0.3, 0), head: S(-0.5, 0, 0), leftUpperLeg: S(-1.55, 0, 0.15), leftLowerLeg: S(1.75, 0, 0), rightUpperLeg: S(0.1, 0, -0.1), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(0.5, 0, 0) }, { hip: -0.52 }]
			],
			// a finger to the bridge of his glasses
			glasses: [
				[0, { chest: S(0.06, 0.1, 0), head: S(0.22, 0, 0), rightUpperArm: S(0, 0.9, 0.75), rightLowerArm: S(0, 1.9, 0), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
				[0.35, { chest: S(0.06, 0.1, 0), head: S(0.18, 0, 0), rightUpperArm: S(0, 0.62, 0.42), rightLowerArm: S(0, 2.33, -0.38), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
				[0.6, { chest: S(-0.02, 0.1, 0), head: S(-0.04, 0, 0), rightUpperArm: S(0, 0.62, 0.34), rightLowerArm: S(0, 2.36, -0.5), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
				[1.4, { chest: S(-0.04, 0.05, 0), head: S(-0.06, 0, 0), rightUpperArm: S(0, 0.62, 0.34), rightLowerArm: S(0, 2.36, -0.5), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }]
			],
			// one arm to the sky, then brought down
			command: [
				[0, { chest: S(-0.1, 0, 0), rightUpperArm: S(0, 0.8, 0.2), rightLowerArm: S(0, 1.2, 0), leftUpperArm: S(0, 0.25, -0.9), leftLowerArm: S(0, -0.4, 0) }],
				[0.25, { chest: S(-0.22, 0.15, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, 0.2, -1.4), rightLowerArm: S(0, 0, -0.05), leftUpperArm: S(0, 0.35, -0.75), leftLowerArm: S(0, -0.35, 0), leftUpperLeg: S(-0.15, 0, 0.16), rightUpperLeg: S(0.12, 0, -0.16) }],
				[1.35, { chest: S(-0.22, 0.15, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, 0.2, -1.4), rightLowerArm: S(0, 0, -0.05), leftUpperArm: S(0, 0.35, -0.75), leftLowerArm: S(0, -0.35, 0), leftUpperLeg: S(-0.15, 0, 0.16), rightUpperLeg: S(0.12, 0, -0.16) }],
				[1.6, { chest: S(0.2, 0.4, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.3), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.4, 0), ...deep }, { hip: -0.14 }],
				[2.2, { chest: S(0.2, 0.4, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.3), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.4, 0), ...deep }, { hip: -0.14 }]
			]
		},
		fist = /(Index|Middle|Ring|Little)(Proximal|Intermediate|Distal)/;
	let blink = 0;
	const hw = V(0, 0, 0),
		QA = new T.Quaternion(),
		QB = new T.Quaternion();
	/** Between which two of an act's poses he is, and how far. */
	const beat = (keys, t) => {
		let i = 0;
		while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
		const [a, b] = [keys[i], keys[i + 1]],
			f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
		// quick off the mark, soft at the end
		return [a, b, 1 - (1 - f) ** 2.2];
	};
	const pose = (o) => {
		const { t, ph, run, move, air, fly, look = 0, smile = 0 } = o,
			mv = Math.max(0, Math.min(1, move));
		hipAt(clips.idle, t, hip).multiplyScalar(1 - mv);
		hipAt(clips.run, ph * clips.run.T, P);
		hip.addScaledVector(P, mv * run);
		hipAt(clips.walk, ph * clips.walk.T, P);
		hip.addScaledVector(P, mv * (1 - run));
		hip.multiplyScalar(1 - air);
		const act = o.cast > 0.01 && acts[o.act] && beat(acts[o.act], o.actT);
		if (act) hip.y += o.cast * ((act[0][2]?.hip ?? 0) * (1 - act[2]) + (act[1][2]?.hip ?? 0) * act[2]);
		for (let i = 0; i < nb; i++) {
			const n = meta.bones[i];
			samp(clips.idle, t, i, Q);
			if (mv > 0.001) {
				samp(clips.walk, ph * clips.walk.T, i, Q2);
				if (run > 0.001) {
					const R = new T.Quaternion();
					samp(clips.run, ph * clips.run.T, i, R);
					Q2.slerp(R, run);
				}
				Q.slerp(Q2, mv);
			}
			if (o.wave > 0.01 && /^right(Shoulder|UpperArm|LowerArm|Hand)$/.test(n)) {
				samp(clips.wave, t, i, Q2);
				Q.slerp(Q2, o.wave);
			}
			if (air > 0.001) {
				const g = glide[n];
				if (g) {
					const fl = /Arm/.test(n) ? fly : 1;
					E.set(g[0], g[1], g[2] * (fl > 0.5 || !/Arm/.test(n) ? 1 : 0.2));
					if (/Leg|Foot/.test(n)) E.x += Math.sin(t * 2.1 + i) * 0.06;
					Q2.setFromEuler(E);
					Q.slerp(Q2, air);
				}
			}
			if (act && (act[0][1][n] || act[1][1][n])) {
				const a = act[0][1][n],
					b = act[1][1][n];
				QA.identity();
				QB.identity();
				if (a) QA.setFromEuler(E.set(...a));
				if (b) QB.setFromEuler(E.set(...b));
				Q.slerp(QA.slerp(QB, act[2]), o.cast);
			}
			const m = n.match(fist);
			if (m) {
				const s = n[0] === 'l' ? 1 : -1;
				E.set(0, 0, -s * (n[0] === 'r' && o.armed > 0.05 ? 1.15 : (0.25 + 0.75 * fly) * (1 - 0.8 * (o.cast || 0))) * (m[2] === 'Proximal' ? 0.7 : 0.8));
				Q.setFromEuler(E);
			}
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
			if (p < 0) world[i].copy(loc);
			else world[i].multiplyMatrices(world[p], loc);
			bm[i].copy(world[i]).multiply(M.makeTranslation(-a[0], -a[1], -a[2]));
		}
		parts.forEach((h) => {
			h.matrix.copy(bm[h.userData.bone]);
		});
		const c = t % 4.3;
		blink = c < 0.16 ? Math.sin((c / 0.16) * Math.PI) : 0;
		u.uM.value.set(blink, smile);
		sword.visible = o.armed > 0.02;
		edge.on.value = o.armed;
		sword.scale.setScalar(0.3 + 0.7 * Math.min(1, o.armed * 2));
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
	/** How far round a spinning stroke has turned him. */
	const twist = (name, t) => {
		if (!acts[name]) return 0;
		const [a, b, f] = beat(acts[name], t);
		return (a[2]?.turn ?? 0) * (1 - f) + (b[2]?.turn ?? 0) * f;
	};
	return { root, pose, twist, casters, meta };
}
