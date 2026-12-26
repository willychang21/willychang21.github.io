// What the archer's skills are made of: feathers of light, streaks, turning wind and swallows.
// Feathers and streaks are laid out afresh for every frame, between `begin` and `end`, into
// buffers that stay; nothing is created while the game runs.
import * as T from 'three';
import { rgb } from './fx.js';
import { Kit } from './kit.js';
import { horn, quill } from './plume.js';

const MANY = 280,
	LINES = 110,
	LIGHT = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };

export function makeWind({ SM, scene, lite }) {
	const instanced = (from, sizes, n) => {
		const g = new T.InstancedBufferGeometry();
		g.index = from.index;
		for (const k in from.attributes) g.setAttribute(k, from.attributes[k]);
		const a = {};
		for (const [k, size] of Object.entries(sizes)) {
			a[k] = new T.InstancedBufferAttribute(new Float32Array(n * size), size);
			a[k].setUsage(T.DynamicDrawUsage);
			g.setAttribute(k, a[k]);
		}
		g.instanceCount = 0;
		return [g, a];
	};
	const show = (g, m, order) => {
		const q = new T.Mesh(g, m);
		q.frustumCulled = false;
		q.renderOrder = order;
		scene.add(q);
		return q;
	};

	// ——— feathers: a shaft and two vanes, seen from both sides ———
	const vane = (() => {
			const n = lite ? 12 : 18,
				m = 6,
				P = [],
				I = [];
			for (let i = 0; i <= n; i++)
				for (let j = 0; j <= m; j++) {
					P.push((j / m) * 2 - 1, i / n, 0);
					if (i < n && j < m) {
						const k = i * (m + 1) + j;
						I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1);
					}
				}
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
			g.setIndex(I);
			return g;
		})(),
		// where the quill is, which way the feather points, what it faces; length, width, bend, hollow; colour, how much of it, glow, its own number
		[fG, fA] = instanced(vane, { ip: 3, iy: 3, iz: 3, sh: 4, lk: 4 }, MANY);
	const fMat = SM(
		`in vec3 ip, iy, iz; in vec4 sh, lk; out vec3 w, n; out vec2 q; out vec4 o;
		void main(){ float v = position.x, u = position.y; vec3 Y = normalize(iy), X = normalize(cross(Y, iz)), Z = cross(X, Y);
		float body = pow(sin(3.14159*pow(min(1., u*.93 + .07), .82)), .72), s = mix(.05, body, smoothstep(.07, .17, u)) * (v > 0. ? 1. : .74);
		float x = v*s*sh.y + sh.z*u*u, z = -sh.w*sh.y*v*v*body, y = u*sh.x + abs(v)*sh.y*.6*u;
		vec3 p = ip + X*x + Y*y + Z*z; w = p; n = normalize(Z + X*v*sh.w*1.6 - Y*.0); q = vec2(v, u); o = lk; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
		`in vec3 w, n; in vec2 q; in vec4 o;
		void main(){ float v = abs(q.x), u = q.y, near = clamp(1.7 - fwidth(u)*26., 0., 1.);
		// the edge is split where barbs have parted
		float split = u*3.3 + step(0., q.x)*.45 + o.w; float cut = pow(fract(split), 9.)*.55*smoothstep(.2, .35, u)*smoothstep(1., .9, u); if (v > 1. - cut) discard;
		vec3 N = normalize(n), e = normalize(uEye - w); if (dot(N, e) < 0.) N = -N; float rim = pow(1. - max(dot(N, e), 0.), 2.), sun = smoothstep(-.1, .7, dot(N, uSun));
		vec3 deep, mid, tip; if (o.x < .5) { deep = vec3(.05,.58,.62); mid = vec3(.36,.88,.83); tip = vec3(.93,1.,.97); } else if (o.x < 1.5) { deep = vec3(.10,.72,.70); mid = vec3(.78,.97,.93); tip = vec3(1.,.62,.52); } else { deep = vec3(.42,.86,.84); mid = vec3(.90,.99,.97); tip = vec3(.40,.90,.88); }
		vec3 c = mix(deep, mid, smoothstep(.02, .55, u)); c = mix(c, tip, smoothstep(.55, 1.02, u + v*.1));
		// barbs run out from the shaft at a slant, and a slow sheen runs over them
		float d = u*34. - v*5.; c *= 1. - .17*near*smoothstep(.5, .95, fract(d)); c *= .84 + .22*sun;
		c += vec3(.22,.30,.42)*rim*.7; c += vec3(.5,1.,.92) * smoothstep(.8, 1., sin(u*3. + o.w*6. - uT*2.6)) * (.16 + .5*o.z);
		float shaft = smoothstep(.09, .03, v*(.35 + u*.75))*step(u, .97); c = mix(c, vec3(.98,1.,.99), shaft*.85);
		c += vec3(.12,.85,.76)*o.z*(.18 + .5*smoothstep(.55, 1., v)); float a = o.y*smoothstep(1.02, .94, v)*(u < .09 ? .95 : .97); O = vec4(air(c, w)*a, a); }`,
		{ ...LIGHT, depthWrite: true }
	);
	show(fG, fMat, 6);
	let nf = 0;
	/**
	 * A feather with its quill at (x, y, z), lying along `d` and facing `f` (both need no particular length).
	 * `tone` 0 sea green, 1 pale with a coral tip, 2 white; `glow` 0 to 1.
	 */
	const feather = (x, y, z, d, f, l, wide = 0.12, { al = 1, tone = 0, glow = 0.3, bend = 0, cup = 0.35, seed = 0 } = {}) => {
		if (nf >= MANY || al < 0.01) return;
		const i = nf++;
		fA.ip.setXYZ(i, x, y, z);
		fA.iy.setXYZ(i, d[0], d[1], d[2]);
		fA.iz.setXYZ(i, f[0], f[1], f[2]);
		fA.sh.setXYZW(i, l, wide * l, bend * l, cup);
		fA.lk.setXYZW(i, tone, Math.min(1, al), glow, seed % 1);
	};

	// ——— streaks: from a to b, by way of m, always turned to the eye ———
	const SEG = 20,
		strip = (() => {
			const P = [],
				I = [];
			for (let i = 0; i <= SEG; i++) {
				P.push(i / SEG, -1, 0, i / SEG, 1, 0);
				if (i < SEG) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
			}
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
			g.setIndex(I);
			return g;
		})(),
		[lG, lA] = instanced(strip, { pa: 3, pm: 3, pb: 3, sh: 4, tint: 3 }, LINES);
	show(
		lG,
		SM(
			// sh: width, how much, how long its tail fades, kind
			`in vec3 pa, pm, pb, tint; in vec4 sh; out vec2 q; out vec4 o; out vec3 c;
			void main(){ float u = position.x; vec3 A = mix(pa, pm, u), B = mix(pm, pb, u), p = mix(A, B, u), d = B - A; vec4 h = viewMatrix * vec4(p, 1.); vec3 s = cross(mat3(viewMatrix)*d, h.xyz); h.xyz += s / max(1e-5, length(s)) * position.y * sh.x; q = position.xy; o = sh; c = tint; gl_Position = projectionMatrix * h; }`,
			`in vec2 q; in vec4 o; in vec3 c; void main(){ float u = q.x, y = abs(q.y), wave = mix(.25, 1., smoothstep(0., o.z, u)) * smoothstep(1.02, .93, u); y /= max(.02, wave);
			float n = vn(vec2(u*9. - uT*7., q.y*3.5 + o.w*7.))*.65 + vn(vec2(u*26. - uT*12., q.y*8. + o.w))*.35, core = smoothstep(.36, .04, y), skirt = pow(max(0., 1. - y), 1.7)*(.4 + n*.95), f = smoothstep(0., o.z, u)*smoothstep(1.02, .97, u)*o.y;
			O = vec4((mix(c, vec3(1.), core*.85)*(skirt*.9 + core*.85))*f, clamp(skirt + core, 0., 1.)*f*.9); }`,
			LIGHT
		),
		8
	);
	let nl = 0;
	const tints = {};
	const streak = (a, b, wide, colour, al = 1, { by = null, tail = 0.6, kind = 0 } = {}) => {
		if (nl >= LINES || al < 0.01) return;
		const i = nl++;
		lA.pa.setXYZ(i, a[0], a[1], a[2]);
		if (by) lA.pm.setXYZ(i, by[0], by[1], by[2]);
		else lA.pm.setXYZ(i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
		lA.pb.setXYZ(i, b[0], b[1], b[2]);
		lA.sh.setXYZW(i, wide, Math.min(1, al), tail, kind + i * 0.13);
		const c = (tints[colour] ??= rgb(colour));
		lA.tint.setXYZ(i, c[0], c[1], c[2]);
	};

	const begin = () => {
		nf = nl = 0;
	};
	const end = () => {
		fG.instanceCount = nf;
		lG.instanceCount = nl;
		if (nf) for (const k in fA) fA[k].needsUpdate = true;
		if (nl) for (const k in lA) lA[k].needsUpdate = true;
	};

	// ——— wind that turns round something ———
	const coil = (() => {
			const P = [],
				I = [],
				n = 90;
			for (let i = 0; i <= n; i++)
				for (let j = 0; j < 4; j++) {
					P.push(i / n, j / 3, 0);
					if (i < n && j < 3) I.push(i * 4 + j, i * 4 + j + 1, i * 4 + j + 4, i * 4 + j + 1, i * 4 + j + 5, i * 4 + j + 4);
				}
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
			g.setIndex(I);
			return g;
		})(),
		swirls = [...Array(14)].map(() => {
			const u = { k: { value: new T.Vector4() }, s: { value: new T.Vector4() }, ca: { value: new T.Vector3() }, cb: { value: new T.Vector3() } };
			const m = show(
				coil,
				SM(
					// s: radius, height, turns, rise; k: how far round it is, how much, how it widens, seed
					'uniform vec4 s, k; out vec2 q; void main(){ q = position.xy; float a = q.x*6.28319*s.z + k.x, r = s.x*mix(1., k.z, q.x)*(1. + (q.y - .5)*.16); vec3 p = vec3(sin(a)*r, s.w*q.x + (q.y - .5)*s.y*sin(3.14159*q.x), cos(a)*r); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
					'uniform vec4 k; uniform vec3 ca, cb; in vec2 q; void main(){ float y = abs(q.y - .5)*2., e = smoothstep(0., .35, q.x)*smoothstep(1., .82, q.x), n = vn(vec2(q.x*13. - uT*4. + k.w, q.y*4.))*.6 + vn(vec2(q.x*30. - uT*9., q.y*11. + k.w))*.4; float line = smoothstep(.16, .0, abs(q.y - .5 - .2*sin(q.x*8. + k.w)))*.8 + smoothstep(.09, .0, abs(q.y - .82 + .12*sin(q.x*5.)))*.45, f = e*(smoothstep(1., .2, y)*smoothstep(.38, .75, n)*.75 + line)*k.y; O = vec4(mix(ca, cb, clamp(line, 0., 1.))*f*1.05, min(1., f*.72)); }',
					{ ...LIGHT, u }
				),
				8
			);
			m.visible = false;
			return { m, u, t: 0, secs: 0 };
		});
	/** `at(m, t)` moves it. `turns` how far the band goes round, `spin` how fast, `open` how much wider it ends. */
	const swirl = (x, y, z, r, secs, a, b, { tall = 0.4, turns = 0.8, rise = 0, open = 1, spin = 9, from = 0, tilt = [0, 0, 0], at = null, grow = 0 } = {}) => {
		const q = swirls.reduce((p, n) => (n.secs - n.t < p.secs - p.t ? n : p));
		Object.assign(q, { t: 0, secs, spin, from, at, r, grow });
		q.u.s.value.set(r, tall, turns, rise);
		q.u.k.value.set(from, 0, open, (x + z) % 7);
		q.u.ca.value.set(...rgb(a));
		q.u.cb.value.set(...rgb(b));
		q.m.position.set(x, y, z);
		q.m.rotation.set(tilt[0], tilt[1], tilt[2], 'YXZ');
		return q;
	};

	// ——— swallows ———
	const body = new Kit(),
		BACK = '#2488a4',
		NIGHT = '#175f80';
	{
		const add = (g, c, o) => body.add(g, c, o);
		add(horn([[0, 0.01, 0.42], [0, 0.03, 0.3], [0, 0.015, 0.1], [0, 0, -0.16], [0, 0.01, -0.4]], (u) => 0.02 + 0.105 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.1)) ** 0.8, 22, 14), BACK);
		add(horn([[0, -0.03, 0.3], [0, -0.045, 0.12], [0, -0.04, -0.08], [0, -0.012, -0.32]], (u) => 0.012 + 0.092 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.06)) ** 0.7, 18, 12), '#fffaf0');
		add(new T.SphereGeometry(0.088, 18, 14), NIGHT, { p: [0, 0.045, 0.36], s: [1, 0.94, 1.12] });
		add(new T.SphereGeometry(0.06, 14, 10), '#ff8a74', { p: [0, 0.008, 0.405], s: [1.12, 0.85, 1] });
		add(new T.ConeGeometry(0.022, 0.1, 8), '#3a3344', { p: [0, 0.035, 0.485], r: [Math.PI / 2 + 0.12, 0, 0] });
		for (const e of [1, -1]) {
			add(new T.SphereGeometry(0.019, 10, 8), '#10182a', { p: [e * 0.064, 0.072, 0.415], k: 1 }).add(new T.SphereGeometry(0.006, 6, 5), '#ffffff', { p: [e * 0.074, 0.08, 0.425], k: 1 });
			const lay = (l, w, x, y, z, a, c, bend = 0) => {
				const g = quill(l, w, { bend: bend * e, cup: -0.35, seed: x * 9, splits: 0 }).rotateX(Math.PI / 2).rotateY(a * e);
				add(g, c, { p: [x * e, y, z], k: 2 });
			};
			// flight feathers: long and swept at the tip, short by the body; then two rows that cover them
			for (let i = 0; i < 11; i++) {
				const u = i / 10;
				lay(0.3 + 0.62 * u ** 1.5, 0.045 + 0.008 * (1 - u), 0.09 + 0.42 * u ** 0.85, 0.022 - i * 0.0022, 0.06 + 0.05 * Math.sin(u * 3.1), 2.95 - 1.1 * u ** 1.3, i % 2 ? '#2fa0b8' : '#3bb6c6', -0.05 - 0.1 * u);
			}
			for (let i = 0; i < 8; i++) {
				const u = i / 7;
				lay(0.2 + 0.24 * u, 0.042, 0.08 + 0.4 * u, 0.034 - i * 0.001, 0.1 + 0.05 * Math.sin(u * 3.1), 2.85 - 1.05 * u, i % 2 ? '#7fe6da' : '#a6f3e8', -0.03);
			}
			for (let i = 0; i < 6; i++) {
				const u = i / 5;
				lay(0.12 + 0.06 * u, 0.034, 0.07 + 0.36 * u, 0.044, 0.13 + 0.05 * Math.sin(u * 3.1), 2.8 - u, BACK);
			}
			// the forked tail, with its long streamers
			lay(0.85, 0.028, 0.035, 0.012, -0.34, 3.0, NIGHT, 0.1);
			lay(0.42, 0.034, 0.022, 0.016, -0.32, 3.08, '#23809a', 0.03);
			lay(0.27, 0.036, 0.008, 0.02, -0.3, 3.14, '#a6f3e8');
		}
	}
	const birdG = body.geo(),
		flight = (grow) =>
			`in vec3 color, mq; in float kd; uniform float flap, al; out vec3 w, n, c; out vec2 q; out float k; void main(){ vec3 p = position, N = normal; float r = max(0., abs(p.x) - .07), e = sign(p.x);
			if (p.z > -.62 && r > 0. && kd > 1.5 && !(p.z < -.3 && abs(p.x) < .2)) { float a = flap*(1. + .55*smoothstep(.1, .8, r)*cos(uT*24.)) * smoothstep(0., .1, r), s = sin(a), o = cos(a); p.y += s*r; p.x = e*(.07 + o*r); N = vec3(N.x*o - e*s*N.y, N.y*o + e*s*N.x, N.z); }
			if (p.z < -.34) { float t = -p.z - .34; p.y += sin(uT*13. - t*7. + e)*t*.09; p.x += sin(uT*9. - t*5.)*t*.06; }
			vec4 h = modelMatrix * vec4(p, 1.); n = normalize(mat3(modelMatrix)*N); w = h.xyz; ${grow ? 'w += n*clamp(length(w - uEye)*.0014, .002, .02);' : ''} c = color; q = mq.xy; k = kd; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
	const birds = [0, 1].map(() => {
		const u = { flap: { value: 0 }, al: { value: 1 } },
			m = new T.Group();
		const fill = SM(
				flight(false),
				'uniform float al; in vec3 w, n, c; in vec2 q; in float k; void main(){ if (h2(fragXY()) > al) discard; vec3 N = normalize(n), v = normalize(uEye - w); if (!gl_FrontFacing) N = -N; vec3 a = c; if (k > 1.5) { float d = q.y*26. - abs(q.x)*4., near = clamp(1.5 - fwidth(d)*1.6, 0., 1.); a *= 1. - .16*near*smoothstep(.5, .95, fract(d)); a = mix(a, vec3(.86,1.,.97), smoothstep(.8, 1., abs(q.x))*.45 + smoothstep(.10, .03, abs(q.x))*.35); } float rim = pow(1. - max(dot(N, v), 0.), 2.5); vec3 o = light(a, N, 1.) + vec3(.30,.95,.88)*rim*.75 + a*.34; if (k > .5 && k < 1.5) o += pow(max(dot(N, normalize(v + uSun)), 0.), 50.); O = vec4(air(o, w), 1.); }',
				{ side: T.DoubleSide, u }
			),
			ink = SM(flight(true), 'uniform float al; in vec3 w, n, c; void main(){ if (h2(fragXY()) > al) discard; O = vec4(air(c*.25 + vec3(.01,.05,.08), w), 1.); }', { side: T.BackSide, u });
		[fill, ink].forEach((mat, i) => {
			const q = new T.Mesh(birdG, mat);
			q.frustumCulled = false;
			q.renderOrder = i + 1;
			m.add(q);
		});
		m.visible = false;
		m.rotation.order = 'YXZ';
		scene.add(m);
		return { m, ...u };
	});

	// ——— his own wings ———
	const d3 = [0, 0, 0],
		f3 = [0, 0, 0];
	/**
	 * A pair of wings on his back. (x, y, z) is between his shoulders, `yaw` the way he faces; `open` unfolds
	 * them (0 to 1), `beat` lifts them (radians), `al` is how much of them is there.
	 */
	const wings = (x, y, z, yaw, open, beat, al, size = 1, glow = 0.5) => {
		const c = Math.cos(yaw),
			s = Math.sin(yaw);
		const put = (e, px, py, pz, a, back, l, w, o) => {
			// `a` is measured from straight up, outward; `back` lets it trail behind him
			const X = Math.sin(a) * e,
				Y = Math.cos(a);
			d3[0] = X * c - back * s;
			d3[1] = Y;
			d3[2] = -X * s - back * c;
			f3[0] = s - e * c * 0.25;
			f3[1] = 0.05;
			f3[2] = c + e * s * 0.25;
			const lx = e * px * size,
				lz = pz * size;
			feather(x + lx * c + lz * s, y + py * size, z - lx * s + lz * c, d3, f3, l * size, w, o);
		};
		const k = open,
			mixed = (a, b) => a + (b - a) * k,
			// each part comes out a little after the one before
			late = (d) => Math.max(0, Math.min(1, (open - d) / (1 - d))) ** 0.8;
		for (const e of [1, -1]) {
			// shoulder, elbow, wrist
			const lift = beat * (0.6 + 0.4 * k),
				el = mixed(0.35, 1.0) - lift * 0.5,
				wr = mixed(0.1, 0.72) - lift,
				sx = 0.17,
				sy = 0,
				ex = sx + Math.sin(el) * 0.5,
				ey = sy + Math.cos(el) * 0.5,
				wx = ex + Math.sin(wr) * 0.62,
				wy = ey + Math.cos(wr) * 0.62,
				N = lite ? 8 : 10;
			for (let i = 0; i < N; i++) {
				// along the forearm and the upper arm: they hang, shorter towards the body
				const u = i / (N - 1),
					o = late(0.12 + 0.25 * u),
					px = u < 0.55 ? wx + (ex - wx) * (u / 0.55) : ex + (sx - ex) * ((u - 0.55) / 0.45),
					py = u < 0.55 ? wy + (ey - wy) * (u / 0.55) : ey + (sy - ey) * ((u - 0.55) / 0.45);
				put(e, px, py, -0.09 - 0.012 * i, wr + (1.55 + u * 0.75) * (0.55 + 0.45 * o) + lift * 0.4, 0.16 + 0.1 * (1 - o), (1.12 - 0.42 * u) * (0.35 + 0.65 * o), 0.115, { al, tone: 0, glow, bend: -0.07 * e, seed: i * 0.31 + 0.2 });
			}
			for (let i = 0; i < N; i++) {
				// from the wrist, spread like fingers
				const u = i / (N - 1),
					o = late(0.3 * (1 - u));
				put(e, wx - 0.02 * i, wy - 0.012 * i, -0.05 - 0.009 * i, wr - 0.12 + (0.05 + u * 1.45) * (0.25 + 0.75 * o) + lift * 0.3, 0.06 + 0.16 * (1 - o), (1.62 - 0.46 * u * u) * (0.4 + 0.6 * o), 0.082, { al, tone: 1, glow, bend: -0.05 * e, seed: i * 0.43 });
			}
			for (let i = 0; i < N + 2; i++) {
				// two rows of short ones lie over the roots
				const u = i / (N + 1),
					o = late(0.05 + 0.2 * u),
					px = u < 0.55 ? wx + (ex - wx) * (u / 0.55) : ex + (sx - ex) * ((u - 0.55) / 0.45),
					py = u < 0.55 ? wy + (ey - wy) * (u / 0.55) : ey + (sy - ey) * ((u - 0.55) / 0.45),
					a = wr + (0.75 + u * 1.25) * (0.5 + 0.5 * o) + lift * 0.4;
				put(e, px, py, -0.02 - 0.004 * i, a, 0.1, (0.62 - 0.2 * u) * (0.5 + 0.5 * o), 0.15, { al, tone: 2, glow: glow * 0.6, bend: -0.05 * e, seed: i * 0.57 });
				put(e, px, py + 0.02, 0.012 - 0.003 * i, a - 0.15, 0.08, (0.32 - 0.08 * u) * (0.6 + 0.4 * o), 0.2, { al, tone: 2, glow: glow * 0.4, bend: -0.04 * e, seed: i * 0.71 });
			}
		}
	};

	const step = (dt) => {
		for (const q of swirls) {
			q.m.visible = q.t < q.secs;
			if (!q.m.visible) continue;
			q.t = Math.min(q.secs, q.t + dt);
			const f = q.t / q.secs;
			q.u.k.value.x = q.from + q.t * q.spin;
			q.u.k.value.y = Math.min(1, q.t * 9) * Math.min(1, (1 - f) * 3.2);
			q.u.s.value.x = q.r * (1 + q.grow * (1 - (1 - f) ** 2));
			if (q.at) q.at(q.m, q.t);
		}
	};
	return { feather, streak, swirl, wings, birds, begin, end, step };
}
