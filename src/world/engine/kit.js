import * as T from 'three';

export const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
/**
 * Gathers coloured parts into one mesh, so the whole village is a single draw call.
 * `m` picks the surface pattern (see SURF in shading.js); `k` makes a part shiny.
 */
export class Kit {
	constructor() {
		this.p = [];
		this.n = [];
		this.c = [];
		this.q = [];
		this.k = [];
		this.base = new T.Matrix4();
	}
	add(g, col, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], m = 0, k = 0, uv = null } = {}) {
		if (g.index) g = g.toNonIndexed();
		if (typeof s === 'number') s = [s, s, s];
		const M = new T.Matrix4()
				.compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s))
				.premultiply(this.base),
			N = new T.Matrix3().getNormalMatrix(M),
			v = new T.Vector3(),
			h = typeof col === 'string' ? hex(col) : col,
			a = g.attributes;
		for (let i = 0; i < a.position.count; i++) {
			v.fromBufferAttribute(a.position, i).applyMatrix4(M);
			this.p.push(v.x, v.y, v.z);
			v.fromBufferAttribute(a.normal, i).applyMatrix3(N).normalize();
			this.n.push(v.x, v.y, v.z);
			this.c.push(h[0], h[1], h[2]);
			this.q.push(
				a.uv && uv ? a.uv.getX(i) * uv[0] : a.uv ? a.uv.getX(i) : 0,
				a.uv && uv ? a.uv.getY(i) * uv[1] : a.uv ? a.uv.getY(i) : 0,
				m
			);
			this.k.push(k);
		}
		return this;
	}
	geo() {
		const g = new T.BufferGeometry(),
			F = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n));
		F('position', this.p, 3);
		F('normal', this.n, 3);
		F('color', this.c, 3);
		F('mq', this.q, 3);
		F('kd', this.k, 1);
		return g;
	}
}
