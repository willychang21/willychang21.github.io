// The light that skills are made of: magic circles, arcs, ribbons, pillars and sparks.
// Everything here is drawn by shaders and reused; nothing is created while the game runs.
import * as T from 'three';
import { hex } from './kit.js';
import { rnd } from './terrain.js';

const N = 1400,
	WHITE = [1, 1, 1];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** Colour laid over what is behind it, so that it stays saturated in full sun, with a glow on top. */
const LIGHT = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
export const rgb = (c) => (typeof c === 'string' ? hex(c) : c);

export function makeFx({ SM, at, scene, cam }) {
	let seed = 1;
	const R = () => rnd((seed = (seed + 1) % 9973));
	const live = [];
	/** A set of `n` meshes that take turns. `build` makes one, with its uniforms; `set` starts it. */
	const pool = (n, build) => {
		const all = [...Array(n)].map(() => {
			const q = { ...build(), t: 0, secs: 0 };
			q.m.frustumCulled = false;
			q.m.visible = false;
			q.m.renderOrder ||= 7;
			scene.add(q.m);
			live.push(q);
			return q;
		});
		return () => all.reduce((a, b) => (b.secs - b.t < a.secs - a.t ? b : a));
	};
	const col = (u, a, b) => {
		u.ca.value.set(...rgb(a));
		u.cb.value.set(...rgb(b ?? WHITE));
	};
	const colours = () => ({ ca: { value: new T.Vector3() }, cb: { value: new T.Vector3() } });

	// Sparks. kind 0 a glow, 1 a four-pointed star, 2 a tumbling chip, 3 a small feather that rocks as it falls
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
				'in vec4 tint; in vec3 a; uniform float uS; out vec4 c; out float kd, tn; void main(){ c = tint; kd = a.y; tn = a.z; vec4 p = viewMatrix * vec4(position, 1.); gl_PointSize = tint.a <= 0. ? 0. : clamp(a.x * uS / -p.z, 1., 260.); gl_Position = projectionMatrix * p; }',
				`in vec4 c; in float kd, tn; void main(){ vec2 p = gl_PointCoord*2. - 1.; float s = sin(tn), o = cos(tn);
				p = mat2(o, -s, s, o) * p; float r = length(p);
				if (kd > 2.5) { p.x /= .3 + .7*abs(cos(tn*1.7)); float u = p.y*.52 + .5; if (u < .01 || u > .99) discard; p.x += (u - .5)*(u - .5)*.5 - .06; float b = .27*pow(max(0., sin(3.1416*pow(u, .75))), .75), x = abs(p.x); if (x > b*(1. - .35*pow(fract(u*3.1 + step(0., p.x)*.4), 8.)) && !(u < .22 && x < .035)) discard; O = vec4(mix(c.rgb*(.72 + .4*u - .12*step(.55, fract(u*9. - x*4.))), vec3(1.), smoothstep(.06, .015, x)*.7 + .2*u)*c.a, c.a*.95); return; }
				if (kd > 1.5) { if (max(abs(p.x), abs(p.y)) > .66) discard; float e = c.a; O = vec4(c.rgb * (p.y < 0. ? 1. : .84) * e, e); return; }
				float k = kd > .5 ? max(smoothstep(.13, 0., abs(p.x))*smoothstep(1., .1, abs(p.y)), smoothstep(.13, 0., abs(p.y))*smoothstep(1., .1, abs(p.x))) + smoothstep(.5, 0., r)*.6 : pow(max(0., 1. - r), 1.7); O = vec4(mix(c.rgb, vec3(1.), k*k*.5) * k * c.a * 1.6, k * c.a * .55); }`,
				{ ...LIGHT, u: { uS: scale } }
			)
		);
	dots.frustumCulled = false;
	dots.renderOrder = 9;
	scene.add(dots);
	const spark = (x, y, z, vx, vy, vz, size, secs, c, kind = 0, w = 0) => {
		const i = (next = (next + 1) % N);
		P.set([x, y, z], i * 3);
		v.set([vx, vy, vz], i * 3);
		C.set([...c, 1], i * 4);
		A.set([size, kind, R() * 6], i * 3);
		life[i] = span[i] = secs;
		heavy[i] = w;
	};
	/** `n` sparks flying out from a point. `w` is how heavy they are. */
	const burst = (x, y, z, n, c, speed, size, secs, kind = 0, w = 0) => {
		for (let i = 0; i < n; i++) {
			const a = R() * 6.283,
				u = R() * 1.6 - 0.5,
				q = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u))),
				s = speed * (0.45 + R() * 0.75);
			spark(x, y, z, Math.sin(a) * q * s, u * s + (w > 0 ? speed * 0.6 : 0), Math.cos(a) * q * s, size * (0.6 + R() * 0.7), secs * (0.6 + R() * 0.6), Array.isArray(c[0]) ? c[i % c.length] : c, kind, w);
		}
	};

	// A magic circle, lying on the ground or hanging in the air. `n` points on its star.
	const DR = 14,
		DA = 56;
	const circles = pool(20, () => {
		const G = new T.BufferGeometry(),
			pos = new T.BufferAttribute(new Float32Array((DR + 1) * (DA + 1) * 3), 3),
			uv = [],
			id = [];
		for (let i = 0; i <= DR; i++)
			for (let j = 0; j <= DA; j++) {
				const a = (j / DA) * 6.28319;
				uv.push((Math.sin(a) * i) / DR, (Math.cos(a) * i) / DR);
				if (i < DR && j < DA) {
					const k = i * (DA + 1) + j;
					id.push(k, k + DA + 1, k + 1, k + 1, k + DA + 1, k + DA + 2);
				}
			}
		G.setAttribute('position', pos);
		G.setAttribute('pq', new T.Float32BufferAttribute(uv, 2));
		G.setIndex(id);
		const u = { ...colours(), k: { value: new T.Vector4() }, pts: { value: 6 }, bad: { value: 0 }, lift: { value: 0 } };
		const m = new T.Mesh(
			G,
			SM(
				// drawn a little nearer than it is, so that grass does not bury it
				'in vec2 pq; uniform float lift; out vec2 q; void main(){ q = pq; vec4 v = modelViewMatrix * vec4(position, 1.); v.xyz *= 1. - lift/max(2., length(v.xyz)); gl_Position = projectionMatrix * v; }',
				`uniform vec3 ca, cb; uniform vec4 k; uniform float pts, bad; in vec2 q;
				float ln(float d, float w){ float e = fwidth(d) + .0015; return smoothstep(w + e, w - e*.3, abs(d)); }
				mat2 ro(float a){ return mat2(cos(a), -sin(a), sin(a), cos(a)); }
				float glyph(vec2 u, float s){ vec2 c = floor(u*vec2(4., 5.)); if (c.x > 2. || c.y > 4. || u.x < 0. || u.y < 0.) return 0.; vec2 f = fract(u*vec2(4., 5.)); return step(.46, h2(vec2(c.x + s*7.3, c.y + s*3.1))) * step(.1, f.x)*step(.08, f.y); }
				void main(){ float r = length(q), a = atan(q.x, q.y)/6.28319 + .5, on = smoothstep(a - .05, a + .05, k.x*1.15) ; if (r > 1.) discard;
				if (bad > 1.5) { float e = .62 + .22*vn(vec2(a*14. + k.w, 3.)) + .12*vn(vec2(a*40., 7.)); e *= min(1., k.z); float in_ = smoothstep(e, e - .06, r), rim = smoothstep(.10, .02, abs(r - e + .05)); float s = smoothstep(.62, .7, vn(q*5. + 3.)); O = vec4(mix(ca, cb, clamp(rim*.8 + s*.6, 0., 1.))*in_*.85, in_*.8) * k.y; return; }
				if (bad > .5) { float f = smoothstep(k.x + .02, k.x - .02, r)*.42 + ln(r - .965, .02)*.9 + ln(r - k.x*.95, .015); float w = .75 + .25*sin(uT*22.); O = vec4(ca*1.3*f*w, f*.62) * k.y; return; }
				if (pts < 0.) { // feathers in a ring, a turning wind inside them
				float t = k.z*.35, g = smoothstep(k.x*1.2, k.x*1.2 - .12, r), w = fwidth(q.x) + fwidth(q.y), l = ln(r - .955, .006) + ln(r - .925, .002)*.7, n = -pts; vec2 p = ro(t)*q; float s = 6.28319/n; p = ro(floor(atan(p.y, p.x)/s + .5)*s)*p; vec2 c = ro(-.62)*(p - vec2(.40, -.02)); float u = c.x/.56; c.y += .16*u*u;
				// one feather: its shaft, its edge, and barbs that run out at a slant
				float side = step(0., c.y), wide = mix(.072, .046, side)*pow(max(0., sin(3.1416*pow(clamp((u - .14)/.86, 0., 1.), .85))), .5)*(1. - .30*smoothstep(.72, 1., fract(u*4.3 + side*.45))*step(.3, u)), d = abs(c.y) - wide, in1 = step(0., u)*step(u, 1.), body = smoothstep(w, -w, d)*step(.14, u);
				l += in1*(smoothstep(.0045 + w, .001, abs(d))*step(.14, u)*.75 + smoothstep(.0055*(1.2 - u) + w, .001, abs(c.y)) + body*(.16 + .5*smoothstep(.35, .75, fract(u*20. - abs(c.y)*20.))*smoothstep(.04, .015, w)*smoothstep(0., .5, abs(c.y)/max(wide, .001))));
				p = ro(-t*2.3)*q; float sp = fract(atan(p.y, p.x)/6.28319*3. + r*1.5); l += smoothstep(.10, .0, abs(sp - .5))*smoothstep(.08, .16, r)*smoothstep(.42, .30, r)*.8; l += ln(r - .42, .004)*.8; p = ro(t*1.6)*q; float dt = 6.28319/36., da = mod(atan(p.y, p.x), dt) - dt*.5; l += smoothstep(.012, .004, length(vec2(da*.89, r - .89)))*.9;
				float gl = .07 + .20*smoothstep(.55, .95, r) + exp(-pow((r - k.w)*8., 2.))*.4, f = (min(l, 1.2) + gl)*g + exp(-pow((r - k.x*1.12)*16., 2.))*step(k.x, .98)*.8; O = vec4(mix(ca, cb, clamp(l*.55 - .1, 0., 1.))*f, min(1., l*.75*g + gl*.8*g)) * k.y; return; }
				float t = k.z; float l = ln(r - .965, .011) + ln(r - .91, .004) + ln(r - .72, .006) + ln(r - .40, .008) + ln(r - .36, .003);
				float ra = fract(a + t*.05); l += step(.915, r)*step(r, .955)*step(.55, fract(ra*72.))*.75;
				float cell = floor(ra*30.); l += glyph(vec2(fract(ra*30.)*1.25 - .05, (r - .755)/.12), cell + 3.)*.95;
				vec2 p = ro(t*.35)*q; float st = 9.; for (int i = 0; i < 12; i++) { if (float(i) >= pts) break; float b = 6.28319*(float(i) + .5)/pts; st = min(st, abs(dot(p, vec2(sin(b), cos(b))) - .72*cos(3.14159*floor(pts*.5 - .1)/pts))); } l += ln(st, .007)*step(r, .72)*step(.38, r);
				p = ro(-t*.7)*q; float sm = 9.; for (int i = 0; i < 6; i++) { float b = 6.28319*float(i)/6.; vec2 o = vec2(sin(b), cos(b))*.555; sm = min(sm, abs(length(p - o) - .075)); l += smoothstep(.03, .015, length(p - o))*.8; } l += ln(sm, .006);
				p = ro(t*1.1)*q; float pet = abs(sin(atan(p.x, p.y)*3.))*.24 + .07; l += ln(r - pet, .008)*step(r, .36); l += smoothstep(.09, 0., r);
				float sweep = pow(fract(a - t*.22), 6.)*smoothstep(.3, .9, r)*.35; float glow = (.10 + .20*smoothstep(.4, 1., r)) + sweep + exp(-pow((r - k.w)*9., 2.))*.55; float f = (min(l, 1.4) + glow)*on; vec3 c = mix(ca, cb, clamp(l*.5 - .1, 0., 1.)); O = vec4(c*f*1.12, min(1., l*.8 + glow*.8)*on) * k.y; }`,
				{ ...LIGHT, u }
			)
		);
		m.renderOrder = 5;
		return { m, u, pos, step: (q) => {
			const f = q.t / q.secs;
			if (q.bad === 2) u.k.value.set(0, clamp((q.secs - q.t) / 0.6), clamp(q.t * 7), q.w);
			else u.k.value.set(q.bad ? f : clamp(q.t / 0.35), clamp((q.secs - q.t) / Math.min(0.5, q.secs * 0.4)) * clamp(q.t * 14), q.t * q.spin + 1, (q.t * 1.3) % 1.6);
			if (q.at) q.at(q);
		} };
	});
	const circle = (x, z, r, secs, a, b, o = {}) => {
		const q = circles();
		Object.assign(q, { t: 0, secs, spin: o.spin ?? 1, bad: o.bad, at: o.at, w: R() * 9 });
		col(q.u, a, b);
		q.u.pts.value = o.n ?? 6;
		q.u.bad.value = Number(o.bad ?? 0);
		q.m.position.set(0, 0, 0);
		q.m.rotation.set(0, 0, 0);
		q.m.scale.setScalar(1);
		const flat = o.y !== undefined;
		if (flat) q.m.position.set(x, o.y, z);
		if (o.tilt) q.m.rotation.set(...o.tilt);
		for (let i = 0, k = 0; i <= DR; i++)
			for (let j = 0; j <= DA; j++, k++) {
				const s = (Math.sin((j / DA) * 6.28319) * r * i) / DR,
					c = (Math.cos((j / DA) * 6.28319) * r * i) / DR;
				if (flat) q.pos.setXYZ(k, s, 0, c);
				else q.pos.setXYZ(k, x + s, Math.max(at(x + s, z + c), 0) + 0.09, z + c);
			}
		q.pos.needsUpdate = true;
		q.u.lift.value = flat ? 0 : 0.85;
		q.m.renderOrder = flat ? 7 : 5;
		return q;
	};

	/** The archer's own circle: `n` feathers in a ring. */
	const plume = (x, z, r, secs, a, b, o = {}) => circle(x, z, r, secs, a, b, { ...o, n: -(o.n ?? 9) });
	/** What a blow leaves lying about for a while: a puddle, a scorch. */
	const splat = (x, z, r, secs, a, b) => circle(x, z, r, secs, a, b, { bad: 2 });

	// The arc a blade leaves in the air
	const SA = 48,
		arcG = new T.BufferGeometry();
	{
		const p = [],
			uv = [],
			id = [];
		for (let i = 0; i <= SA; i++)
			for (let j = 0; j < 5; j++) {
				p.push(i / SA, j / 4, 0);
				uv.push(i / SA, j / 4);
				if (i < SA && j < 4) id.push(i * 5 + j, i * 5 + j + 5, i * 5 + j + 1, i * 5 + j + 1, i * 5 + j + 5, i * 5 + j + 6);
			}
		arcG.setAttribute('position', new T.Float32BufferAttribute(p, 3));
		arcG.setIndex(id);
	}
	const slashes = pool(6, () => {
		const u = { ...colours(), k: { value: new T.Vector4() }, s: { value: new T.Vector4() } };
		const m = new T.Mesh(
			arcG,
			SM(
				// k: head, fade, seed; s: radius, start angle, sweep, width
				'uniform vec4 s; out vec2 q; void main(){ q = position.xy; float a = s.y + s.z*q.x, w = s.w*sin(3.14159*pow(q.x, .8)); float r = s.x*(1. - w*(1. - q.y)); vec3 p = vec3(sin(a)*r, (q.y - .5)*.0, cos(a)*r); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
				`uniform vec3 ca, cb; uniform vec4 k; in vec2 q; void main(){ float h = k.x - q.x; if (h < 0.) discard; float tail = 1. - smoothstep(.0, .85, h*(.6 + k.z)); float n = vn(vec2(q.x*7. + k.w, q.y*13.))*.6 + vn(vec2(q.x*19., q.y*34. + k.w))*.4; float body = smoothstep(.0, .55, q.y) * smoothstep(k.z*1.25 - .2, k.z*1.25 + .15, n + q.y*.45); float rim = smoothstep(.80, .95, q.y)*(1. - k.z); float lead = exp(-h*16.); float f = (body*.8 + rim*1.3 + lead*.9*smoothstep(.1,.6,q.y)) * tail * k.y; vec3 c = mix(ca, cb, clamp(rim + lead + pow(q.y, 5.)*.6, 0., 1.)); O = vec4(c*f*1.7, min(1., f*.8)); }`,
				{ ...LIGHT, u }
			)
		);
		m.renderOrder = 8;
		return { m, u, step: (q) => {
			const f = q.t / q.secs,
				h = clamp(f / 0.42);
			u.k.value.set((1 - (1 - h) ** 2.4) * 1.05, clamp((1 - f) * 3), clamp((f - 0.3) / 0.7), q.w);
			if (q.at) q.at(q);
		} };
	});
	/** An arc of radius r round (x, y, z), swept from angle `from` by `sweep`, tilted by `tilt` about the way he faces. */
	const slash = (x, y, z, yaw, r, from, sweep, tilt, secs, a, b, o = {}) => {
		const q = slashes();
		Object.assign(q, { t: 0, secs, w: R() * 20, at: o.at });
		col(q.u, a, b);
		q.u.s.value.set(r, from, sweep, o.width ?? 0.62);
		q.m.position.set(x, y, z);
		q.m.rotation.set(o.pitch ?? 0, yaw, tilt, 'YZX');
		return q;
	};

	// A ribbon of light behind something that flies
	const RN = 40;
	const ribbons = pool(22, () => {
		const G = new T.BufferGeometry(),
			pos = new T.BufferAttribute(new Float32Array(RN * 6), 3),
			uv = [],
			id = [];
		for (let i = 0; i < RN; i++) {
			uv.push(i / (RN - 1), 0, i / (RN - 1), 1);
			if (i < RN - 1) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
		}
		G.setAttribute('position', pos);
		G.setAttribute('pq', new T.Float32BufferAttribute(uv, 2));
		G.setIndex(id);
		const u = { ...colours(), al: { value: 1 } };
		const m = new T.Mesh(
			G,
			SM(
				'in vec2 pq; out vec2 q; void main(){ q = pq; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
				'uniform vec3 ca, cb; uniform float al; in vec2 q; void main(){ float e = 1. - abs(q.y*2. - 1.), n = vn(vec2(q.x*9. - uT*7., q.y*3.)); float f = pow(1. - q.x, 1.3) * smoothstep(0., .55, e) * (.55 + .7*n) * al; float c = smoothstep(.55, 1., e)*(1. - q.x); O = vec4(mix(ca, cb, c)*f*1.35, min(1., f*.75)); }',
				{ ...LIGHT, u }
			)
		);
		return { m, u, pos, pts: [], step: (q) => {
			if (q.follow && q.t < q.secs - q.fade) {
				const p = q.follow(q.t);
				if (p) q.pts.unshift(p);
				else q.secs = q.t + q.fade;
			} else q.pts.length > 2 && q.pts.pop();
			if (q.pts.length > RN) q.pts.length = RN;
			u.al.value = clamp((q.secs - q.t) / q.fade);
			const e = cam.position,
				n = q.pts.length;
			for (let i = 0; i < RN; i++) {
				const a = q.pts[Math.min(i, n - 1)] ?? [0, -50, 0],
					b = q.pts[Math.min(i + 1, n - 1)] ?? a,
					c = q.pts[Math.max(0, Math.min(i, n - 1) - 1)] ?? a,
					d = [c[0] - b[0], c[1] - b[1], c[2] - b[2]],
					s = [e.x - a[0], e.y - a[1], e.z - a[2]],
					w = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]],
					// it comes to a point at both ends
					L = (q.width * Math.min(1, (i + 0.5) / 3) * (1 - 0.85 * Math.min(1, i / Math.max(1, n - 1)))) / (Math.hypot(...w) || 1);
				pos.setXYZ(i * 2, a[0] + w[0] * L, a[1] + w[1] * L, a[2] + w[2] * L);
				pos.setXYZ(i * 2 + 1, a[0] - w[0] * L, a[1] - w[1] * L, a[2] - w[2] * L);
			}
			pos.needsUpdate = true;
		} };
	});
	/** `follow(t)` says where the head is after t seconds, or null when it has got there. */
	const ribbon = (width, a, b, follow, secs = 3, fade = 0.35) => {
		const q = ribbons();
		Object.assign(q, { t: 0, secs, fade, width, follow, pts: [] });
		col(q.u, a, b);
		return q;
	};

	// A pillar of light, and a wall of it that runs out along the ground
	const pillarG = new T.CylinderGeometry(1, 1, 1, 32, 1, true).translate(0, 0.5, 0);
	const pillars = pool(12, () => {
		const u = { ...colours(), k: { value: new T.Vector2() } };
		return {
			u,
			m: new T.Mesh(
				pillarG,
				SM(
					'out vec3 n, e; out vec2 q; void main(){ vec4 h = modelMatrix*vec4(position, 1.); q = vec2(atan(position.x, position.z)/6.28319 + .5, position.y); n = normal; e = normalize(uEye - h.xyz); gl_Position = projectionMatrix*viewMatrix*h; }',
					'uniform vec3 ca, cb; uniform vec2 k; in vec3 n, e; in vec2 q; void main(){ float f = abs(dot(normalize(n.xz), normalize(e.xz))); float s = vn(vec2(q.x*26., q.y*2.2 - uT*5.))*.6 + vn(vec2(q.x*60., q.y*4. - uT*9.))*.4; float a = (f*f*.7 + pow(1. - f, 4.)*.45) * (.25 + s) * smoothstep(1., .25, q.y) * k.x; O = vec4(mix(ca, cb, clamp(pow(f, 6.)*s*.9, 0., 1.))*a*.95, min(.9, a*.62)); }',
					{ ...LIGHT, u }
				)
			),
			step: (q) => {
				const f = q.t / q.secs;
				u.k.value.x = clamp(q.t * 16) * (1 - f) ** 1.2;
				const w = q.r * (0.35 + 0.65 * (1 - (1 - clamp(f * 2.5)) ** 3)) * (1 - f * 0.35);
				q.m.scale.set(w, q.h, w);
			}
		};
	});
	const pillar = (x, y, z, r, h, secs, a, b) => {
		const q = pillars();
		Object.assign(q, { t: 0, secs, r, h });
		q.m.position.set(x, y - 0.2, z);
		col(q.u, a, b);
	};
	const rings = pool(5, () => {
		const G = new T.BufferGeometry(),
			n = 72,
			pos = new T.BufferAttribute(new Float32Array((n + 1) * 6), 3),
			up = [],
			id = [];
		for (let i = 0; i <= n; i++) up.push(i / n, 0, i / n, 1);
		for (let i = 0; i < n; i++) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
		G.setAttribute('position', pos);
		G.setAttribute('pq', new T.Float32BufferAttribute(up, 2));
		G.setIndex(id);
		const u = { ...colours(), al: { value: 0 } };
		return {
			u,
			m: new T.Mesh(
				G,
				SM(
					'in vec2 pq; out vec2 q; void main(){ q = pq; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
					'uniform vec3 ca, cb; uniform float al; in vec2 q; void main(){ float s = vn(vec2(q.x*90., q.y*2. - uT*4.)); float k = pow(1. - q.y, 1.6)*(.5 + s); O = vec4(mix(ca, cb, pow(1. - q.y, 5.)) * k * al * 1.2, min(1., k*al*.7)); }',
					{ ...LIGHT, u }
				)
			),
			step: (q) => {
				const f = q.t / q.secs,
					r = q.r * (1 - (1 - f) ** 3);
				u.al.value = (1 - f) ** 1.3;
				for (let i = 0; i <= n; i++) {
					const a = (i / n) * 6.2832,
						x = q.x + Math.sin(a) * r,
						z = q.z + Math.cos(a) * r,
						y = Math.max(at(x, z), 0);
					pos.setXYZ(i * 2, x, y - 0.05, z);
					pos.setXYZ(i * 2 + 1, x + Math.sin(a) * q.tall * 0.35, y + q.tall * (1 - f * 0.5), z + Math.cos(a) * q.tall * 0.35);
				}
				pos.needsUpdate = true;
			}
		};
	});
	const ripple = (x, z, r, tall, secs, a, b) => {
		const q = rings();
		Object.assign(q, { t: 0, secs, x, z, r, tall });
		col(q.u, a, b);
	};

	// A shell of light that swells and thins, and a flash with long rays that always faces the camera
	const ballG = new T.SphereGeometry(1, 32, 22);
	const orbs = pool(8, () => {
		const u = { ...colours(), al: { value: 0 } };
		return {
			u,
			m: new T.Mesh(
				ballG,
				SM(
					'out vec3 n, w, l; void main(){ l = position; vec4 h = modelMatrix * vec4(position, 1.); w = h.xyz; n = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix * viewMatrix * h; }',
					'uniform vec3 ca, cb; uniform float al; in vec3 n, w, l; void main(){ float r = pow(1. - abs(dot(normalize(n), normalize(uEye - w))), 2.2), s = vn(l.xy*5. + uT*2.)*vn(l.zy*6. - uT*2.)*2.; float f = (r*1.2 + .12)*(.6 + s*.7)*al; O = vec4(mix(ca, cb, r*r*.7)*f*1.1, min(1., f*.6)); }',
					{ ...LIGHT, u }
				)
			),
			step: (q) => {
				const f = q.t / q.secs;
				q.m.scale.setScalar(q.r * (1 - (1 - f) ** 3) + 0.05);
				u.al.value = (1 - f) ** 1.4;
			}
		};
	});
	const orb = (x, y, z, r, secs, a, b) => {
		const q = orbs();
		Object.assign(q, { t: 0, secs, r });
		q.m.position.set(x, y, z);
		col(q.u, a, b);
	};
	const cardG = new T.PlaneGeometry(2, 2);
	const flares = pool(14, () => {
		const u = { ...colours(), k: { value: new T.Vector3() } };
		const m = new T.Mesh(
			cardG,
			SM(
				'out vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
				'uniform vec3 ca, cb, k; in vec2 q; void main(){ float r = length(q), a = atan(q.y, q.x) + k.y; float ra = max(0., vn(vec2(cos(a)*4.5 + 9., sin(a)*4.5 + 9.))*1.25 - .15), ray = ra*ra*(1. - smoothstep(.05, 1., r))*1.4*k.z; float cr = max(0., 1. - abs(q.y)/(.05*(1.02 - abs(q.x))))*(1. - abs(q.x)) + max(0., 1. - abs(q.x)/(.05*(1.02 - abs(q.y))))*(1. - abs(q.y)); float core = exp(-r*r*22.) + exp(-r*4.5)*.4*(1. - smoothstep(.5, 1., r)); float f = (ray*.6 + cr*.9 + core)*k.x; O = vec4(mix(ca, cb, clamp(core + cr*.6, 0., 1.))*f*1.35, min(1., f*.6)); }',
				{ ...LIGHT, u, depthTest: false }
			)
		);
		m.renderOrder = 10;
		return { m, u, step: (q) => {
			const f = q.t / q.secs;
			u.k.value.set((1 - f) ** 1.5, q.w + q.t * 0.6, q.rays);
			q.m.scale.setScalar(q.r * (0.55 + 0.45 * (1 - (1 - clamp(f * 3)) ** 3)));
			q.m.quaternion.copy(cam.quaternion);
			if (q.at) q.m.position.set(...q.at(q.t));
		} };
	});
	const flare = (x, y, z, r, secs, a, b, rays = 1, follow = null) => {
		const q = flares();
		Object.assign(q, { t: 0, secs, r, w: R() * 6, rays, at: follow });
		q.m.position.set(x, y, z);
		col(q.u, a, b);
		return q;
	};

	const step = (dt) => {
		for (const q of live) {
			q.m.visible = q.t < q.secs;
			if (!q.m.visible) continue;
			q.t = Math.min(q.secs, q.t + dt);
			q.step(q);
		}
		for (let i = 0; i < N; i++) {
			if (life[i] <= 0) continue;
			life[i] -= dt;
			const k = i * 3,
				f = Math.max(0, life[i] / span[i]);
			v[k + 1] -= heavy[i] * dt;
			P[k] += v[k] * dt;
			P[k + 1] += v[k + 1] * dt;
			P[k + 2] += v[k + 2] * dt;
			if (heavy[i] > 0) {
				const y = at(P[k], P[k + 2]) + 0.06;
				if (P[k + 1] < y) {
					P[k + 1] = y;
					v[k + 1] *= -0.45;
					v[k] *= 0.6;
					v[k + 2] *= 0.6;
				}
			}
			A[k + 2] += dt * (A[k + 1] === 3 ? 1.6 : 4);
			C[i * 4 + 3] = f > 0.6 ? 1 : f / 0.6;
		}
	};
	const draw = (px) => {
		scale.value = px;
		aP.needsUpdate = aC.needsUpdate = aA.needsUpdate = true;
	};
	return { R, spark, burst, circle, plume, splat, slash, ribbon, pillar, ripple, orb, flare, step, draw };
}
