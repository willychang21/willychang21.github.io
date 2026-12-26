// Feathers, solid ones: for Willy's bow and for his swallows.
import * as T from 'three';

const V = (p) => new T.Vector3(...p);

/** A tube along `points` whose radius follows `r(u)`. */
export function horn(points, r, n = 28, sides = 9) {
	const curve = new T.CatmullRomCurve3(points.map(V)),
		g = new T.TubeGeometry(curve, n, 1, sides),
		P = g.attributes.position,
		c = new T.Vector3(),
		v = new T.Vector3();
	for (let i = 0; i <= n; i++) {
		curve.getPointAt(i / n, c);
		for (let j = 0; j <= sides; j++) {
			const k = i * (sides + 1) + j;
			v.fromBufferAttribute(P, k).sub(c).multiplyScalar(r(i / n)).add(c);
			P.setXYZ(k, v.x, v.y, v.z);
		}
	}
	return g;
}

/**
 * A feather as a closed, thin body: its quill at the origin, `l` long up the y axis, `w` wide to each side.
 * It curves aside by `bend` and hollows by `cup`; its edge has splits. uv is across (-1 to 1) and along (0 to 1).
 */
export function quill(l, w, { bend = 0, cup = 0.15, thick = 0.035, seed = 0, splits = 3 } = {}) {
	const n = 22,
		m = 6,
		P = [],
		Q = [],
		I = [];
	const wide = (u, e) => {
		// narrow at the quill, full past the middle, and a rounded point; one side is fuller
		const body = Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.07) ** 0.82) ** 0.72,
			f = (u * splits + (e > 0 ? 0.35 : 0) + seed * 0.37) % 1,
			split = u > 0.25 && u < 0.93 ? 1 - 0.2 * f ** 7 : 1;
		return w * (e > 0 ? 1 : 0.72) * (u < 0.09 ? 0.12 : body) * split;
	};
	for (const face of [1, -1])
		for (let i = 0; i <= n; i++)
			for (let j = 0; j <= m; j++) {
				const u = i / n,
					v = (j / m) * 2 - 1,
					x = v * wide(u, v),
					y = u * l + Math.abs(v) * w * 0.55 * u,
					edge = 1 - v * v;
				P.push(x + bend * u * u, y - Math.abs(bend) * u * u * 0.25, -cup * w * v * v + (face * thick * w * (0.25 + edge)) / 2);
				Q.push(v, u);
			}
	const row = m + 1,
		half = (n + 1) * row;
	for (let i = 0; i < n; i++)
		for (let j = 0; j < m; j++) {
			const a = i * row + j,
				b = a + half;
			I.push(a, a + 1, a + row + 1, a, a + row + 1, a + row, b, b + row + 1, b + 1, b, b + row, b + row + 1);
		}
	for (let i = 0; i < n; i++)
		for (const j of [0, m]) {
			const a = i * row + j,
				c = a + half;
			if (j) I.push(a, c, c + row, a, c + row, a + row);
			else I.push(a, c + row, c, a, a + row, c + row);
		}
	const g = new T.BufferGeometry();
	g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
	g.setAttribute('uv', new T.Float32BufferAttribute(Q, 2));
	g.setIndex(I);
	g.computeVertexNormals();
	return g;
}
