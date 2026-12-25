// What a visitor can walk up to: a floating star where each project is told, and the guide.
import * as T from 'three';
import { brush, robot } from './critters.js';
import { Kit } from './kit.js';
import { GUIDE, PLACES, SPOTS } from './terrain.js';

export function makeSpots({ SM, SURF, scene, at, solids, S, still }) {
	// a four-pointed star, thick in the middle
	const star = new T.BufferGeometry(),
		points = [];
	const tip = (i) => [Math.sin((i * Math.PI) / 4) * (i % 2 ? 0.17 : i % 4 ? 0.36 : 0.52), Math.cos((i * Math.PI) / 4) * (i % 2 ? 0.17 : i % 4 ? 0.36 : 0.52)];
	for (let i = 0; i < 8; i++)
		[1, -1].forEach((e) => {
			const a = [...tip(i), 0],
				b = [...tip(i + 1), 0];
			points.push(...[0, 0, 0.13 * e], ...(e > 0 ? b : a), ...(e > 0 ? a : b));
		});
	star.setAttribute('position', new T.Float32BufferAttribute(points, 3));
	star.computeVertexNormals();
	const disc = new T.CircleGeometry(1.5, 48).rotateX(-Math.PI / 2),
		beam = new T.CylinderGeometry(0.16, 0.3, 7, 20, 1, true).translate(0, 3.5, 0);

	const list = SPOTS.map(({ id, place }, i) => {
		const {
				at: [ax, az],
				to: [x, z]
			} = PLACES[place],
			l = Math.hypot(ax - x, az - z),
			fx = (ax - x) / l,
			fz = (az - z) / l,
			// ahead of where he arrives, and to his right
			p = { x: x + fx * 3.4 - fz * 2.6, z: z + fz * 3.4 + fx * 2.6 };
		solids.clear(p, at(p.x, p.z), 2, 0.9);
		const y = at(p.x, p.z),
			found = { value: 0 },
			o = { transparent: true, depthWrite: false, u: { found } };
		const gem = new T.Mesh(
			star,
			SM(
				'out vec3 n, w; void main(){ vec4 h = modelMatrix * vec4(position, 1.); w = h.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * h; }',
				'uniform float found; in vec3 n, w; void main(){ vec3 v = normalize(uEye - w); float f = abs(dot(normalize(n), v)), l = dot(normalize(n), uSun)*.5 + .5; vec3 a = mix(vec3(1.,.70,.16), vec3(.42,.86,.92), found), b = mix(vec3(1.,.97,.74), vec3(.93,1.,1.), found); O = vec4(mix(a, b, l*.8 + .2*f) * 1.12, 1.); }',
				{ u: { found }, side: T.DoubleSide }
			)
		);
		const ring = new T.Mesh(
			disc,
			SM(
				'out vec2 q; void main(){ q = position.xz / 1.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
				'uniform float found; in vec2 q; void main(){ float r = length(q), a = atan(q.y, q.x), e = fwidth(r); float l = smoothstep(.05 + e, .02, abs(r - .8)) + .7*smoothstep(.03 + e, .01, abs(r - .62)) * step(.35, fract(a*1.2732 + uT*.12)); float g = smoothstep(1., 0., r) * .34; O = vec4(mix(vec3(1.,.84,.42), vec3(.55,.95,1.), found), (l + g) * smoothstep(1., .94, r) * mix(1., .55, found)); }',
				o
			)
		);
		const light = new T.Mesh(
			beam,
			SM(
				'out float y; out vec3 n, w; void main(){ vec4 h = modelMatrix * vec4(position, 1.); y = position.y / 7.; w = h.xyz; n = normal; gl_Position = projectionMatrix * viewMatrix * h; }',
				'uniform float found; in float y; in vec3 n, w; void main(){ float f = abs(dot(normalize(n.xz), normalize((uEye - w).xz))); O = vec4(vec3(1.,.90,.58), f*f * (1. - y)*(1. - y) * .55 * (1. - found)); }',
				{ ...o, side: T.DoubleSide }
			)
		);
		ring.position.set(p.x, y + 0.12, p.z);
		light.position.set(p.x, y, p.z);
		ring.renderOrder = light.renderOrder = 4;
		scene.add(gem, ring, light);
		return { id, x: p.x, y, z: p.z, i, gem, light, found };
	});

	const K = new Kit();
	robot(K);
	const { bk, fill, ink } = brush(SM, SURF, 0.02),
		body = K.geo(),
		bot = new T.Group();
	[fill, ink].forEach((m) => {
		const q = new T.Mesh(body, m);
		q.frustumCulled = false;
		bot.add(q);
	});
	scene.add(bot);
	const guide = { id: null, x: GUIDE[0], y: at(...GUIDE), z: GUIDE[1] };

	const draw = (t) => {
		for (const s of list) {
			s.found.value += ((S.found.includes(s.id) ? 1 : 0) - s.found.value) * 0.08;
			s.light.visible = s.found.value < 0.98;
			s.gem.position.set(s.x, s.y + 1.55 + (still ? 0 : Math.sin(t * 1.7 + s.i) * 0.12), s.z);
			s.gem.rotation.y = still ? 0.4 : t * 0.9 + s.i;
		}
		const dx = S.p.x - guide.x,
			dz = S.p.z - guide.z,
			near = Math.hypot(dx, dz) < 9,
			to = near ? Math.atan2(dx, dz) : 0.35;
		bot.position.set(guide.x, guide.y + 1.25 + (still ? 0 : Math.sin(t * 2.1) * 0.08), guide.z);
		bot.rotation.y += Math.atan2(Math.sin(to - bot.rotation.y), Math.cos(to - bot.rotation.y)) * 0.08;
		bot.rotation.z = still ? 0 : Math.sin(t * 1.3) * 0.06;
		bot.scale.setScalar(2.1);
		bk.value = !still && t % 3.7 < 0.13 ? 0.12 : 1;
	};
	return { list: [guide, ...list], draw };
}
