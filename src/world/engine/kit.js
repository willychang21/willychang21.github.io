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
	/** The mesh in pieces, one for each square of `size` metres that has something in it. */
	split(size) {
		const cells = new Map();
		for (let v = 0; v < this.k.length; v += 3) {
			const k = `${Math.floor(this.p[v * 3] / size)},${Math.floor(this.p[v * 3 + 2] / size)}`;
			let part = cells.get(k);
			if (!part) cells.set(k, (part = new Kit()));
			for (let e = v * 3; e < v * 3 + 9; e++) {
				part.p.push(this.p[e]);
				part.n.push(this.n[e]);
				part.c.push(this.c[e]);
				part.q.push(this.q[e]);
			}
			part.k.push(this.k[v], this.k[v + 1], this.k[v + 2]);
		}
		return [...cells.values()].map((part) => {
			const g = part.geo(true);
			g.computeBoundingSphere();
			return g;
		});
	}
	/** `small` packs colours and normals into fewer bytes, for the buildings: a million triangles count on a phone. */
	geo(small = false) {
		const g = new T.BufferGeometry(),
			F = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n));
		F('position', this.p, 3);
		if (small) {
			const n = this.k.length,
				N = new Int16Array(n * 4),
				C = new Uint8ClampedArray(n * 4);
			for (let i = 0; i < n; i++)
				for (let e = 0; e < 3; e++) {
					N[i * 4 + e] = this.n[i * 3 + e] * 32767;
					C[i * 4 + e] = this.c[i * 3 + e] * 255;
				}
			g.setAttribute('normal', new T.BufferAttribute(N, 4, true));
			g.setAttribute('color', new T.BufferAttribute(C, 4, true));
		} else {
			F('normal', this.n, 3);
			F('color', this.c, 3);
		}
		F('mq', this.q, 3);
		F('kd', this.k, 1);
		return g;
	}
}
