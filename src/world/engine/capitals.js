// Plain block capitals and figures made of straight bars, for the letters that stand on buildings
// as solid things: neon on iron frames, cut-out letters on a fascia, names cut into a wall.
import * as T from 'three';

/** Points on an arc round (x, y), from angle a to b in degrees, `n` steps. */
const arc = (x, y, rx, ry, a, b, n = 5) =>
	Array.from({ length: n + 1 }, (_, i) => {
		const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
		return [x + Math.cos(t) * rx, y + Math.sin(t) * ry];
	});
const O = [arc(0.32, 0.5, 0.32, 0.5, 90, 450, 14)];
/** Each letter: how wide it is, and its strokes as lines of points, 1 high. */
const ABC = {
	A: [0.62, [[0, 0], [0.31, 1], [0.62, 0]], [[0.12, 0.34], [0.5, 0.34]]],
	B: [0.52, [[0, 0], [0, 1], [0.26, 1], ...arc(0.26, 0.76, 0.22, 0.24, 90, -90), [0, 0.52]], [[0.26, 0.52], ...arc(0.28, 0.26, 0.24, 0.26, 90, -90), [0, 0]]],
	C: [0.58, arc(0.33, 0.5, 0.33, 0.5, 48, 312, 10)],
	D: [0.56, [[0, 0], [0, 1], [0.2, 1], ...arc(0.2, 0.5, 0.36, 0.5, 90, -90, 8), [0, 0]]],
	E: [0.46, [[0.46, 1], [0, 1], [0, 0], [0.46, 0]], [[0, 0.52], [0.4, 0.52]]],
	F: [0.46, [[0.46, 1], [0, 1], [0, 0]], [[0, 0.52], [0.38, 0.52]]],
	G: [0.62, [...arc(0.33, 0.5, 0.33, 0.5, 48, 340, 11), [0.62, 0.46], [0.36, 0.46]]],
	H: [0.56, [[0, 0], [0, 1]], [[0.56, 0], [0.56, 1]], [[0, 0.52], [0.56, 0.52]]],
	I: [0, [[0, 0], [0, 1]]],
	J: [0.4, [[0.4, 1], [0.4, 0.22], ...arc(0.2, 0.22, 0.2, 0.22, 0, -170)]],
	K: [0.54, [[0, 0], [0, 1]], [[0.52, 1], [0, 0.42]], [[0.18, 0.62], [0.54, 0]]],
	L: [0.44, [[0, 1], [0, 0], [0.44, 0]]],
	M: [0.7, [[0, 0], [0.06, 1], [0.35, 0.2], [0.64, 1], [0.7, 0]]],
	N: [0.58, [[0, 0], [0, 1], [0.58, 0], [0.58, 1]]],
	O: [0.64, ...O],
	P: [0.5, [[0, 0], [0, 1], [0.26, 1], ...arc(0.26, 0.74, 0.24, 0.26, 90, -90), [0, 0.48]]],
	Q: [0.64, ...O, [[0.4, 0.24], [0.62, -0.04]]],
	R: [0.54, [[0, 0], [0, 1], [0.26, 1], ...arc(0.26, 0.75, 0.24, 0.25, 90, -90), [0, 0.5]], [[0.24, 0.5], [0.54, 0]]],
	S: [0.5, [...arc(0.25, 0.75, 0.24, 0.25, 30, 250, 7), ...arc(0.25, 0.26, 0.25, 0.26, 80, -150, 8)]],
	T: [0.56, [[0, 1], [0.56, 1]], [[0.28, 1], [0.28, 0]]],
	U: [0.54, [[0, 1], [0, 0.28], ...arc(0.27, 0.28, 0.27, 0.28, 180, 360, 7), [0.54, 1]]],
	V: [0.6, [[0, 1], [0.3, 0], [0.6, 1]]],
	W: [0.9, [[0, 1], [0.22, 0], [0.45, 0.86], [0.68, 0], [0.9, 1]]],
	X: [0.56, [[0, 0], [0.56, 1]], [[0, 1], [0.56, 0]]],
	Y: [0.56, [[0, 1], [0.28, 0.46], [0.56, 1]], [[0.28, 0.46], [0.28, 0]]],
	Z: [0.52, [[0, 1], [0.52, 1], [0, 0], [0.52, 0]]],
	0: [0.5, arc(0.25, 0.5, 0.25, 0.5, 90, 450, 12)],
	1: [0.12, [[-0.06, 0.8], [0.12, 1], [0.12, 0]]],
	2: [0.48, [...arc(0.24, 0.74, 0.24, 0.26, 160, -30, 6), [0, 0], [0.5, 0]]],
	3: [0.48, arc(0.22, 0.75, 0.23, 0.25, 150, -90, 7), arc(0.22, 0.25, 0.26, 0.26, 90, -150, 7)],
	4: [0.52, [[0.38, 0], [0.38, 1], [0, 0.32], [0.54, 0.32]]],
	5: [0.48, [[0.44, 1], [0.08, 1], [0.04, 0.56], ...arc(0.22, 0.32, 0.26, 0.32, 110, -140, 7)]],
	6: [0.5, [[0.4, 1], [0.08, 0.5]], arc(0.25, 0.3, 0.25, 0.3, 0, 360, 9)],
	7: [0.48, [[0, 1], [0.48, 1], [0.14, 0]]],
	8: [0.5, arc(0.25, 0.75, 0.21, 0.25, 90, 450, 9), arc(0.25, 0.26, 0.25, 0.26, 90, 450, 9)],
	9: [0.5, [[0.1, 0], [0.42, 0.5]], arc(0.25, 0.7, 0.25, 0.3, 0, 360, 9)],
	'-': [0.3, [[0, 0.5], [0.3, 0.5]]],
	' ': [0.24]
};
/** How wide a word is when its letters are 1 high. */
const long = (text, gap) => [...text].reduce((n, c) => n + ABC[c][0] + gap, -gap);

/**
 * The shape of `text` in capitals h high, centred on (0, 0): strokes `fat` wide (of the height) and `deep` thick,
 * or flat where deep is 0. `gap` is the space between letters and `wide` stretches them, both of the height.
 */
export const capitals = (text, h, { fat = 0.13, deep = 0.1, gap = 0.2, wide = 1 } = {}) => {
	const P = [],
		N = [],
		quad = (a, b, c, d, n) => {
			P.push(...a, ...b, ...c, ...a, ...c, ...d);
			for (let i = 0; i < 6; i++) N.push(...n);
		};
	let x = -long(text, gap) / 2;
	for (const c of text) {
		const [w, ...lines] = ABC[c];
		for (const line of lines)
			for (let i = 0; i < line.length - 1; i++) {
				const at = (p) => [(x + p[0]) * wide * h, (p[1] - 0.5) * h],
					[ax, ay] = at(line[i]),
					[bx, by] = at(line[i + 1]),
					l = Math.hypot(bx - ax, by - ay);
				if (l < 1e-4) continue;
				// where two bars meet, both run on far enough to close the corner
				const u = [(bx - ax) / l, (by - ay) / l],
					f = (fat * h) / 2,
					turn = (p, o) => {
						if (!p || !o) return 0;
						const [cx, cy] = at(p),
							[dx, dy] = at(o),
							m = Math.hypot(dx - cx, dy - cy) || 1,
							cos = ((dx - cx) * u[0] + (dy - cy) * u[1]) / m;
						return f * Math.min(1, Math.tan(Math.acos(Math.max(-1, Math.min(1, cos))) / 2));
					},
					e = turn(line[i - 1], line[i]),
					g = turn(line[i + 1], line[i + 2]),
					q = [[ax - u[0] * e, ay - u[1] * e, -1], [bx + u[0] * g, by + u[1] * g, -1], [bx + u[0] * g, by + u[1] * g, 1], [ax - u[0] * e, ay - u[1] * e, 1]].map(([p, r, s]) => [p - u[1] * f * s, r + u[0] * f * s]),
					// bars that meet lie a hair apart, or their faces would flicker
					z = deep / 2 + (i % 2) * 0.004;
				quad(...q.map((p) => [...p, z]), [0, 0, 1]);
				if (!deep) continue;
				quad(...[...q].reverse().map((p) => [...p, -z]), [0, 0, -1]);
				for (let k = 0; k < 4; k++) {
					const a = q[k],
						b = q[(k + 1) % 4],
						m = Math.hypot(b[0] - a[0], b[1] - a[1]);
					quad([...a, -z], [...b, -z], [...b, z], [...a, z], [(b[1] - a[1]) / m, -(b[0] - a[0]) / m, 0]);
				}
			}
		x += w + gap;
	}
	const g = new T.BufferGeometry();
	g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
	g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
	g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2));
	return g;
};
