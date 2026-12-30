// NVIDIA's headquarters, the Googleplex and the Golden Gate Bridge.
import * as T from 'three';
import { capitals } from './capitals.js';
import { masonry } from './taiwan.js';
import { rnd } from './terrain.js';

export function bay(K, at, B, solids, sign) {
	const { BX, CY, SP, TUBE, EX, O, V } = B,
		{ put, mix } = masonry(K, B),
		done = () => K.base.identity();
	/** A straight round bar between two points. */
	const bar = (a, b, r, c = '#fbfbf8', n = 6) => {
		const p = V(...a), q = V(...b), g = CY(r, r, p.distanceTo(q), n);
		g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), q.clone().sub(p).normalize()));
		K.add(g, c, { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] });
	};

	/**
	 * NVIDIA's two halls in Santa Clara as one sees them from the expressway: on the left the three-cornered one with a
	 * glass triangle in its roof, on the right the six-sided one, both a low white mountain of flat triangles full of
	 * small skylights over leaning dark glass; between them the white trellis on three branching trees.
	 */
	const nvidia = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			BLACK = '#1d2126',
			white = '#f5f6f4',
			glass = '#27474f',
			G = 0.3, // the paving
			// the plan was read off an air picture; this turns its places into ours
			pt = (u, v) => [(u - 722) * 0.039 - 11.5, (v - 560) * 0.039 - 4];
		O(x, y, z, ry);
		const facet = (a, b, c, col, o = {}) => {
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3));
			g.setAttribute('uv', new T.Float32BufferAttribute([a[0], a[2], b[0], b[2], c[0], c[2]], 2));
			g.computeVertexNormals();
			K.add(g, col, o);
		};
		/** One hall: its corners clockwise seen from above, the height of the eave at each and of the roof within. */
		const hall = (corners, eave, inner, peak, seed, hole, doors) => {
			const P = corners.map(([u, v]) => pt(u, v)), n = P.length, c = P.reduce((q, p) => [q[0] + p[0] / n, q[1] + p[1] / n], [0, 0]);
			const at2 = (k, s, h) => [c[0] + (P[k % n][0] - c[0]) * s, h, c[1] + (P[k % n][1] - c[1]) * s];
			const E = P.map((_, i) => at2(i, 1, eave[i])),
				I = P.map((_, i) => { const a = at2(i, 0.62, inner[i]), b = at2(i + 1, 0.62, inner[(i + 1) % n]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (i % 2 ? 0.25 : -0.05), (a[2] + b[2]) / 2]; }),
				C = [c[0], peak, c[1]], tris = [];
			for (let i = 0; i < n; i++) { const j = (i + 1) % n; tris.push([E[i], I[i], E[j]], [E[j], I[i], I[j]], [I[i], C, I[j]]); }
			const tint = ['#f6f7f5', '#eceeec', '#fbfcfa', '#e4e7e6'];
			tris.forEach((t, i) => facet(t[0], t[1], t[2], tint[(i * 5 + seed) % 4]));
			tris.forEach((t) => [[0, 1], [1, 2]].forEach(([a, b]) => bar([t[a][0], t[a][1] - 0.01, t[a][2]], [t[b][0], t[b][1] - 0.01, t[b][2]], 0.045, '#d5dad9', 4)));
			/** The height and the slope of the roof over a place, or nothing outside it. */
			const over = (a, b) => {
				for (const [p, q, r] of tris) {
					const d = (q[2] - r[2]) * (p[0] - r[0]) + (r[0] - q[0]) * (p[2] - r[2]), u = ((q[2] - r[2]) * (a - r[0]) + (r[0] - q[0]) * (b - r[2])) / d, v = ((r[2] - p[2]) * (a - r[0]) + (p[0] - r[0]) * (b - r[2])) / d;
					if (u >= 0 && v >= 0 && u + v <= 1) return u * p[1] + v * q[1] + (1 - u - v) * r[1];
				}
				return null;
			};
			// skylights: little triangles that all point the same way, in rows, thinner towards the edge
			for (let i = -13; i <= 13; i++) for (let j = -13; j <= 13; j++) {
				const a = c[0] + (i + (j % 2 ? 0.5 : 0)) * 0.96, b = c[1] + j * 0.86, s = 0.17;
				if (rnd(i * 31 + j * 17 + seed) < 0.24 || (hole && Math.hypot(a - hole[0], b - hole[1]) < 1.9)) continue;
				const q = [[a - s, b + s * 0.7], [a + s, b + s * 0.7], [a, b - s]], h = q.map(([e, f]) => over(e, f)), k = 1.17;
				if (h.some((e) => e === null) || over(c[0] + (a - c[0]) * k, c[1] + (b - c[1]) * k) === null) continue;
				facet(...q.map(([e, f], m) => [e, h[m] + 0.05, f]), rnd(i + j * 9) > 0.96 ? '#33464d' : '#8fabb1', { m: 4 });
			}
			// a deep white edge, the soffit under it, and glass that leans outwards on its way up
			for (let i = 0; i < n; i++) {
				const j = (i + 1) % n, lo = (p, d) => [p[0], p[1] - d, p[2]], a = E[i], b = E[j], t0 = at2(i, 0.9, eave[i] - 0.45), t1 = at2(j, 0.9, eave[j] - 0.45), f0 = at2(i, 0.84, 0), f1 = at2(j, 0.84, 0);
				K.add(quad(a, b, lo(b, 0.28), lo(a, 0.28)), white);
				K.add(quad(lo(a, 0.28), lo(b, 0.28), t1, t0), '#cfd4d2', { m: 7 });
				K.add(quad(t0, t1, f1, f0), glass, { m: 4 });
				const L = Math.hypot(f1[0] - f0[0], f1[2] - f0[2]), m = Math.max(2, Math.round(L / 1.05)), on = (u, v) => [0, 1, 2].map((k) => { const p = f0[k] + (f1[k] - f0[k]) * u, q = t0[k] + (t1[k] - t0[k]) * u; return p + (q - p) * v; });
				for (let k = 0; k <= m; k++) bar(on(k / m, 0), on(k / m, 1), 0.04, BLACK, 4);
				[0.24, 0.45, 0.65, 0.84].forEach((v) => bar(on(0, v), on(1, v), 0.035, BLACK, 4));
				// a few panes a shade lighter, and warm light behind the lowest row
				for (let k = 0; k < m; k++) if (rnd(k * 7 + i * 13 + seed) > 0.55) { const r = (k * 3 + i) % 4, v = [0.24, 0.45, 0.65, 0.84, 1]; const q = [on((k + 0.05) / m, v[r + 1] - 0.02), on((k + 0.95) / m, v[r + 1] - 0.02), on((k + 0.95) / m, v[r] + 0.02), on((k + 0.05) / m, v[r] + 0.02)]; const o = [f1[2] - f0[2], 0, -(f1[0] - f0[0])].map((e) => (-e / L) * 0.02); K.add(quad(...q.map((p) => [p[0] - o[0], p[1], p[2] - o[2]])), r < 2 ? '#3a6670' : '#33585f', { m: 4 }); }
				if (i === doors) {
					const mid = on(0.5, 0), ang = Math.atan2(-(f1[2] - f0[2]), f1[0] - f0[0]);
					put(mid[0], G, mid[2], ang + Math.PI, () => {
						K.add(BX(7.6, 2.6, 0.5), '#c9d0cf', { p: [0, 1.25, 0.1] });
						for (let k = 0; k < 5; k++) K.add(BX(1.24, 2.3, 0.06), '#ffe3a6', { p: [(k - 2) * 1.44, 1.2, 0.36], m: 6 }).add(BX(1.24, 0.06, 0.08), '#8d9696', { p: [(k - 2) * 1.44, 1.05, 0.38] }).add(BX(0.05, 2.3, 0.08), '#8d9696', { p: [(k - 2) * 1.44, 1.2, 0.38] });
						K.add(BX(8.2, 0.14, 1.3), white, { p: [0, 2.66, 0.5] });
						K.add(capitals(seed ? '2888' : '2788', 0.36, { fat: 0.17, deep: 0.05, gap: 0.24 }), white, { p: [2.2, 2.98, 0.6] });
					});
				}
			}
			// the floor it stands on
			for (let i = 0; i < n; i++) { const a = at2(i, 0.94, G), b = at2(i + 1, 0.94, G); facet(a, [c[0], G, c[1]], b, '#cfcac0', { m: 14 }); K.add(quad(a, b, [b[0], -1.4, b[2]], [a[0], -1.4, a[2]]), '#bdb7ab'); }
			// solid: the walls up to the eave, then the roof in three steps
			const flat = (s) => P.map((_, i) => { const p = at2(i, s, 0); return [p[0], p[2]]; }), S = (s, a, b) => solids.outline(flat(s), x, z, ry, y + a, y + b);
			const e0 = Math.min(...eave);
			S(0.9, -2, e0);
			S(1, e0 - 0.7, e0 + 0.25);
			S(0.84, e0, (e0 + Math.max(...inner)) / 2 + 0.1);
			S(0.6, e0, Math.max(...inner));
			S(0.3, e0, peak);
			return over;
		};
		/** A flat piece with four corners, seen from the side where they run clockwise. */
		const quad = (a, b, c, d) => {
			const g = new T.BufferGeometry(), l = Math.hypot(b[0] - a[0], b[2] - a[2]);
			g.setAttribute('position', new T.Float32BufferAttribute([...a, ...c, ...b, ...a, ...d, ...c], 3));
			g.setAttribute('uv', new T.Float32BufferAttribute([0, a[1], l, c[1], l, b[1], 0, a[1], 0, d[1], l, c[1]], 2));
			g.computeVertexNormals();
			return g;
		};
		const eye = pt(362, 520);
		const left = hall([[683, 433], [560, 690], [435, 857], [287, 857], [165, 680], [42, 437], [120, 303], [607, 303]], [5.2, 6.4, 5, 5, 6, 4.8, 5, 5], [7.4, 7.6, 7, 7, 7.6, 7.3, 7.2, 7.2], 8.3, 0, eye, 0);
		hall([[1418, 463], [1217, 815], [923, 812], [752, 515], [887, 267], [1313, 264]], [4.8, 5, 6.2, 5.6, 5, 5], [7, 7.4, 7.6, 7.4, 7.1, 7.2], 8.4, 3, null, 2);
		// the glass triangle in the left roof, and the dark well with its fans below it
		{
			const q = [[326, 550], [398, 550], [362, 490]].map(([u, v]) => { const p = pt(u, v); return [p[0], left(...p) + 0.12, p[1]]; }), t = [eye[0], left(...eye) + 0.75, eye[1] + 0.45], w = [[326, 552], [398, 552], [362, 604]].map(([u, v]) => { const p = pt(u, v); return [p[0], left(...p) + 0.08, p[1]]; });
			[[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => { facet(q[a], q[b], t, '#4e8b8a', { m: 4 }); bar(q[a], q[b], 0.08, white); bar(q[a], t, 0.05, white); });
			facet(w[1], w[0], w[2], '#4a5355');
			[0, 1, 2].forEach((i) => { const p = pt(362, 562 + i * 13); K.add(CY(0.19, 0.19, 0.1, 10), '#c9cecd', { p: [p[0], left(...p) + 0.16, p[1]] }); });
		}
		// ── the court between the halls ──
		{
			const pave = [[600, 470], [735, 470], [842, 640], [900, 812], [880, 850], [470, 850], [560, 700], [665, 480]].map(([u, v]) => pt(u, v)), c = pt(705, 690);
			pave.forEach((p, i) => { const q = pave[(i + 1) % pave.length]; facet([p[0], G - 0.02, p[1]], [c[0], G - 0.02, c[1]], [q[0], G - 0.02, q[1]], '#d2cec5', { m: 14 }); K.add(quad([p[0], G - 0.02, p[1]], [q[0], G - 0.02, q[1]], [q[0], -1.4, q[1]], [p[0], -1.4, p[1]]), '#bdb7ab'); });
			K.add(CY(1.9, 1.9, 0.03, 28), '#7b7f80', { p: [c[0] + 1, G, c[1] + 2.6], m: 5 });
		}
		// the trellis: triangles hung like three funnels, low where a tree stands and high between
		{
			const s = 2.62, h = (s * Math.sqrt(3)) / 2, [mx, mz] = pt(709, 672), rows = [2, 3, 4, 5, 4], N = {}, low = { '1,1': 1, '3,1': 1, '3,3': 1 };
			rows.forEach((m, r) => { for (let i = 0; i < m; i++) N[`${r},${i}`] = [mx + (i - (m - 1) / 2) * s, low[`${r},${i}`] ? 4.1 : 7.4 + 0.5 * Math.sin(r * 2 + i * 1.7), mz + (r - 2) * h]; });
			const T3 = [];
			for (let r = 0; r < 4; r++) {
				const grow = rows[r + 1] > rows[r];
				for (let i = 0; i < rows[r]; i++) {
					if (grow) { T3.push([[r, i], [r + 1, i], [r + 1, i + 1]]); if (i + 1 < rows[r]) T3.push([[r, i], [r + 1, i + 1], [r, i + 1]]); } else { if (i > 0) T3.push([[r, i], [r + 1, i - 1], [r + 1, i]].filter(([, k]) => k < rows[r + 1])); if (i + 1 < rows[r]) T3.push([[r, i], [r + 1, i], [r, i + 1]]); }
				}
			}
			const seen = {};
			T3.filter((t) => t.length === 3).forEach((t) => {
				const q = t.map(([r, i]) => N[`${r},${i}`]), k = Math.max(0, t.findIndex(([r, i]) => low[`${r},${i}`])), A = q[k], B1 = q[(k + 1) % 3], C1 = q[(k + 2) % 3];
				t.forEach((_, i) => { const a = t[i], b = t[(i + 1) % 3], id = [a, b].map(String).sort().join('|'); if (seen[id]) return; seen[id] = 1; const p = q[i], w = q[(i + 1) % 3]; bar(p, w, 0.11, white); bar([p[0], p[1] - 0.55, p[2]], [w[0], w[1] - 0.55, w[2]], 0.06, white, 5); for (let e = 0; e < 4; e++) { const f = (u, d) => [0, 1, 2].map((m) => p[m] + (w[m] - p[m]) * u - (m === 1 ? d : 0)); bar(f(e / 4, 0), f((e + 0.5) / 4, 0.55), 0.035, white, 4); bar(f((e + 0.5) / 4, 0.55), f((e + 1) / 4, 0), 0.035, white, 4); } });
				// beams that run round the funnel, each with a row of dark solar panels
				for (let e = 1; e < 6; e++) {
					const u = e / 6 + 0.05, a = A.map((v, m) => mix(v, B1[m], u)), b = A.map((v, m) => mix(v, C1[m], u)), l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
					if (l < 0.5) continue;
					bar(a, b, 0.035, white, 4);
					const g = BX(l * 0.8, 0.04, 0.2);
					g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(1, 0, 0), V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()));
					K.add(g, '#2b3541', { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.07, (a[2] + b[2]) / 2], k: 1 });
				}
			});
			// the trees: a foot, three stems, and branches out to the corners round each funnel
			[[1, 1], [3, 1], [3, 3]].forEach(([r, i]) => {
				const p = N[`${r},${i}`];
				K.add(CY(0.75, 0.85, 0.3, 14), '#c6c3bb', { p: [p[0], G + 0.1, p[2]] });
				for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2, q = (w, v) => [p[0] + Math.cos(a) * w, v, p[2] + Math.sin(a) * w]; bar(q(0.24, G), q(0.34, 2.1), 0.11, white); bar(q(0.34, 2.1), q(0.8, 3.4), 0.09, white); bar(q(0.8, 3.4), q(1.45, 5.55), 0.07, white); }
				solids.round(...((a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)])(p[0], p[2]), 0.7, y - 2, y + 4.4);
				solids.round(...((a, b) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)])(p[0], p[2]), 1.5, y + 4, y + 5.8);
			});
			const canopy = [N['3,4'], N['4,3'], N['4,0'], N['3,0'], N['0,0'], N['0,1']].map((p) => [p[0], p[2]]);
			solids.outline(canopy, x, z, ry, y + 5.8, y + 8.1);
			// the pod in the middle, woven of timber like a nest, with a footbridge into the left hall
			put(mx, 2.35, mz - 0.55, 0, () => {
				for (let i = 0; i < 6; i++) { const a = (i / 5) * Math.PI, w = 1.15 + Math.sin(a) * 0.45; K.add(new T.TorusGeometry(w, 0.075, 5, 26), i % 2 ? '#8d5b3c' : '#a87350', { p: [0, i * 0.22, 0], r: [Math.PI / 2, 0, 0] }); }
				for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; K.add(BX(0.05, 0.9, 0.05), white, { p: [Math.sin(a) * 1.62, 0.55, Math.cos(a) * 1.62] }); }
				K.add(CY(1.2, 1.2, 0.08, 24), '#c9a27c', { p: [0, 0.05, 0], m: 7 });
				[0, 2.1, 4.2].forEach((a) => bar([Math.sin(a) * 0.5, -2.1, Math.cos(a) * 0.5], [Math.sin(a) * 0.95, 0, Math.cos(a) * 0.95], 0.09, white));
			});
			const [ex, ez] = pt(570, 668);
			const from = [mx - 1.4, mz - 0.55], n = Math.hypot(ex - from[0], ez - from[1]), a = Math.atan2(-(ez - from[1]), ex - from[0]);
			put((ex + from[0]) / 2, 2.4, (ez + from[1]) / 2, a, () => { K.add(BX(n + 0.6, 0.14, 0.9), '#e3e5e1'); [-1, 1].forEach((q) => { K.add(BX(n + 0.4, 0.05, 0.05), white, { p: [0, 0.6, q * 0.42] }); for (let i = 0; i < 7; i++) K.add(BX(0.04, 0.6, 0.04), white, { p: [(i / 6 - 0.5) * n, 0.3, q * 0.42] }); }); });
			const at3 = (p, q) => [x + p * Math.cos(ry) + q * Math.sin(ry), z - p * Math.sin(ry) + q * Math.cos(ry)];
			solids.round(...at3(mx, mz - 0.55), 1.7, y + 2.2, y + 3.6);
			solids.box(...at3((ex + from[0]) / 2, (ez + from[1]) / 2), ry + a, n + 0.5, 0.95, y + 2.3, y + 3);
		}
		// grass banks with rows of slim trees, timber blocks to sit on, dark parasols
		const slim = (a, b, h, c = '#6fa045') => { K.add(CY(0.05, 0.07, 1, 5), '#7a5c48', { p: [a, G + 0.5, b] }).add(SP(0.42, 7, 6), c, { p: [a, G + 0.5 + h / 2, b], s: [1, h / 0.9, 1] }); };
		[[[620, 505], 1.8, 1], [[830, 795], 1.5, 0.9], [[520, 838], 1.7, 0.8]].forEach(([[u, v], a, b], i) => { const p = pt(u, v); K.add(SP(1, 18, 8), i === 1 ? '#8bb653' : '#7dae4c', { p: [p[0], G - 0.1, p[1]], s: [a, 0.55, b] }); });
		[[596, 505, 2.6], [620, 495, 3], [646, 505, 2.7], [668, 500, 2.4], [815, 800, 2.4], [845, 795, 2.7], [505, 840, 2.4], [538, 838, 2.7], [700, 490, 2.8], [728, 500, 2.4]].forEach(([u, v, h], i) => slim(...pt(u, v), h, i % 4 === 3 ? '#d9c246' : i % 2 ? '#6fa045' : '#83b14f'));
		[[652, 805, 0.4], [745, 822, -0.3], [690, 800, 0.9]].forEach(([u, v, a]) => { const p = pt(u, v); K.add(BX(1.2, 0.42, 0.6), '#a9683f', { p: [p[0], G + 0.2, p[1]], r: [0, a, 0], m: 7 }); });
		[[610, 800], [800, 640], [770, 560]].forEach(([u, v]) => { const [a, b] = pt(u, v); K.add(CY(0.03, 0.03, 2.1, 5), BLACK, { p: [a, G + 1.05, b] }).add(new T.ConeGeometry(0.85, 0.42, 8), '#2b2f33', { p: [a, G + 2.05, b] }).add(CY(0.36, 0.36, 0.05, 10), '#b98a62', { p: [a, G + 0.75, b] }); });
		// the name: a low pale wall before the left hall, a tall dark stone before the right one
		put(-19.3, 0, 9.6, 0.06, () => { K.add(BX(5.4, 2, 0.5), '#dedfda', { p: [0, 0.85, 0] }).add(BX(5.7, 0.12, 0.7), white, { p: [0, 1.9, 0] }); sign('nvidia', 4.4, 1.21, [0, 0.95, 0.27]); });
		put(0.4, 0, 9.4, -0.06, () => { K.add(BX(3.7, 2.5, 0.5), BLACK, { p: [0, 1.1, 0] }).add(BX(4, 0.4, 0.8), '#8b8f8e', { p: [0, 0, 0] }); sign('nvidiaDark', 3.2, 0.88, [0, 1.35, 0.27], [0, 0, 0], 6); });
		for (let i = 0; i < 34; i++) { const a = i < 17 ? -22.6 + i * 0.4 : -2 + (i - 17) * 0.3, c = 10.2 + ((i * 7) % 5) * 0.1; for (let k = 0; k < 4; k++) K.add(new T.ConeGeometry(0.05, 0.6, 4), k % 2 ? '#b9b45c' : '#8fae58', { p: [a + Math.sin(k * 1.6) * 0.16, 0.25, c + Math.cos(k * 1.6) * 0.16], r: [Math.cos(k * 1.6) * 0.45, 0, -Math.sin(k * 1.6) * 0.45] }); }
		done();
		solids.box(x, z, ry, 5.6, 0.7, y - 2, y + 2, -19.3, 9.6);
		solids.box(x, z, ry, 4, 0.8, y - 2, y + 2.4, 0.4, 9.4);
	};

	/**
	 * The Googleplex, 1600 Amphitheatre Parkway in Mountain View, after air pictures and photographs: buildings 43 (north),
	 * 40 and 41 (south) and 42 (west) round their court. One arrives from the east, as over the plaza with the bicycles:
	 * on the left the dark curved glass of 40 with the name on it, on the right the silver prow of 43 under which
	 * the drive passes, and between them the path to the court with its parasols and the crossed beams of the café.
	 * North is to the right (+x), east to the front (+z).
	 */
	const googleplex = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			S = 0.0276,
			G = 0.17, // the paving
			white = '#eef0ef',
			metal = '#b9c0c3',
			violet = '#5a5cb4',
			amber = '#f2b233',
			// the plan was read off an air picture, 0.22 m to the dot; this turns its places into ours
			pt = ([u, v]) => [(565 - v) * S, (u - 455) * S],
			// building 42, which stands further off, is drawn in a little
			far = (P) => P.map(([u, v]) => [200 + (u - 200) * 0.88, 520 + (v - 520) * 0.88]),
			at2 = ([a, b]) => [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)];
		O(x, y, z, ry);
		const poly = (P) => P.map(pt);
		/** Builds f on a place of the picture, h up and turned by a. */
		const stand = (c, h, a, f) => put(pt(c)[0], h, pt(c)[1], a, f);
		const face = (w, h, c, p, o = {}) => K.add(new T.PlaneGeometry(w, h), c, { p, uv: [w, h], ...o });
		const box = (w, h, d, c, p, o = {}) => K.add(BX(w, h, d), c, { p, ...o });
		/** An outline on the ground from corners in the picture, clockwise as seen from above, cut into triangles, less its `holes`. */
		const cut = (P, holes = []) => {
			const v = (Q) => Q.map(([a, b]) => new T.Vector2(a, b)),
				all = [P, ...holes].flat();
			return T.ShapeUtils.triangulateShape(v(P), holes.map(v)).map((t) => (([a, b, c]) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, b, c] : [a, c, b]))(t.map((i) => all[i])));
		};
		/** A floor, a lawn or a roof with that outline, `h` high or h(a, b). */
		const flat = (P, h, c, o = {}, holes = []) => {
			const g = new T.BufferGeometry(),
				q = cut(P, holes).flatMap(([a, b, d]) => [a, d, b]),
				up = typeof h === 'function' ? h : () => h;
			g.setAttribute('position', new T.Float32BufferAttribute(q.flatMap(([a, b]) => [a, up(a, b), b]), 3));
			g.setAttribute('uv', new T.Float32BufferAttribute(q.flat(), 2));
			g.computeVertexNormals();
			K.add(g, c, o);
		};
		/** The underside of something that hangs over people. */
		const under = (P, h, c) => {
			const g = new T.BufferGeometry();
			g.setAttribute('position', new T.Float32BufferAttribute(cut(P).flatMap((t) => t.flatMap(([a, b]) => [a, h, b])), 3));
			g.computeVertexNormals();
			K.add(g, c);
		};
		/** The same outline as solid pieces without hollows: triangles, joined as long as they stay so. */
		const solid = (P, lo, hi, holes = []) => {
			const L = cut(P, holes),
				same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6,
				bulges = (Q) => Q.every((a, i) => { const b = Q[(i + 1) % Q.length], c = Q[(i + 2) % Q.length]; return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > -1e-6; });
			for (let go = true; go; ) {
				go = false;
				for (let i = 0; i < L.length && !go; i++) for (let j = i + 1; j < L.length && !go; j++) for (let e = 0; e < L[i].length && !go; e++) {
					const a = L[i][e], b = L[i][(e + 1) % L[i].length], f = L[j].findIndex((p, k) => same(p, b) && same(L[j][(k + 1) % L[j].length], a));
					if (f < 0) continue;
					const Q = [...L[i].slice(0, e + 1), ...L[j].slice(f + 2), ...L[j].slice(0, f), ...L[i].slice(e + 1)];
					if (bulges(Q)) { L[i] = Q; L.splice(j, 1); go = true; }
				}
			}
			L.forEach((Q) => solids.outline(Q, x, z, ry, y + lo, y + hi));
		};
		/** Works on the wall from a to b, seen from outside: x runs from 0 to its length L from left to right, z comes out of it. */
		const side = (a, b, f) => put(b[0], 0, b[1], Math.atan2(b[1] - a[1], a[0] - b[0]), () => f(Math.hypot(b[0] - a[0], b[1] - a[1])));
		/** Panes in a frame: about `w` wide, `n` rows. */
		const panes = (L, lo, hi, { c = '#26313b', line = '#8b979d', w = 0.55, n = 6, t = 0.04, seed = 0, lit = 0.82 } = {}) => {
			const m = Math.max(1, Math.round(L / w)), h = (hi - lo) / n;
			// the panes themselves are dark; the few that catch the sky are glass that mirrors it
			face(L, hi - lo, c, [L / 2, (lo + hi) / 2, 0], lit < 0.9 ? { k: 1 } : { m: 4 });
			for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const r = rnd(i * 7 + j * 31 + seed + L * 9); if (r > lit) face(L / m - 0.04, h - 0.04, r > 0.96 ? '#c9b98c' : j % 2 ? '#3c4d59' : '#34434f', [((i + 0.5) * L) / m, lo + (j + 0.5) * h, 0.035], { m: 4 }); }
			for (let i = 0; i <= m; i++) face(t, hi - lo, line, [(i * L) / m, (lo + hi) / 2, 0.07]);
			for (let j = 0; j <= n; j++) face(L, t, line, [L / 2, lo + j * h, 0.07]);
		};
		/** The kinds of wall there are here, each for a length and two heights. */
		const WALL = {
			// dark glass in fine lines
			d: (L, lo, hi, s) => panes(L, lo, hi, { n: Math.max(1, Math.round((hi - lo) / 0.62)), seed: s }),
			// clear greenish glass in white frames, a white band over it
			g: (L, lo, hi, s) => {
				panes(L, lo, hi - 0.45, { c: '#7fa5a4', line: white, w: 0.62, n: Math.max(1, Math.round((hi - lo) / 0.75)), t: 0.06, seed: s, lit: 0.99 });
				face(L, 0.45, white, [L / 2, hi - 0.225, 0.05]);
			},
			// white metal sheets with a band of windows to each storey
			w: (L, lo, hi) => {
				face(L, hi - lo, white, [L / 2, (lo + hi) / 2, 0]);
				const n = Math.max(1, Math.round((hi - lo) / 1.45)), h = (hi - lo) / n;
				for (let i = 0; i < n; i++) {
					if (L > 0.9) { face(L - 0.36, h * 0.46, '#2c3943', [L / 2, lo + (i + 0.5) * h, 0.04], { m: 4 }); const m = Math.round((L - 0.36) / 0.5); for (let k = 0; k <= m; k++) face(0.05, h * 0.46, white, [0.18 + (k * (L - 0.36)) / m, lo + (i + 0.5) * h, 0.075]); }
					if (i) face(L, 0.03, '#c3cacc', [L / 2, lo + i * h, 0.035]);
				}
			},
			// ribbed grey sheet
			m: (L, lo, hi) => face(L, hi - lo, metal, [L / 2, (lo + hi) / 2, 0], { m: 7 }),
			// silver sheets, square, with fine joints
			t: (L, lo, hi) => {
				face(L, hi - lo, '#d9dfe2', [L / 2, (lo + hi) / 2, 0], { k: 1 });
				for (let i = 0; i <= Math.round(L / 0.5); i++) face(0.03, hi - lo, '#aeb8bd', [(i * L) / Math.max(1, Math.round(L / 0.5)), (lo + hi) / 2, 0.035]);
				for (let i = 1; i < (hi - lo) / 0.42; i++) face(L, 0.03, '#aeb8bd', [L / 2, lo + i * 0.42, 0.035]);
			},
			b: (L, lo, hi) => face(L, hi - lo, '#9c4a3a', [L / 2, (lo + hi) / 2, 0], { m: 10 })
		};
		/** A block over the outline P: a letter of WALL for each side, '-' where another block stands against it; a gravel roof in a white rim. */
		const block = (P, lo, hi, kinds, { roof = '#a59d8d', rim = white, holes = [] } = {}) => {
			P.forEach((a, i) => { const b = P[(i + 1) % P.length], k = kinds[i] ?? kinds.at(-1); if (k !== '-') side(a, b, (L) => { WALL[k](L, lo, hi, i); box(L + 0.05, 0.2, 0.14, rim, [L / 2, hi + 0.04, 0.02]); }); });
			flat(P, hi, roof, {}, holes);
		};
		/** The solar cells over the outline P: rows from west to east, each tipped to the south, on a roof h(a, b) high. */
		const solar = (P, h, holes = [], step = 0.31) => {
			const lo = Math.min(...P.map((p) => p[0])), hi = Math.max(...P.map((p) => p[0]));
			for (let a = lo + step; a < hi - 0.12; a += step) {
				const hit = [P, ...holes].flatMap((Q) => Q.flatMap((p, i) => { const q = Q[(i + 1) % Q.length]; return p[0] > a !== q[0] > a ? [p[1] + ((a - p[0]) / (q[0] - p[0])) * (q[1] - p[1])] : []; })).sort((p, q) => p - q);
				for (let i = 0; i + 1 < hit.length; i += 2) {
					const b0 = hit[i] + 0.2, b1 = hit[i + 1] - 0.2, L = b1 - b0, n = Math.max(1, Math.round(L / 0.42));
					if (L < 0.35) continue;
					const m = (b0 + b1) / 2, g = new T.PlaneGeometry(L, step * 0.74).rotateX(-Math.PI / 2).rotateX(0.2).rotateY(-Math.PI / 2), dip = Math.atan2(h(a, b1) - h(a, b0), L);
					K.add(g, '#303a50', { p: [a, (h(a, b0) + h(a, b1)) / 2 + 0.1, m], r: [-dip, 0, 0], k: 1 });
					for (let e = 1; e < n; e++) { const b = b0 + (e * L) / n; K.add(new T.PlaneGeometry(0.035, step * 0.74).rotateX(-Math.PI / 2).rotateX(0.2).rotateY(-Math.PI / 2), '#8d98a8', { p: [a, h(a, b) + 0.125, b] }); }
				}
			}
		};
		/** A roof of solar cells raised over a band of dark glass (or its own walls), its height h(a, b). */
		const lifted = (P, base, h, holes = [], kind = '#2b353e') => {
			const wall = (Q, out) => Q.forEach((a, i) => {
				const b = Q[(i + 1) % Q.length], g = new T.BufferGeometry(), A = h(...a), C = h(...b), q = [[b[0], base, b[1]], [a[0], base, a[1]], [a[0], A, a[1]], [b[0], C, b[1]]], e = [[...q[3]], [...q[2]], [q[2][0], A - 0.2, q[2][2]], [q[3][0], C - 0.2, q[3][2]]], n = [(b[1] - a[1]) * 0.03, (a[0] - b[0]) * 0.03].map((v) => v / Math.hypot(b[0] - a[0], b[1] - a[1]));
				g.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((k) => q[k]), 3));
				g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2));
				g.computeVertexNormals();
				K.add(g, out ? kind : metal, { m: out ? 4 : 0 });
				// the bright edge of the roof
				const f = new T.BufferGeometry();
				f.setAttribute('position', new T.Float32BufferAttribute([3, 2, 1, 3, 1, 0].flatMap((k) => [e[k][0] + n[0], e[k][1], e[k][2] + n[1]]), 3));
				f.computeVertexNormals();
				K.add(f, '#ccd2d3');
			});
			wall(P, 1);
			holes.forEach((Q) => wall([...Q].reverse(), 0));
			flat(P, h, '#c0c6c7', {}, holes);
			solar(P, h, holes);
		};
		/** The machines on a roof, in a screen of sheet metal: white units with fans, joined by fat bent ducts. */
		const plant = (P, base, h, units, screen = 1) => {
			if (screen) {
				P.forEach((a, i) => side(a, P[(i + 1) % P.length], (L) => { face(L, h, metal, [L / 2, base + h / 2, 0], { m: 7 }); face(L, h, '#a6adb0', [L / 2, base + h / 2, -0.1], { r: [0, Math.PI, 0] }); box(L, 0.08, 0.14, white, [L / 2, base + h, -0.05]); }));
			}
			flat(P, base + 0.04, '#77766f');
			units.forEach(([u, v, w, d, a = 0], i) => {
				const [p, q] = pt([u, v]);
				put(p, base, q, a, () => {
					box(w, 0.5, d, '#e9ebe8', [0, 0.3, 0]);
					box(w * 0.5, 0.16, d * 0.92, '#cfd4d3', [0, 0.62, 0]);
					for (let k = 0; k < 3; k++) K.add(new T.CircleGeometry(0.1, 7), '#5d6668', { p: [w * 0.36, 0.58, (k - 1) * d * 0.28], r: [-Math.PI / 2, 0, 0] });
					if (i) K.add(TUBE([[0, 0.45, -d / 2], [0, 0.5, -d / 2 - 0.28], [0.3, 0.5, -d / 2 - 0.3], [w * 0.9, 0.46, -d / 2 - 0.1]], 0.12, 7, 5), '#dfe3e2');
				});
			});
		};
		/** The low sheds on the street side: a roof of cells falling from h0 at its north edge to h1, white walls, dark gates to the south. */
		const shed = (P, h0, h1) => {
			const [n0, n1, s1, s0] = P, lo = (s0[0] + s1[0]) / 2, hi = (n0[0] + n1[0]) / 2, h = (a) => h1 + ((h0 - h1) * (a - lo)) / (hi - lo);
			flat(P, h, '#c0c6c7');
			solar(P, h);
			[[n1, s1], [s1, s0], [s0, n0]].forEach(([a, b], i) => {
				const g = new T.BufferGeometry(), q = [[b, G - 0.3], [a, G - 0.3], [a, h(a[0])], [b, h(b[0])]];
				g.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((k) => [q[k][0][0], q[k][1], q[k][0][1]]), 3));
				g.computeVertexNormals();
				K.add(g, white);
				side(a, b, (L) => {
					if (i !== 1) return face(L * 0.7, 1.6, '#2c3943', [L * 0.5, 1.7, 0.04], { m: 4 });
					box(L + 0.1, 0.24, 0.12, '#dfe4e4', [L / 2, h1 - 0.08, 0.03]);
					const m = Math.round(L / 1.5);
					for (let k = 0; k < m; k++) { const p = ((k + 0.5) * L) / m, gate = k % 3 === 1; face(L / m - 0.3, gate ? 2 : 1, gate ? '#8e989b' : '#2c3943', [p, gate ? G + 1 : 2.4, 0.04], { m: gate ? 7 : 4 }); if (!gate) { for (let e = 0; e < 4; e++) face(0.05, 1, white, [p + (e / 3 - 0.5) * (L / m - 0.3), 2.4, 0.07]); face(L / m - 0.3, 0.05, white, [p, 2.4, 0.07]); } else for (let e = 1; e < 5; e++) face(L / m - 0.3, 0.04, '#737d80', [p, G + e * 0.4, 0.07]); }
				});
			});
			// solid in three steps, down to the south
			[0, 1, 2].forEach((k) => { const e = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t); solids.outline([e(n0, s0, k / 3), e(n1, s1, k / 3), e(n1, s1, (k + 1) / 3), e(n0, s0, (k + 1) / 3)], x, z, ry, y - 1, y + h0 - ((h0 - h1) * (k + 0.3)) / 3 + 0.1); });
		};
		/** A stair in a cage of glass, and against it the lift shaft: a tall slab of colour with a panel of another. */
		const tower = (at0, a, hue, { h = 6.1, over = 1.35, flip = 1 } = {}) => {
			const [p, q] = pt(at0);
			put(p, 0, q, a, () => {
				const w = 1.36, d = 1.3;
				for (let i = 0; i < 4; i++) put(0, 0, 0, (i * Math.PI) / 2, () => put(-(i % 2 ? d : w) / 2, 0, (i % 2 ? w : d) / 2, 0, () => { const L = i % 2 ? d : w; panes(L, G, h, { c: '#8ea7ab', line: white, w: 0.45, n: 9, t: 0.05, lit: 1 }); }));
				// the flights inside, seen as slanting bars, and a landing at every storey
				[1, 2, 3].forEach((k) => box(w + 0.1, 0.09, d + 0.1, white, [0, (k * (h - G)) / 4 + G, 0]));
				[-1, 1].forEach((s) => [0, 1, 2, 3].forEach((k) => { const H = (h - G) / 4; bar([s * 0.5 * (k % 2 ? 1 : -1), G + k * H + 0.1, s * (d / 2 + 0.05)], [s * 0.5 * (k % 2 ? -1 : 1), G + (k + 1) * H - 0.05, s * (d / 2 + 0.05)], 0.05, '#dfe5e5', 4); }));
				box(w + 0.16, 0.14, d + 0.16, white, [0, h + 0.03, 0]);
				box(w - 0.1, 0.04, d - 0.1, '#a59d8d', [0, h + 0.12, 0]);
				[-0.6, 0.6].forEach((s) => box(0.09, 0.14, 0.14, '#3a4147', [s, h + 0.2, 0.55]));
				put(flip * 0.12, 0, -d / 2 - 0.36, 0, () => {
					const H = h + over;
					box(1.1, H, 0.72, violet, [0, H / 2, 0]);
					box(0.86, 0.05, 0.48, '#2d2f45', [0, H + 0.01, 0]);
					// joints between the sheets
					for (let k = 1; k < 9; k++) box(1.13, 0.03, 0.75, '#4b4c9c', [0, (k * H) / 9, 0]);
					face(0.62, H * 0.3, hue, [flip * -0.2, H * 0.81, -0.4], { r: [0, Math.PI, 0] });
					[1, -1].forEach((s) => face(0.44, H * 0.3, hue, [s * 0.59, H * 0.81, -0.1], { r: [0, (s * Math.PI) / 2, 0] }));
				});
			});
			const [e, f] = at2([p, q]);
			solids.box(e, f, ry + a, 1.5, 1.45, y - 1, y + h + 0.14);
			solids.box(e, f, ry + a, 1.2, 0.85, y - 1, y + h + over, flip * 0.12, -1.01);
		};
		/** A building's number on a banded concrete column, before its door. */
		const number = (at0, a, n) => {
			const [p, q] = pt(at0);
			put(p, 0, q, a, () => {
				K.add(CY(0.12, 0.12, 2.05, 10), '#a9aaa4', { p: [0, 1.1, 0] });
				for (let i = 0; i < 6; i++) K.add(CY(0.132, 0.132, 0.06, 10, true), '#7f827e', { p: [0, 0.6 + i * 0.13 + (i > 2 ? 0.45 : 0), 0] });
				box(0.72, 0.13, 0.26, '#3b3a8e', [0, 2.18, 0]);
				K.add(capitals(n, 0.56, { fat: 0.2, deep: 0.1, gap: 0.24 }), white, { p: [0, 2.54, 0] });
			});
			solids.round(...at2([p, q]), 0.18, y - 1, y + 2.8);
		};
		/** A door of two leaves in a white frame, on the wall one works on. */
		const door = (p, w = 1.1, h = 1.9) => {
			box(w, h, 0.1, white, [p, G + h / 2, 0.08]);
			[-1, 1].forEach((s) => { face(w * 0.4, h * 0.88, '#31434d', [p + s * w * 0.22, G + h * 0.48, 0.15], { m: 4 }); box(0.04, 0.4, 0.05, '#c9ced0', [p + s * 0.05, G + h * 0.46, 0.17]); });
		};
		/**
		 * The name as it is written today, in its six letters: each a list of flat shapes in capitals 1 high, made of
		 * rings, bars and a hook. `lay(i, letter, middle)` places one; the middles are counted from the middle of the word.
		 */
		const HUES = ['#4285f4', '#ea4335', '#fbbc05', '#4285f4', '#34a853', '#ea4335'];
		const LETTERS = (() => {
			const t = 0.142,
				ring = (cx, cy, r, a0, a1, n = 13) => { const p = []; for (let i = 0; i <= n; i++) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } for (let i = n; i >= 0; i--) { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; p.push([cx + Math.cos(a) * (r - t), cy + Math.sin(a) * (r - t)]); } return p; },
				bow = (x0, y0, w, h) => [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]],
				r = 0.345, e = -20;
			const turn = ([p, q]) => { const a = (-e * Math.PI) / 180; return [r + p * Math.cos(a) - q * Math.sin(a), 0.335 + p * Math.sin(a) + q * Math.cos(a)]; };
			return [
				// G: a ring open at the upper right, its bar coming in to the middle
				[0.98, [ring(0.5, 0.5, 0.51, 46, 352, 24), bow(0.5, 0.43, 0.508, t)]],
				[0.69, [ring(r, 0.335, r, 0, 180), ring(r, 0.335, r, 180, 360)]],
				[0.69, [ring(r, 0.335, r, 0, 180), ring(r, 0.335, r, 180, 360)]],
				// g: a ring, a stem on its right, and the hook below
				[0.69, [ring(r, 0.335, r, 0, 180), ring(r, 0.335, r, 180, 360), bow(2 * r - t, -0.02, t, 0.7), ring(r, 0.0, r, 0, -152, 12)]],
				[t, [bow(0, 0, t, 1.03)]],
				// e: a ring open below its bar, and tilted, which is the joke of it
				[0.68, [ring(r, 0.335, r, 18, 322, 22), [[-r + 0.1, -0.055], [r - 0.012, -0.055], [r - 0.012, 0.062], [-r + 0.1, 0.062]].map(turn)]]
			];
		})();
		const google = (h, deep, colour, lay) => {
			const gap = 0.085, wide = LETTERS.reduce((n, [w]) => n + w + gap, -gap);
			let c = -wide / 2;
			LETTERS.forEach(([w, parts], i) => {
				lay((c + w / 2) * h, () => parts.forEach((P) => K.add(EX(P.map(([p, q]) => [(p - w / 2) * h, (q - 0.5) * h]), deep), colour ?? HUES[i])));
				c += w + gap;
			});
		};
		/** A round tree on a thin stem. */
		const tree = ([u, v], h = 2.2, r = 0.6, c = '#5f8a3f') => {
			const [p, q] = pt([u, v]);
			bar([p, 0, q], [p, h - r * 0.4, q], 0.06, '#7d6a58', 5);
			[[0, 0, 0, 1], [0.5, -0.25, 0.3, 0.72], [-0.45, -0.2, 0.4, 0.7], [0.05, -0.3, -0.55, 0.7]].forEach(([a, b, d, s], i) => K.add(SP(r * s, 6, 4), i % 2 ? c : '#72994a', { p: [p + a * r, h + b * r, q + d * r], s: [1, 0.85, 1] }));
			solids.round(...at2([p, q]), 0.12, y - 1, y + h - r);
			solids.round(...at2([p, q]), r, y + h - r, y + h + r * 0.8, true);
		};
		const bush = ([u, v], r, c) => { const [p, q] = pt([u, v]); K.add(SP(r, 5, 3), c, { p: [p, G + r * 0.35, q], s: [1, 0.75, 1] }); };
		/** A band of paving along a line of places. */
		const way = (L, w, h, c, o) => {
			const P = L.map(pt), l = [], r = [];
			P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [((b[1] - a[1]) / n) * (w / 2), (-(b[0] - a[0]) / n) * (w / 2)]; l.push([p[0] + e[0], p[1] + e[1]]); r.unshift([p[0] - e[0], p[1] - e[1]]); });
			flat([...l, ...r], h, c, o);
		};
		const round = (u, v, r, n = 24) => { const [p, q] = pt([u, v]); return Array.from({ length: n }, (_, i) => [p + Math.cos((i / n) * Math.PI * 2) * r, q + Math.sin((i / n) * Math.PI * 2) * r]); };

		// ── the ground: brick and concrete, the pale green path, lawns ──
		{
			const E = Array.from({ length: 48 }, (_, i) => [Math.cos((i / 48) * Math.PI * 2) * 18.25, Math.sin((i / 48) * Math.PI * 2) * 18.25]);
			flat(E, G, '#c9c1b3', { m: 14 });
			E.forEach((a, i) => side(a, E[(i + 1) % 48], (L) => face(L, 1.6, '#b3aa9b', [L / 2, G - 0.8, 0], { m: 5 })));
			const lawn = '#86ab55', bed = '#7c9a57', bark = '#8a6a50';
			way([[1108, 575], [1010, 562], [905, 585], [760, 603], [640, 612], [520, 604], [400, 580], [330, 555], [262, 505], [180, 492], [80, 505]], 1.25, G + 0.04, '#b9c7b4');
			// the drive and its verges to the north, the drive and Amphitheatre Parkway to the south
			const belt = (v0, v1, h, c) => { const e = (s) => Array.from({ length: 7 }, (_, i) => { const a = (565 - (v0 + ((v1 - v0) * (s > 0 ? i : 6 - i)) / 6)) * S; return [a, s * Math.sqrt(18.15 ** 2 - a * a)]; }); flat([...e(1), ...e(-1)], h, c); };
			belt(-88, 8, G + 0.05, lawn); belt(14, 92, G + 0.03, '#62666a'); belt(98, 146, G + 0.05, lawn);
			belt(926, 984, G + 0.03, '#6b6e70'); belt(990, 1032, G + 0.05, lawn); belt(1038, 1146, G + 0.03, '#5c6064'); belt(1152, 1214, G + 0.05, lawn);
			const line = (u, v, w, d, c) => face(w, d, c, [(565 - v) * S, G + 0.075, (u - 455) * S], { r: [-Math.PI / 2, 0, 0] });
			[-0.045, 0.045].forEach((o) => line(455, 1092 + o / S, 0.05, 20, '#e8c04a'));
			for (let i = 0; i < 12; i++) [1064, 1120].forEach((v) => line(160 + i * 54, v, 0.05, 0.7, '#e9e8e0'));
			for (let i = 0; i < 9; i++) line(890, 1044 + i * 12, 0.16, 1, '#f1f0ea');
			// beds before building 40 and at the foot of the prow
			flat(poly([[770, 630], [880, 618], [960, 612], [1012, 640], [1016, 668], [960, 664], [880, 648], [775, 690], [762, 682]]), G + 0.06, bark);
			flat(poly([[700, 522], [820, 500], [822, 540], [780, 566], [690, 575]]), G + 0.06, bark);
			flat(poly([[900, 506], [962, 486], [966, 518], [905, 540]]), G + 0.06, bed);
			// lawns in the court, the garden plots, the lawn by the sand
			flat(poly([[418, 510], [468, 516], [464, 562], [424, 552]]), G + 0.06, lawn);
			flat(poly([[356, 458], [372, 456], [398, 566], [384, 572]]), G + 0.06, lawn);
			flat(poly([[380, 456], [402, 452], [420, 566], [404, 570]]), G + 0.06, bark);
			flat(poly([[440, 632], [500, 636], [500, 644], [452, 648], [428, 662], [418, 650]]), G + 0.06, lawn);
			flat(poly([[572, 640], [690, 634], [684, 676], [604, 700], [574, 690]]), G + 0.06, lawn);
			flat(poly([[196, 520], [240, 528], [300, 574], [345, 612], [360, 622], [180, 678], [90, 660], [92, 560]]), G + 0.06, '#7fa551');
			flat(round(150, 605, 1.6, 28), G + 0.1, '#e9dcbd');
			flat(poly([[236, 582], [330, 604], [330, 632], [240, 654]]), G + 0.1, bark);
		}
		// ── building 43, on the right ──
		const H = 3.95;
		{
			const A = poly([[236, 248], [275, 246], [275, 213], [405, 208], [525, 210], [650, 236], [642, 366], [491, 405], [436, 416], [344, 441], [345, 480], [318, 487], [288, 487], [250, 481], [212, 470], [205, 372], [230, 374]]),
				C = poly([[650, 236], [690, 251], [728, 270], [762, 290], [796, 312], [857, 356], [835, 380], [829, 487], [683, 515], [668, 486], [642, 366]]),
				hi = (a, b) => H + 0.75 - b * 0.03,
				top = poly([[236, 248], [395, 256], [395, 349], [518, 349], [523, 268], [646, 274], [640, 347], [326, 425], [324, 378], [230, 376]]),
				P1 = poly([[400, 212], [515, 214], [514, 343], [400, 343]]),
				P2 = poly([[214, 384], [320, 384], [322, 474], [288, 480], [250, 474], [219, 464]]);
			block(A, G - 0.3, H, 'dwddd-ggggwwwwwwd');
			block(C, G - 0.3, H, 'dddddwwwm--');
			lifted(top, H, hi);
			plant(P1, H, 1.05, [[430, 245, 1.1, 0.8], [480, 240, 1, 0.9, 0.1], [440, 305, 1, 0.8], [488, 300, 1, 0.7]]);
			plant(P2, H, 0.85, [[245, 420, 1.2, 0.7], [292, 420, 1.2, 0.7], [250, 458, 0.5, 0.5], [285, 460, 0.5, 0.5]]);
			solar(poly([[545, 224], [640, 238], [638, 262], [540, 258]]), () => H);
			solar(poly([[664, 266], [716, 280], [792, 330], [788, 350], [655, 366]]), () => H);
			const P3 = poly([[678, 404], [829, 368], [825, 472], [693, 504]]);
			plant(P3, H, 1, [[715, 455, 1.5, 0.7], [752, 430, 1.6, 0.75], [795, 425, 1.6, 0.75], [722, 490, 0.5, 0.5]]);
			solid(A, -1, H + 0.14);
			solid(C, -1, H + 0.14);
			solid(top, H, H + 1.1);
			[[P1, 1.1], [P2, 0.9], [P3, 1.05]].forEach(([P, h]) => solid(P, H, H + h));
			// the west end of the court front: a white wall that bends, on a foot of brick
			side(pt([344, 441]), pt([345, 480]), () => door(0.55));
			for (let i = 11; i < 15; i++) side(A[i], A[i + 1], (L) => { box(L, 0.75, 0.05, '#9c4a3a', [L / 2, G + 0.37, 0.07], { m: 10 }); });
			// the lobby under a flat canopy, and the number before it
			side(pt([829, 487]), pt([683, 515]), (L) => { door(L * 0.62, 1.4); box(2.2, 0.14, 0.9, amber, [L * 0.62, 2.35, 0.45]); });
			number([700, 548], 0.5, '43');
			// the canteen under the great roof terrace: one glass front over the court
			const F = poly([[491, 405], [642, 366], [668, 486], [496, 458]]), f = 3;
			block(F, G - 0.3, f, '--gg');
			solid(F, -1, f + 0.14);
			side(F[2], F[3], (L) => { [0.35, 0.52].forEach((q) => door(L * q, 1.2, 1.7)); });
			// a dark round bay beside it
			stand([486, 452], 0, 0, () => {
				K.add(CY(0.52, 0.52, f, 16), '#2c3841', { p: [0, f / 2, 0], m: 4 }).add(CY(0.56, 0.56, 0.14, 16), white, { p: [0, f + 0.04, 0] });
				for (let i = 0; i < 8; i++) K.add(CY(0.545, 0.545, 0.05, 16, true), white, { p: [0, G + 0.1 + i * 0.4, 0] });
			});
			solids.round(...at2(pt([486, 452])), 0.56, y - 1, y + f + 0.1);
		}
		// the prow: a long white hall to the east, whose silver upper storey bends out over a glass foot
		{
			const h = 4.35, mid = 2.05,
				up = poly([[832, 403], [1030, 353], [1040, 372], [1028, 396], [1002, 418], [966, 439], [928, 457], [889, 472], [884, 462], [829, 487]]),
				low = poly([[836, 406], [1008, 362], [1004, 388], [962, 422], [905, 448], [880, 452], [836, 474]]);
			block(low, G - 0.3, mid, 'ddddddd');
			block(up, mid, h, 'wtttttttt-');
			under(up, mid, '#d8dcdb');
			// tall windows in the white north side, from floor to roof
			side(up[0], up[1], (L) => { face(L, h - mid, white, [L / 2, (h + mid) / 2, 0.06]); for (let i = 0; i < 12; i++) { face(0.24, 1.7, '#5e7b86', [0.7 + i * 0.34, (h + mid) / 2, 0.085], { m: 4 }); } });
			// the clipped window over the door
			side(up[6], up[7], (L) => { box(L * 1.5, 0.95, 0.34, white, [L * 0.8, mid + 0.65, 0.1]); face(L * 1.36, 0.72, '#33454f', [L * 0.8, mid + 0.62, 0.3], { m: 4 }); for (let i = 0; i < 5; i++) face(0.05, 0.72, white, [L * 0.8 + (i / 4 - 0.5) * L * 1.36, mid + 0.62, 0.325]); });
			solar(poly([[868, 420], [975, 392], [968, 415], [930, 440], [905, 445]]), () => h);
			stand([985, 396], h, 0, () => K.add(new T.ConeGeometry(0.42, 0.34, 4), '#a9c4ca', { p: [0, 0.17, 0], m: 4 }));
			// the wing-shaped canopy over the drive, on struts that lean
			const wing = poly([[884, 470], [928, 456], [966, 438], [1002, 417], [1030, 398], [1088, 400], [1062, 424], [1016, 450], [962, 474], [905, 488]]);
			flat(wing, mid + 0.02, '#c6cdcf');
			under(wing, mid - 0.14, '#b4babb');
			wing.forEach((a, i) => side(a, wing[(i + 1) % wing.length], (L) => face(L, 0.16, white, [L / 2, mid - 0.06, 0])));
			[[1018, 432], [962, 458], [915, 474]].forEach((c) => { const [p, q] = pt(c); [-0.32, 0.32].forEach((s) => bar([p, G, q], [p + 0.15, mid - 0.1, q + s], 0.055, white, 6)); solids.round(...at2([p, q]), 0.2, y - 1, y + mid); });
			solid(low, -1, mid);
			solid(up, mid - 0.05, h + 0.14);
			solid(wing, mid - 0.16, mid + 0.04);
			tower([853, 492], 1.35, '#36c7b4', { flip: -1 });
		}
		// ── the beams before the canteen ──
		{
			const wood = '#cfcbc2', p0 = pt([500, 478]), p1 = pt([688, 497]), on = (t, out, h) => [p0[0] + (p1[0] - p0[0]) * t - out, h, p0[1] + (p1[1] - p0[1]) * t];
			// a concrete slab that leans at its east end, and the long slanting beam of boards with the name
			put(p1[0] + 0.1, 0, p1[1] - 0.5, 0, () => { K.add(BX(0.42, 4.7, 0.95), '#c9c2b2', { p: [0, 2.3, 0], r: [-0.13, 0, 0], m: 1 }); });
			solids.box(...at2([p1[0] + 0.1, p1[1] - 0.5]), ry, 0.6, 1.6, y - 1, y + 4.6);
			const a = on(0.02, 0.14, 1.25), b = on(1.06, 0.2, 3.3), L = Math.hypot(b[2] - a[2], b[1] - a[1]), tip = Math.atan2(b[1] - a[1], b[2] - a[2]);
			put((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, Math.atan2(b[0] - a[0], b[2] - a[2]) - Math.PI / 2, () => {
				const M = K.base.clone();
				K.base.multiply(new T.Matrix4().makeRotationZ(tip));
				box(L, 0.62, 0.2, wood, [0, 0, 0]);
				for (let i = 1; i < 6; i++) box(L + 0.01, 0.03, 0.23, '#a8a296', [0, -0.31 + i * 0.103, 0]);
				google(0.36, 0.07, '#ffffff', (c, f) => put(L / 2 - 0.95 + c, 0.04, 0.17, 0, f));
				K.base.copy(M);
			});
			// posts that lean every way, tied to the beam
			[[0.1, -0.5, 0.35], [0.3, 0.55, -0.2], [0.46, -0.15, 0.1], [0.62, 0.35, 0.5], [0.78, 0.25, 0.55]].forEach(([t, l, h]) => { bar(on(t, 0.42, G), on(t + l * 0.2, 0.3, 3.9 + h), 0.09, '#d8d5cd', 4); const [u, , v] = on(t, 0.42, 0); solids.round(...at2([u, v]), 0.14, y - 1, y + 1.4); });
			// the two crossed beams on the roof, and the great bows over the patio with laths across them
			bar(on(0.02, -0.1, 3.5), on(1.02, -1.95, 4.3), 0.13, '#e6e4de', 4);
			bar(on(0.93, 0.25, 3.35), on(0.5, -2.3, 4.55), 0.13, '#e6e4de', 4);
			bar(on(0.45, -2.6, 3.1), on(0.95, -1.8, 4.9), 0.1, '#e6e4de', 4);
			const bowl = (k, t) => on(0.02 + k * 0.05 + t * (0.6 + k * 0.06), 0.5 + Math.sin(t * 2.2) * 1.5 + k * 0.42, 1.6 + Math.sin(t * Math.PI * 0.86 + 0.15) * 2.05);
			[0, 1].forEach((k) => K.add(TUBE(Array.from({ length: 9 }, (_, i) => bowl(k, i / 8)), 0.09, 20, 5), '#dcdad3'));
			for (let i = 1; i < 12; i++) { const p = bowl(0, i / 12), q = bowl(1, i / 12), e = (v, s) => v.map((n, m) => n + (q[m] - p[m]) * s + (m === 1 ? 0.1 : 0)); bar(e(p, -0.4), e(p, 1.5), 0.05, '#e6e4de', 4); }
			[0.12, 0.5, 0.9].forEach((t) => [0, 1].forEach((k) => { const p = bowl(k, t); if (p[1] > 1.9 || t < 0.2) bar([p[0], G, p[2]], p, 0.07, white, 6); solids.round(...at2([p[0], p[2]]), 0.12, y - 1, y + p[1]); }));
		}
		// ── the patio: parasols in the four colours over round tables, the green awning that bends round it ──
		{
			const C = ['#e23b2e', '#f7c21c', '#2b6fd6', '#5d8f3a', '#e23b2e', '#2b6fd6', '#f7c21c'];
			[[512, 512], [546, 506], [582, 510], [616, 516], [498, 541], [530, 537], [566, 538], [602, 544], [638, 543], [518, 566], [552, 568], [588, 572], [624, 572]].forEach((c, i) => {
				const [p, q] = pt([c[0] + (i % 3) * 3, c[1] - 2]);
				K.add(CY(0.025, 0.025, 1.75, 5), '#d9dcda', { p: [p, G + 0.87, q] }).add(new T.ConeGeometry(0.47, 0.24, 8), C[i % 7], { p: [p, G + 1.72, q] }).add(CY(0.475, 0.475, 0.06, 8, true), C[i % 7], { p: [p, G + 1.575, q] });
				K.add(CY(0.24, 0.24, 0.04, 10), '#e4e6e3', { p: [p, G + 0.62, q] });
				for (let k = 0; k < 3; k++) { const a = k * 2.1 + i; K.add(BX(0.17, 0.04, 0.17), '#b7bdbb', { p: [p + Math.cos(a) * 0.36, G + 0.36, q + Math.sin(a) * 0.36], r: [0, -a, 0] }).add(BX(0.03, 0.4, 0.17), '#b7bdbb', { p: [p + Math.cos(a) * 0.44, G + 0.5, q + Math.sin(a) * 0.44], r: [0, -a, 0] }).add(BX(0.03, 0.34, 0.03), '#8f9694', { p: [p + Math.cos(a) * 0.36, G + 0.17, q + Math.sin(a) * 0.36] }); }
				solids.round(...at2([p, q]), 0.42, y - 1, y + G + 1.86);
			});
			// (a curved sheet on thin posts)
			const arc = (t, w) => { const u = 476 + t * 146, v = 566 + Math.sin(t * Math.PI * 0.86) * 30 - t * 3; return pt([u + (t - 0.5) * w * 24, v + w * 20]); };
			const n = 10, top = [...Array(n + 1)].map((_, i) => arc(i / n, 0)), foot = [...Array(n + 1)].map((_, i) => arc(i / n, 1)).reverse(), P = [...top, ...foot];
			flat(P, 2.55, '#b7c6a4');
			under(P, 2.47, '#a5b394');
			P.forEach((a, i) => side(a, P[(i + 1) % P.length], (L) => face(L, 0.1, '#dfe5d6', [L / 2, 2.51, 0])));
			for (let i = 0; i < n; i += 3) { const [p, q] = arc((i + 0.5) / n, 0.5); bar([p, G, q], [p, 2.48, q], 0.05, white, 6); solids.round(...at2([p, q]), 0.1, y - 1, y + 2.5); }
			for (let i = 0; i < n; i += 2) solids.outline([arc(i / n, 0), arc((i + 2) / n, 0), arc((i + 2) / n, 1), arc(i / n, 1)], x, z, ry, y + 2.45, y + 2.57);
			// a blue sail and a small green one at the east side of the patio
			[[[[655, 535], [690, 528], [700, 572], [660, 574]], '#7f9fc0', 2.3], [[[634, 484], [664, 508], [652, 524], [616, 500]], '#a8bb93', 2.2]].forEach(([Q, c, h]) => { const q = poly(Q); flat(q, h, c); under(q, h - 0.06, c); q.forEach(([a, b]) => { bar([a, G, b], [a, h, b], 0.035, white, 5); solids.round(...at2([a, b]), 0.08, y - 1, y + h); }); solid(q, h - 0.08, h + 0.02); });
			// six-sided red tables on the lawn, and the vegetable plots
			[[436, 522], [448, 552], [436, 640], [476, 640]].forEach((c) => { const [p, q] = pt(c); K.add(CY(0.24, 0.24, 0.05, 6), '#c9603f', { p: [p, G + 0.55, q] }).add(CY(0.05, 0.08, 0.5, 6), '#a34a30', { p: [p, G + 0.28, q] }).add(CY(0.42, 0.42, 0.04, 6), '#b9573a', { p: [p, G + 0.12, q] }); solids.round(...at2([p, q]), 0.38, y - 1, y + G + 0.6); });
			for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) bush([385 + i * 3.2 + k * 8, 462 + i * 13.5], 0.13, ['#9ccf5a', '#5f8f3b', '#8a4a6b', '#bfe07a'][(i + k * 3) % 4]);
			tower([424, 452], -1.75, '#d8437f');
		}
		// ── building 40, on the left, and the drum of machines that joins it to 41 ──
		const J = 4.5;
		{
			// the curved glass on the north side, as many short walls
			const bend = [[867, 660], [890, 661], [912, 663], [934, 666], [956, 670], [978, 675], [1000, 681], [1022, 688]],
				A = poly([[675, 704], [747, 684], [762, 707], [772, 688], [862, 664], [867, 660], ...bend.slice(1), [1008, 780], [980, 862], [863, 852], [863, 838], [668, 828]]),
				link = poly([[532, 737], [556, 730], [598, 727], [675, 704], [668, 828], [553, 822], [553, 752]]),
				top = poly([[675, 716], [737, 700], [757, 802], [932, 755], [927, 850], [667, 838]]),
				hi = (a) => J + 0.85 + (a + 6) * 0.05,
				P = poly([[768, 692], [861, 667], [888, 747], [784, 777]]);
			block(A, G - 0.3, J, 'g-wddddddddddddwwd-');
			side(A[1], A[2], (L) => { WALL.d(L, G - 0.3, J, 4); });
			block(link, G - 0.3, J - 0.7, 'wgg-wdd');
			lifted(top, J, hi);
			plant(P, J, 1.1, [[815, 705, 1.4, 0.7], [850, 712, 1.4, 0.7], [820, 750, 1.3, 0.6], [858, 742, 0.6, 0.6]]);
			solar(poly([[900, 676], [962, 688], [958, 728], [905, 722]]), () => J);
			solar(poly([[940, 768], [990, 772], [975, 850], [936, 848]]), () => J);
			{ const [p, q] = pt([892, 812]); box(0.75, 0.55, 1.15, metal, [p, hi(p) + 0.27, q]); box(0.6, 0.04, 1, '#a59d8d', [p, hi(p) + 0.57, q]); solids.box(...at2([p, q]), ry, 0.75, 1.15, y + J, y + hi(p) + 0.6); }
			solid(A, -1, J + 0.14);
			solid(link, -1, J - 0.56);
			solid(top, J, J + 1.15);
			solid(P, J, J + 1.15);
			// the name in its colours, each letter turned to the glass behind it
			const line = poly(bend), len = line.slice(1).map((b, i) => Math.hypot(b[0] - line[i][0], b[1] - line[i][1]));
			google(0.8, 0.05, null, (c, f) => {
				let d = 2.35 - c, i = 0;
				while (i < len.length - 1 && d > len[i]) d -= len[i++];
				const a = line[i], b = line[i + 1], t = d / len[i], n = Math.atan2(b[1] - a[1], a[0] - b[0]);
				put(a[0] + (b[0] - a[0]) * t + Math.sin(n) * 0.12, 3.42, a[1] + (b[1] - a[1]) * t + Math.cos(n) * 0.12, n, f);
			});
			// the drum on the link
			const [p, q] = pt([616, 776]);
			K.add(CY(1.42, 1.42, 1, 32, true), metal, { p: [p, J - 0.2, q], m: 7 }).add(new T.TorusGeometry(1.42, 0.05, 4, 32), white, { p: [p, J + 0.3, q], r: [Math.PI / 2, 0, 0] });
			K.add(new T.CylinderGeometry(1.36, 1.36, 1, 32, 1, true).scale(-1, 1, 1), '#a6adb0', { p: [p, J - 0.2, q] });
			K.add(CY(1.4, 1.4, 0.04, 32), '#77766f', { p: [p, J - 0.64, q] });
			[[600, 758], [618, 792]].forEach((c, i) => { const [a, b] = pt(c); box(0.6, 0.66, 1.5, '#e9ebe8', [a, J - 0.3, b]); K.add(TUBE([[a, J - 0.1, b + 0.7], [a, J, b + 1], [a - 0.35, J, b + 1.05], [a - 0.5, J - 0.1, b + 0.6]], 0.13, 8, 6), '#dfe3e2'); if (i) box(0.5, 0.5, 0.5, '#d5dad8', [a + 0.6, J - 0.35, b - 0.9]); });
			solids.round(...at2([p, q]), 1.47, y + J - 1, y + J + 0.35);
			tower([574, 706], -2.92, '#3a86dc', { over: 1.5 });
			tower([1016, 748], 1.42, '#ee5138', { flip: -1 });
			// the door between them under a yellow roof on slim posts
			side(pt([598, 727]), pt([675, 704]), (L) => { door(L * 0.5, 1.4); box(1.8, 0.12, 1, amber, [L * 0.5, 2.4, 0.5]); [-0.8, 0.8].forEach((s) => box(0.07, 2.2, 0.07, white, [L * 0.5 + s, 1.25, 0.92])); });
			number([700, 672], 0.6, '40');
			// the loading side, on the street: a lower roof of cells that slopes away to the south, white walls under it
			shed(poly([[667, 840], [864, 848], [862, 912], [664, 898]]), J, J - 0.7);
		}
		// ── building 41, behind ──
		{
			const A = poly([[172, 690], [383, 622], [406, 679], [430, 660], [430, 728], [532, 737], [553, 752], [553, 822], [488, 826], [226, 812], [226, 852], [180, 848], [170, 800]]),
				R = poly([[430, 660], [446, 648], [466, 643], [490, 646], [532, 650], [532, 737], [430, 728]]),
				hole = poly([[243, 713], [340, 716], [356, 785], [238, 783]]),
				top = poly([[178, 690], [376, 625], [410, 783], [553, 754], [553, 820], [170, 798]]),
				hi = (a, b) => J + 0.8 - (b + 8) * 0.03;
			block(A, G - 0.3, J, 'wdw----dd-wwd');
			block(R, G - 0.3, J - 0.35, 'tttwt--');
			lifted(top, J, hi, [hole]);
			plant(hole, J, 0.5, [[268, 738, 0.6, 1.4], [318, 738, 0.6, 1.2], [275, 770, 0.6, 1.4], [325, 770, 0.6, 1.2]], 0);
			solar(poly([[434, 668], [468, 654], [500, 660], [500, 730], [434, 722]]), () => J - 0.35, [], 0.28);
			{ const [p, q] = pt([512, 700]); box(1.4, 0.3, 0.42, white, [p, J - 0.2, q], { r: [0, -0.2, 0] }); box(1.2, 0.05, 0.3, '#9ec0c6', [p, J - 0.03, q], { r: [0, -0.2, 0], m: 4 }); }
			// slits in the bent wall
			side(R[1], R[2], (L) => face(L * 0.9, 0.2, '#2c3943', [L / 2, 2.9, 0.05], { m: 4 }));
			side(R[3], R[4], (L) => { door(L * 0.5, 1); box(1.3, 0.12, 0.7, white, [L * 0.5, 2.3, 0.35]); });
			solid(A, -1, J + 0.14);
			solid(R, -1, J - 0.21);
			solid(top, J, J + 1.15, [hole]);
			solid(hole, J, J + 0.7);
			shed(poly([[226, 800], [489, 818], [488, 882], [226, 866]]), J, J - 0.7);
			// the entrance on the court: a soffit of pale board, a yellow blade, the number
			side(pt([383, 622]), pt([406, 679]), (L) => { door(L * 0.55, 1.1); box(1.5, 0.1, 0.7, amber, [L * 0.55, 2.25, 0.35]); });
			number([428, 632], 1.4, '41');
		}
		// ── building 42, at the back: a square block of dark glass, a leaning silver drum, a white hall ──
		{
			const Q = 4.9, A = poly(far([[-50, 112], [120, 275], [-17, 445], [-210, 280]])), P = poly(far([[-56, 172], [48, 272], [-44, 372], [-140, 282]]));
			block(A, 1.5, Q, 'dddd');
			block(A, G - 0.3, 1.5, 'dddw');
			plant(P, Q, 1.05, [[-10, 260, 1.4, 0.7, 0.8], [30, 290, 1.4, 0.7, 0.8], [-20, 325, 1.4, 0.7, 0.8], [40, 330, 0.8, 0.7, 0.8]].map(([u, v, ...o]) => [...far([[u - 55, v - 10]])[0], ...o]));
			{ const [p, q] = pt(far([[-165, 298]])[0]); put(p, Q, q, 0.8, () => { box(0.9, 0.6, 0.8, white, [0, 0.3, 0]); box(0.76, 0.03, 0.66, '#a59d8d', [0, 0.61, 0]); }); solids.box(...at2([p, q]), ry + 0.8, 0.9, 0.8, y + Q, y + Q + 0.62); }
			[[[-40, 130], [80, 246], [66, 262], [-54, 150]], [[104, 288], [-6, 424], [-22, 408], [84, 276]], [[-38, 412], [-150, 316], [-134, 302], [-26, 394]], [[-190, 272], [-74, 142], [-62, 156], [-172, 288]]].forEach((R) => { const t = Math.PI / 4, c = Math.SQRT1_2; put(0, 0, 0, t, () => solar(poly(far(R)).map(([a, b]) => [(a - b) * c, (a + b) * c]), () => Q)); });
			solid(A, -1, Q + 0.14);
			solid(P, Q, Q + 1.1);
			// its white annex, with a terrace behind a bent wall of brick
			const B2 = poly(far([[-140, 380], [-120, 352], [-17, 445], [-8, 470], [-40, 486], [-88, 470]]));
			block(B2, G - 0.3, 3.3, 'w-wwtt');
			solar(poly(far([[-112, 380], [-40, 436], [-46, 462], [-90, 448]])), () => 3.3);
			solid(B2, -1, 3.44);
			const wall = far([[-142, 402], [-128, 440], [-104, 474], [-72, 496]]).map(pt);
			wall.slice(1).forEach((b, i) => { const a = wall[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; put(m[0], 0, m[1], t, () => { box(L + 0.05, 1.2, 0.14, '#9c4a3a', [0, 0.6, 0], { m: 10 }); box(L + 0.08, 0.06, 0.2, '#c9b7a8', [0, 1.22, 0]); }); solids.box(...at2(m), ry + t, L + 0.05, 0.2, y - 1, y + 1.25); });
			// the hall: white walls with great windows below, a bent dark storey in white lines above
			const W = 2.9, D = poly(far([[-206, 610], [-110, 592], [48, 690], [48, 838], [-186, 830], [-202, 720]])), U = poly(far([[-182, 612], [-100, 606], [40, 700], [38, 800], [-162, 800], [-176, 710]]));
			block(D, G - 0.3, W, 'wwwwww');
			block(U, W, W + 1.75, 'dtdddd');
			[3, 4, 5].forEach((i) => side(U[i], U[(i + 1) % 6], (L) => [0.35, 0.8, 1.25].forEach((h) => box(L, 0.07, 0.06, white, [L / 2, W + h, 0.06]))));
			side(U[4], U[5], (L) => { box(0.95, 2.2, 0.2, '#dfe4e6', [L * 0.24, W + 0.7, 0.1]); face(0.4, 0.5, '#2c3943', [L * 0.24 + 0.2, W + 0.5, 0.23], { m: 4 }); });
			const V2 = poly(far([[-160, 625], [-108, 622], [-112, 720], [-160, 712]]));
			plant(V2, W + 1.75, 0.75, [[-132, 640, 0.9, 0.6], [-132, 675, 0.9, 0.6]].map(([u, v, ...o]) => [...far([[u, v]])[0], ...o]));
			solar(poly(far([[-86, 722], [28, 728], [28, 792], [-150, 790], [-86, 762]])), () => W + 1.75);
			solid(D, -1, W + 0.14);
			solid(U, W, W + 1.89);
			solid(V2, W + 1.7, W + 2.55);
			// the drum: wider at its foot, silver sheets with fine joints, cut open to the north over a glass wall
			const [p, q] = pt(far([[-45, 647]])[0]), h = 5.5, r = (v) => 1.95 - (v / h) * 0.42;
			K.add(new T.CylinderGeometry(r(h), r(0), h, 40, 1, true), '#dbe1e4', { p: [p, h / 2, q], k: 1 });
			for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; bar([p + Math.cos(a) * r(0), 0, q + Math.sin(a) * r(0)], [p + Math.cos(a) * r(h), h, q + Math.sin(a) * r(h)], 0.022, '#adb7bc', 4); }
			for (let i = 1; i < 9; i++) K.add(CY(r(i * 0.6) + 0.02, r(i * 0.6) + 0.022, 0.035, 40, true), '#adb7bc', { p: [p, i * 0.6, q] });
			K.add(new T.TorusGeometry(r(h) - 0.02, 0.06, 4, 40), white, { p: [p, h, q], r: [Math.PI / 2, 0, 0] }).add(CY(r(h) - 0.1, r(h) - 0.1, 0.05, 32), '#77766f', { p: [p, h - 0.62, q] }).add(new T.CylinderGeometry(r(h) - 0.05, r(h) - 0.02, 0.7, 32, 1, true).scale(-1, 1, 1), '#a6adb0', { p: [p, h - 0.32, q] });
			[[-0.35, -0.3], [0.4, 0.25]].forEach(([a, b]) => box(1.3, 0.55, 0.55, '#e9ebe8', [p + a * 0.4, h - 0.32, q + b * 1.6]));
			K.add(TUBE([[p + 0.6, h - 0.2, q - 0.45], [p + 0.95, h - 0.15, q - 0.2], [p + 0.95, h - 0.15, q + 0.3], [p + 0.6, h - 0.2, q + 0.5]], 0.13, 10, 6), '#dfe3e2');
			[[2, 0, 1.2], [1.86, 1.2, 2.6], [1.74, 2.6, 4], [1.62, 4, h + 0.06]].forEach(([e, lo, up]) => solids.round(...at2([p, q]), e, y + lo - 1, y + up));
			tower(far([[24, 640]])[0], 2.2, '#efcfa6', { h: 5.6, over: 1.5 });
			tower(far([[50, 424]])[0], 0.35, '#2fbf6b', { h: 5.6, over: 1.4 });
			number([95, 470], 1, '42');
		}
		// ── the bridges ──
		{
			/** A covered bridge between two places at height h: white roof and floor, panes, struts in pairs. */
			const bridge = (a0, b0, h, legs, wide = 0.95) => {
				const a = pt(a0), b = pt(b0), L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
				put(m[0], 0, m[1], t, () => {
					box(L, 0.2, wide, white, [0, h, 0]);
					box(L, 0.2, wide + 0.12, white, [0, h + 1.35, 0]);
					box(L, 0.05, wide - 0.3, '#d5d9d8', [0, h + 1.46, 0]);
					[0, 1].forEach((s) => put(0, 0, 0, s * Math.PI, () => put(-L / 2, 0, wide / 2 - 0.05, 0, () => panes(L, h + 0.1, h + 1.25, { c: '#4b6470', line: white, w: 0.55, n: 2, t: 0.06, lit: 1 }))));
					legs.forEach((k) => [-1, 1].forEach((s) => { bar([k * L, G, s * 0.55], [k * L, h + 1.7, s * 0.72], 0.055, white, 6); bar([k * L, h + 0.1, s * 0.5], [k * L, h + 1.7, s * 0.72], 0.04, white, 5); solids.round(...at2([m[0] + Math.cos(t) * k * L + Math.sin(t) * s * 0.55, m[1] - Math.sin(t) * k * L + Math.cos(t) * s * 0.55]), 0.1, y - 1, y + h); }));
				});
				solids.box(...at2(m), ry + t, L, wide + 0.15, y + h - 0.12, y + h + 1.5);
			};
			bridge([349, 478], [386, 624], 2.35, [-0.22, 0.16]);
			bridge([172, 676], far([[52, 706]])[0], 2.35, [0]);
			const e = far([[-52, 482], [-32, 588]]);
			bridge(e[0], e[1], 2.35, [-0.15, 0.2]);
			// the open one, which bends from 43 to the stair of 42
			const L = [[207, 428], [190, 416], [165, 405], [138, 400], [110, 402], [90, 410], [84, 414]].map(pt);
			L.slice(1).forEach((b, i) => {
				const a = L[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
				put(m[0], 2.5, m[1], t, () => { box(l + 0.08, 0.16, 0.8, '#d9dbd7'); [-0.4, 0.4].forEach((s) => box(l + 0.1, 0.62, 0.07, white, [0, 0.28, s])); });
				solids.box(...at2(m), ry + t, l + 0.1, 0.9, y + 2.4, y + 3.1);
				if (i === 1 || i === 3) { bar([m[0], G, m[1]], [m[0], 2.45, m[1]], 0.07, white, 6); solids.round(...at2(m), 0.12, y - 1, y + 2.4); }
			});
		}
		// ── the sand court, its net and lamps ──
		{
			const [p, q] = pt([150, 605]);
			[-1, 1].forEach((s) => { bar([p + s * 1.15, G, q], [p + s * 1.15, 1.55, q], 0.04, '#5b6163', 6); solids.round(...at2([p + s * 1.15, q]), 0.1, y - 1, y + 1.6); });
			[0.95, 1.45].forEach((h) => box(2.3, 0.07, 0.04, '#e8743a', [p, h, q]));
			for (let i = 0; i < 12; i++) box(0.025, 0.45, 0.02, '#f1ede2', [p - 1.05 + i * 0.19, 1.2, q]);
			[1.08, 1.2, 1.32].forEach((h) => box(2.3, 0.025, 0.02, '#f1ede2', [p, h, q]));
			K.add(SP(0.1, 8, 6), '#f4f1e6', { p: [p + 0.5, G + 0.2, q + 0.7] });
			solids.box(...at2([p, q]), ry, 2.3, 0.12, y - 1, y + 1.5);
			[[118, 548], [205, 640]].forEach((c) => { const [a, b] = pt(c); bar([a, 0, b], [a, 3.1, b], 0.045, '#8f979a', 6); box(0.34, 0.12, 0.16, '#6b7275', [a, 3.12, b]); solids.round(...at2([a, b]), 0.1, y - 1, y + 3.1); });
		}
		// ── Stan, the T. rex in bronze, with the flamingos that roost on him ──
		stand([282, 607], G + 0.05, -Math.PI / 2 - 0.12, () => {
			const D = '#4a4038', E = '#5d5145', back = [[-2.1, 1.05, 0.12], [-1.5, 1.2, 0.05], [-0.9, 1.35, 0], [-0.35, 1.5, 0], [0.1, 1.52, 0], [0.5, 1.45, 0], [0.8, 1.5, 0], [1.05, 1.66, 0]], curve = new T.CatmullRomCurve3(back.map((p) => V(...p)));
			K.add(TUBE(back, 0.05, 26, 5), D);
			// spines above every joint, arches of bone below the tail
			for (let i = 0; i < 34; i++) { const p = curve.getPoint((i + 0.5) / 34), h = i < 6 ? 0.07 : i < 24 ? 0.17 : 0.12; K.add(BX(0.045, h, 0.035), i % 2 ? D : E, { p: [p.x, p.y + 0.04 + h / 2, p.z], r: [0, 0, 0.2] }); if (i < 17 && i > 2) K.add(BX(0.03, 0.1 + i * 0.006, 0.03), D, { p: [p.x - 0.02, p.y - 0.1, p.z], r: [0, 0, -0.4] }); }
			// the ribs, longest in the middle of the chest
			for (let i = 0; i < 9; i++) { const X = 0.02 + i * 0.085, r = 0.2 + Math.sin(((i + 1.5) / 10) * Math.PI) * 0.14, q = curve.getPoint(0.63 + i * 0.032); [-1, 1].forEach((s) => K.add(new T.TorusGeometry(r, 0.02, 4, 8, 2.5), i % 2 ? D : E, { p: [X, q.y - r * 1.15, 0], r: [0, (s * Math.PI) / 2, 0], s: [0.72, 1.25, 1] })); }
			for (let i = 0; i < 8; i++) bar([0.1 + i * 0.07, 0.98, -0.1], [0.1 + i * 0.07, 0.98, 0.1], 0.013, D, 3);
			// the hips and the two legs in stride, each with thigh, shin, foot and three toes
			K.add(BX(0.52, 0.2, 0.12), D, { p: [-0.36, 1.5, 0] }).add(BX(0.1, 0.42, 0.1), D, { p: [-0.32, 1.2, 0], r: [0, 0, 0.3] }).add(BX(0.1, 0.36, 0.08), D, { p: [-0.55, 1.2, 0], r: [0, 0, -0.7] });
			[[1, 0.24], [-1, -0.26]].forEach(([s, o]) => {
				const Z = s * 0.17, hip = [-0.36, 1.42, Z], knee = [-0.1 + o * 0.5, 0.95, Z * 1.2], heel = [-0.42 + o, 0.42, Z * 1.1], ball = [-0.28 + o, 0.07, Z * 1.1];
				bar(hip, knee, 0.065, D, 6); bar(knee, heel, 0.05, E, 6); bar(heel, ball, 0.045, D, 6);
				K.add(SP(0.075, 6, 5), E, { p: knee }).add(SP(0.06, 6, 5), D, { p: heel });
				[-0.5, 0, 0.5].forEach((a) => bar(ball, [ball[0] + Math.cos(a) * 0.24, 0.02, ball[2] + Math.sin(a) * 0.24], 0.028, D, 4));
				// a shoulder blade and the tiny arm
				bar([0.55, 1.42, s * 0.17], [0.78, 1.1, s * 0.16], 0.04, E, 4); bar([0.78, 1.1, s * 0.16], [0.72, 0.92, s * 0.17], 0.026, D, 4); bar([0.72, 0.92, s * 0.17], [0.88, 0.86, s * 0.14], 0.02, D, 4);
			});
			// the skull: two pierced plates that draw together at the snout, teeth like bananas, the jaw hung open
			const skull = new T.Shape([[-0.12, 0.02], [-0.1, 0.27], [0.04, 0.34], [0.2, 0.32], [0.42, 0.25], [0.62, 0.17], [0.68, 0.08], [0.64, 0], [0.3, -0.02], [0.1, -0.05]].map((p) => V(...p, 0)));
			[[[0.1, 0.22], 0.055], [[0.29, 0.16], 0.075], [[0.0, 0.14], 0.05], [[0.52, 0.12], 0.025]].forEach(([[a, b], r]) => { const h = new T.Path(); h.absellipse(a, b, r * 0.8, r * 1.2, 0, Math.PI * 2, true); skull.holes.push(h); });
			put(1.06, 1.6, 0, 0, () => {
				const M = K.base.clone();
				K.base.multiply(new T.Matrix4().makeRotationZ(-0.24));
				[-1, 1].forEach((s) => {
					K.add(new T.ExtrudeGeometry(skull, { depth: 0.045, bevelEnabled: false, curveSegments: 4 }), D, { p: [0, 0, s * 0.1 - 0.022], r: [0, s * 0.11, 0] });
					for (let i = 0; i < 8; i++) K.add(new T.ConeGeometry(0.018, 0.1 - Math.abs(i - 4) * 0.008, 4), '#8d7f6b', { p: [0.2 + i * 0.058, -0.05, s * (0.075 - i * 0.004)], r: [Math.PI, 0, 0] });
				});
				K.add(BX(0.3, 0.05, 0.2), E, { p: [0.05, 0.31, 0] }).add(BX(0.42, 0.045, 0.1), E, { p: [0.4, 0.25, 0], r: [0, 0, -0.32] });
				K.base.multiply(new T.Matrix4().makeRotationZ(-0.42).setPosition(-0.05, 0, 0));
				[-1, 1].forEach((s) => { K.add(BX(0.62, 0.1, 0.04), D, { p: [0.28, -0.12, s * 0.07], r: [0, s * 0.09, 0] }); for (let i = 0; i < 7; i++) K.add(new T.ConeGeometry(0.016, 0.08, 4), '#8d7f6b', { p: [0.2 + i * 0.056, -0.04, s * (0.075 - i * 0.004)] }); });
				K.add(BX(0.08, 0.12, 0.12), D, { p: [0.58, -0.12, 0] });
				K.base.copy(M);
			});
			bar([1.2, 0, 0], [1.2, 1.55, 0], 0.03, '#3a3d3e', 6);
			bar([-0.3, 0, 0], [-0.3, 1.4, 0], 0.03, '#3a3d3e', 6);
			// flamingos: pink oval bodies with a bent neck, some on their two wires in the ferns
			const bird = (a, b, c, t, legs = 1) => put(a, b, c, t, () => { K.add(SP(0.1, 6, 4), legs ? '#f47fa0' : '#f79aa8', { p: [0, 0, 0], s: [1.5, 0.95, 0.85] }).add(TUBE([[0.1, 0.03, 0], [0.19, 0.12, 0], [0.13, 0.22, 0], [0.2, 0.27, 0]], 0.024, 5, 3), '#f47fa0').add(new T.ConeGeometry(0.02, 0.07, 4), '#2d2a2a', { p: [0.24, 0.25, 0], r: [0, 0, -2] }); if (legs) [-0.03, 0.03].forEach((s) => K.add(BX(0.014, 0.34, 0.014), '#8b8b86', { p: [0, -0.22, s] })); });
			[[1.7, 0.3, 0.55, 2.2], [1.2, 0.3, 0.75, 0.4], [0.6, 0.3, 0.7, 1.6], [1.85, 0.3, -0.35, 3], [0.9, 0.3, -0.7, -0.6], [0.05, 0.3, 0.72, 2.7], [-0.9, 0.3, 0.6, 0.9], [-1.3, 0.3, -0.4, 2]].forEach((q) => bird(...q));
			[[1.5, 1.12, 0.03, 0.6], [1.3, 1.12, 0.16, 2.4], [0.8, 0.98, 0.24, 1.2], [-0.35, 1.76, 0, 0.3]].forEach((q) => bird(...q, 0));
			// ferns
			for (let i = 0; i < 22; i++) { const a = i * 2.4, d = 0.55 + (i % 5) * 0.12, p = [Math.cos(a) * d * 2.3, 0, Math.sin(a) * d]; if (Math.abs(p[2]) < 0.3) continue; for (let k = 0; k < 4; k++) K.add(new T.ConeGeometry(0.06, 0.34, 3), k % 2 ? '#5f8a3f' : '#7ba34c', { p: [p[0] + Math.sin(k * 1.6) * 0.1, 0.12, p[2] + Math.cos(k * 1.6) * 0.1], r: [Math.cos(k * 1.6) * 0.7, 0, -Math.sin(k * 1.6) * 0.7] }); }
		});
		{ const c = pt([282, 607]), t = -Math.PI / 2 - 0.12, w = (a, b) => at2([c[0] + a * Math.cos(t) + b * Math.sin(t), c[1] - a * Math.sin(t) + b * Math.cos(t)]); solids.box(...w(-0.2, 0), ry + t, 3.9, 0.75, y - 1, y + 1.95); solids.box(...w(1.35, 0), ry + t, 0.95, 0.5, y - 1, y + 2.1); }
		// ── before the front: the bicycles in a row, the green robot, the sign ──
		const cycle = (a, b, t, o) => put(a, G, b, t, () => {
			const r = 0.23, w = ['#2f9e6e', '#2b6fd6', '#d8392f'];
			[[-0.36, o], [0.36, o + 1]].forEach(([p, c]) => { K.add(new T.TorusGeometry(r, 0.03, 3, 11), w[c % 3], { p: [p, r + 0.03, 0] }); [0, 1.05, 2.1].forEach((q) => K.add(BX(r * 1.95, 0.012, 0.012), '#d3d7d5', { p: [p, r + 0.03, 0], r: [0, 0, q] })); K.add(new T.TorusGeometry(r + 0.045, 0.02, 3, 7, 1.7), w[(c + 2) % 3], { p: [p, r + 0.03, 0], r: [0, 0, 0.9], s: [1, 1, 1.6] }); });
			const Y = '#f7c31c';
			bar([-0.36, 0.26, 0], [-0.05, 0.26, 0], 0.025, Y, 4); bar([-0.05, 0.26, 0], [-0.17, 0.62, 0], 0.03, Y, 4); bar([-0.12, 0.42, 0], [0.24, 0.6, 0], 0.035, Y, 4); bar([-0.05, 0.28, 0], [0.24, 0.58, 0], 0.03, Y, 4); bar([0.36, 0.26, 0], [0.22, 0.86, 0], 0.025, Y, 4);
			K.add(BX(0.2, 0.06, 0.12), '#d8392f', { p: [-0.19, 0.67, 0] }).add(BX(0.18, 0.14, 0.24), '#b9302a', { p: [0.4, 0.76, 0] });
			bar([0.22, 0.86, 0], [0.2, 0.96, 0.2], 0.016, '#cfd3d2', 4); bar([0.22, 0.86, 0], [0.2, 0.96, -0.2], 0.016, '#cfd3d2', 4);
		});
		{
			const a = pt([952, 508]), b = pt([1046, 470]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
			for (let i = 0; i < 9; i++) cycle(a[0] + ((b[0] - a[0]) * i) / 8, a[1] + ((b[1] - a[1]) * i) / 8, t + Math.PI / 2 - 0.35, i);
			solids.box(...at2([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), ry + t, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.5, 1.1, y - 1, y + 1.1);
		}
		stand([1010, 632], G, 0.5, () => {
			const N = '#7fc241';
			K.add(BX(1, 0.26, 0.5), '#e7e0d6', { p: [-0.35, 0.12, 0.15], r: [0, 0.6, 0] }).add(BX(1, 0.26, 0.5), '#eadbd3', { p: [0.4, 0.13, 0.1], r: [0, -0.7, 0] });
			[-0.13, 0.13].forEach((s) => K.add(CY(0.085, 0.085, 0.3, 10), N, { p: [s, 0.4, 0] }));
			K.add(CY(0.32, 0.32, 0.56, 18), N, { p: [0, 0.82, 0] }).add(new T.SphereGeometry(0.32, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2), N, { p: [0, 1.14, 0], s: [1, 0.86, 1] }).add(CY(0.325, 0.325, 0.03, 18, true), '#f4f6ef', { p: [0, 1.12, 0] });
			[-1, 1].forEach((s) => { bar([s * 0.38, 1.02, 0], [s * 0.72, s < 0 ? 1.22 : 0.84, 0.05], 0.08, N, 8); K.add(SP(0.08, 7, 5), N, { p: [s * 0.72, s < 0 ? 1.22 : 0.84, 0.05] }).add(SP(0.04, 6, 5), '#ffffff', { p: [s * 0.12, 1.25, 0.26] }); bar([s * 0.12, 1.36, 0], [s * 0.2, 1.54, 0], 0.016, N, 5); });
		});
		solids.round(...at2(pt([1010, 632])), 0.82, y - 1, y + 1.55);
		// the white slab with the name in colour, on a grey foot; its back carries the same
		{
			const [p, q] = [-4.3, 17.1];
			put(p, 0, q, 0.5, () => {
				box(2.3, 0.6, 0.42, '#6d777d', [0, 0.3, 0]);
				box(2.36, 2.1, 0.34, '#f6f7f6', [0, 1.65, 0]);
				[0, 1].forEach((s) => put(0, 0, 0, s * Math.PI, () => {
					google(0.5, 0.05, null, (c, f) => put(c, 2.05, 0.2, 0, f));
					K.add(capitals('1600 AMPHITHEATRE', 0.13, { fat: 0.17, deep: 0, gap: 0.3 }), '#5b6469', { p: [0, 1.42, 0.2] });
					[1.2, 0.95].forEach((h) => box(2.2, 0.03, 0.36, '#c6cccd', [0, h, 0]));
					box(0.24, 0.2, 0.02, '#5b6469', [-0.95, 1.07, 0.19]);
				}));
			});
			solids.box(...at2([p, q]), ry + 0.5, 2.4, 0.46, y - 1, y + 2.7);
		}
		// ── green: the grove by the path, the ring round the sand, shrubs and yellow flowers in the beds ──
		[[752, 552, 2.3, 0.7], [745, 522, 2.7, 0.8], [785, 528, 2.4, 0.7], [815, 515, 2, 0.5]].forEach(([u, v, h, r]) => tree([u, v], h, r));
		[[100, 548, 2.3, 0.7], [84, 590, 2.4, 0.75], [95, 640, 2.2, 0.7], [135, 668, 2.2, 0.7], [180, 660, 2.3, 0.75], [150, 520, 2.3, 0.7], [190, 530, 2, 0.55], [232, 664, 2.4, 0.7], [336, 624, 2.2, 0.6], [180, 370, 2.4, 0.7], [178, 330, 2.5, 0.8], [186, 290, 2.3, 0.7], [140, 705, 2.2, 0.6]].forEach(([u, v, h, r], i) => tree([u, v], h, r, i % 3 ? '#5f8a3f' : '#86963f'));
		[[798, 650, 1.7, 0.42], [855, 636, 1.9, 0.45], [930, 632, 1.6, 0.4], [640, 655, 2, 0.5], [596, 668, 1.8, 0.45], [932, 508, 1.8, 0.42]].forEach(([u, v, h, r], i) => tree([u, v], h, r, i % 2 ? '#7d9a48' : '#a3a544'));
		// tall dark firs along both drives
		[...[-20, 120, 215, 310, 420, 530, 640, 760, 850].map((u, i) => [u, i % 2 ? 128 : 118]), ...[90, 200, 300, 420, 560, 660, 800].map((u, i) => [u, i % 2 ? 1016 : 1006]), [330, -40], [470, -55], [600, -35], [400, 1180], [540, 1184]].forEach((c, i) => {
			const [p, q] = pt(c), h = 2.8 + rnd(i) * 1.5, g = i % 3 ? '#4c7040' : '#5b7f45';
			K.add(CY(0.07, 0.09, 0.7, 5, true), '#6f5a48', { p: [p, 0.4, q] }).add(new T.ConeGeometry(0.62, h * 0.66, 7), g, { p: [p, 0.55 + h * 0.33, q] }).add(new T.ConeGeometry(0.44, h * 0.55, 7), g, { p: [p, h * 0.75, q], r: [0, 0.4, 0] });
			solids.round(...at2([p, q]), 0.35, y - 1, y + h);
		});
		for (let i = 0; i < 40; i++) { const t = i / 40, u = 778 + t * 226, v = (i % 2 ? 634 : 648) + rnd(i) * 10 - Math.sin(t * 3) * 6; bush([u, v], 0.13 + rnd(i + 3) * 0.1, ['#6f9448', '#8aa955', '#efb52b', '#5a7f3d', '#b4b95c'][i % 5]); }
		for (let i = 0; i < 12; i++) bush([704 + i * 10, 566 - i * 3 + rnd(i) * 6], 0.16, i % 3 ? '#6f9448' : '#efb52b');
		for (let i = 0; i < 8; i++) bush([908 + (i % 4) * 15, 512 + (i >> 2) * 14 - (i % 4) * 4], 0.15, i % 3 ? '#8aa955' : '#6f9448');
		done();
	};

	/**
	 * The Golden Gate Bridge from (x, z) both ways along z, San Francisco at +z and the Marin hills at -z: two towers in
	 * international orange that step back four times above the road, the cables with their hangers, and the road on its truss.
	 */
	const goldenGate = (x, z, ry, L = 46) => {
		const C = '#c9462c', D = '#a83a26', stone = '#cfc8bb', deck = 7.4, top = 27, a = L * 0.27, X = 2.75, end = L / 2 + 2, hill = -15.4;
		O(x, 0, z, ry);
		const cable = (t) => { const p = t * L; if (Math.abs(p) <= a) return deck + 1.4 + (top - deck - 1.4) * (p / a) ** 2; const q = (Math.abs(p) - a) / (L / 2 - a + L * 0.06); return mix(top, deck + 0.6, q) - 2.2 * Math.sin(Math.PI * Math.min(1, q)); };
		// ── the road: six lanes, a footway on either side, rails and lamps, the stiffening truss below ──
		K.add(BX(5.7, 0.3, end * 2), C, { p: [0, deck, 0] }).add(BX(3.6, 0.08, end * 2), '#6a6d72', { p: [0, deck + 0.17, 0] });
		for (let i = 0; i < 40; i++) { const p = (i / 39 - 0.5) * (end * 2 - 1); [-1.2, -0.6, 0.6, 1.2].forEach((q) => K.add(BX(0.05, 0.02, 0.5), '#eceae0', { p: [q, deck + 0.22, p] })); }
		K.add(BX(0.09, 0.03, end * 2), '#f2c84a', { p: [0, deck + 0.22, 0] });
		const panels = 44, step = (end * 2) / panels;
		[-1, 1].forEach((s) => {
			K.add(BX(0.85, 0.14, end * 2), '#b9aea2', { p: [s * 2.3, deck + 0.2, 0] }).add(BX(0.1, 0.2, end * 2), D, { p: [s * 1.86, deck + 0.3, 0] });
			K.add(BX(0.24, 0.24, end * 2), C, { p: [s * X, deck - 0.2, 0] }).add(BX(0.24, 0.24, end * 2), C, { p: [s * X, deck - 1.6, 0] });
			K.add(BX(0.1, 0.09, end * 2), C, { p: [s * 2.78, deck + 1.05, 0] }).add(BX(0.05, 0.05, end * 2), C, { p: [s * 2.78, deck + 0.7, 0] });
			for (let i = 0; i <= panels; i++) {
				const p = -end + i * step;
				K.add(BX(0.12, 1.4, 0.12), C, { p: [s * X, deck - 0.9, p] }).add(BX(0.08, 0.85, 0.08), C, { p: [s * 2.78, deck + 0.65, p] });
				if (i < panels) { bar([s * X, deck - (i % 2 ? 0.25 : 1.55), p], [s * X, deck - (i % 2 ? 1.55 : 0.25), p + step], 0.075, D, 5); for (let k = 1; k < 4; k++) K.add(BX(0.035, 0.75, 0.035), D, { p: [s * 2.78, deck + 0.65, p + (k * step) / 4] }); }
			}
			// the cable, with a band and a pair of ropes at every hanger
			K.add(TUBE([...Array(41)].map((_, i) => [s * X, cable(i / 40 - 0.5), (i / 40 - 0.5) * L]), 0.2, 120, 8), C);
			for (let i = 1; i < 42; i++) { const t = i / 42 - 0.5, h = cable(t); if (h > deck + 1.6 && Math.abs(Math.abs(t * L) - a) > 0.9) { [-0.07, 0.07].forEach((o) => K.add(BX(0.035, h - deck, 0.035), C, { p: [s * X, (h + deck) / 2, t * L + o] })); K.add(BX(0.46, 0.46, 0.2), D, { p: [s * X, h, t * L] }); } }
			// lamps with an arm bent over the road
			for (let i = -4; i <= 4; i++) { const p = i * 4.6 + 1.2; if (Math.abs(Math.abs(p) - a) < 1.6 || p < hill) continue; bar([s * 2.6, deck + 0.2, p], [s * 2.6, deck + 2.7, p], 0.05, C, 6); bar([s * 2.6, deck + 2.7, p], [s * 2.1, deck + 2.95, p], 0.045, C, 6); K.add(SP(0.14, 8, 6), '#ffd27a', { p: [s * 2.02, deck + 2.86, p], s: [1.5, 0.7, 1], m: 6 }); }
		});
		for (let i = 0; i < panels; i++) { const p = -end + i * step; K.add(BX(5.5, 0.12, 0.14), D, { p: [0, deck - 1.6, p] }); bar([(i % 2 ? 1 : -1) * 2.7, deck - 1.6, p], [(i % 2 ? -1 : 1) * 2.7, deck - 1.6, p + step], 0.06, D, 4); }
		[[-1.5, -8.6, '#e9e6de'], [-0.9, -3, '#3f6fa8'], [-1.5, 4.2, '#c8b04a'], [-0.9, 9.6, '#4b5256'], [0.9, -6.4, '#d8d8d4'], [1.5, 0.6, '#b8362b'], [0.9, 6.9, '#6f8f6a'], [1.5, 15.5, '#e9e6de'], [-1.5, 18, '#3c4247']].forEach(([b, p, c]) => K.add(BX(0.44, 0.22, 0.95), c, { p: [b, deck + 0.38, p] }).add(BX(0.38, 0.2, 0.5), '#2a343b', { p: [b, deck + 0.57, p - 0.04], m: 4 }));
		// ── the towers ──
		/** A stretch of a tower's leg: a cross in plan, so that its corners are notched, with grooves down each face. */
		const leg = (px, y0, y1, w, d) => {
			const h = y1 - y0, m = (y0 + y1) / 2;
			K.add(BX(w * 0.66, h, d), C, { p: [px, m, 0] }).add(BX(w, h, d * 0.62), C, { p: [px, m, 0] }).add(BX(w * 0.84, h - 0.02, d * 0.84), C, { p: [px, m, 0] });
			[-1, 1].forEach((s) => { [-0.17, 0, 0.17].forEach((q) => K.add(BX(0.05, h - 0.3, 0.03), D, { p: [px + q * w, m, s * (d / 2 + 0.005)] })); [-0.16, 0.16].forEach((q) => K.add(BX(0.03, h - 0.3, 0.05), D, { p: [px + s * (w / 2 + 0.005), m, q * d] })); });
		};
		const stage = [[deck, 13.6, 1.55, 2.1], [13.6, 18.7, 1.38, 1.86], [18.7, 23.2, 1.2, 1.62], [23.2, top + 0.6, 1.02, 1.4]];
		[-1, 1].forEach((e) => put(0, 0, e * a, 0, () => {
			// the pier: rough concrete in steps, on the San Francisco side within an oval wall against the sea
			[-1, 1].forEach((s) => K.add(BX(2.7, 8.4, 3.4), stone, { p: [s * X, -2.9, 0], m: 5 }).add(BX(2.3, 0.5, 2.9), stone, { p: [s * X, 1.5, 0] }));
			K.add(BX(7, 7.6, 2.2), stone, { p: [0, -3.1, 0], m: 5 });
			if (e > 0) K.add(new T.CylinderGeometry(1, 1.02, 8, 40), '#c2baac', { p: [0, -3.7, 0], s: [5.2, 1, 3.6], m: 5 }).add(new T.TorusGeometry(1, 0.03, 5, 40), '#dcd5c6', { p: [0, 0.32, 0], r: [Math.PI / 2, 0, 0], s: [5.15, 3.55, 6] });
			[-1, 1].forEach((s) => {
				leg(s * X, 1.7, 2.6, 1.95, 2.6);
				leg(s * X, 2.6, deck, 1.72, 2.32);
				stage.forEach(([p, q, w, d]) => leg(s * X, p, q, w, d));
				// a collar where each stage ends, a walk with a rail round the leg at the road
				stage.slice(0, 3).forEach(([, q, w, d]) => K.add(BX(w * 0.94, 0.16, d * 0.94), D, { p: [s * X, q + 0.06, 0] }).add(BX(w * 0.7, 0.3, d + 0.04), C, { p: [s * X, q - 0.1, 0] }));
				K.add(BX(1.6, 0.16, 4), C, { p: [s * (X + 0.7), deck + 0.06, 0] }).add(BX(1.4, 0.5, 2.9), D, { p: [s * (X + 0.5), deck - 0.25, 0] });
				K.add(BX(0.07, 0.07, 4), C, { p: [s * (X + 1.45), deck + 1, 0] });
				for (let i = 0; i <= 8; i++) K.add(BX(0.06, 0.9, 0.06), C, { p: [s * (X + 1.45), deck + 0.58, i * 0.5 - 2] });
				[-2, 2].forEach((q) => K.add(BX(0.8, 0.07, 0.07), C, { p: [s * (X + 1.05), deck + 1, q] }));
				// the saddle, and the red lamp over it
				K.add(BX(1.16, 0.24, 1.56), C, { p: [s * X, top + 0.7, 0] }).add(BX(0.6, 0.36, 1.2), D, { p: [s * X, top + 0.95, 0] }).add(CY(0.05, 0.05, 0.5, 6), C, { p: [s * X, top + 1.3, 0] }).add(SP(0.2, 10, 8), '#ff6a4a', { p: [s * X, top + 1.6, 0], m: 6 });
			});
			// the portals between the legs: ribbed beams whose lower corners bend down into the legs
			stage.forEach(([, q, w], i) => {
				const u = X - w * 0.3, hi = i === 3 ? q - 0.1 : q + 0.35, t = [1.75, 1.6, 1.45, 1.35][i], b = hi - t, r = 0.95;
				const S = [[-u, hi], [-u, b - r], ...[0.08, 0.25, 0.5, 0.75, 1].map((k) => { const g = (k * Math.PI) / 2; return [-(X - w / 2) + r * (1 - Math.cos(g)), b - r * (1 - Math.sin(g))]; })];
				const all = [...S, ...S.slice(1).reverse().map(([p, h]) => [-p, h]), [u, hi]];
				K.add(EX(all, 0.95 - i * 0.08), C);
				[-1, 1].forEach((f) => { const f0 = f * ((0.95 - i * 0.08) / 2 + 0.02); for (let k = -5; k <= 5; k++) K.add(BX(0.1, t - 0.36 - Math.abs(k) * 0.02, 0.06), D, { p: [k * 0.3, hi - t / 2, f0] }); [hi - 0.09, b + 0.08].forEach((h) => K.add(BX((X - w / 2) * 2, 0.14, 0.1), C, { p: [0, h, f0] })); });
			});
			// below the road: two crosses one over the other between three ties
			[-0.62, 0.62].forEach((f) => {
				[1.95, 4, 5.75].forEach((h) => K.add(BX(4, 0.34, 0.3), C, { p: [0, h, f] }));
				[[2.05, 3.9], [4.1, 5.65]].forEach(([p, q]) => [-1, 1].forEach((s) => bar([-1.95 * s, p, f], [1.95 * s, q, f], 0.16, C, 4)));
			});
		}));
		// ── the ends: tall stepped pylons of concrete; on the Marin side the road runs into the hill through an arch ──
		const pylon = (px, p) => {
			K.add(BX(1.5, deck + 8.6, 2.4), stone, { p: [px, (deck + 3 - 5.6) / 2, p], m: 5 }).add(BX(1.24, 0.8, 2), stone, { p: [px, deck + 3.3, p] }).add(BX(0.9, 0.5, 1.5), '#ddd6c8', { p: [px, deck + 3.9, p] });
			[-1, 1].forEach((s) => [-0.5, 0, 0.5].forEach((q) => K.add(BX(0.05, deck, 0.16), '#aaa293', { p: [px + s * 0.76, deck / 2 - 0.5, p + q] })));
			[-1, 1].forEach((s) => K.add(BX(0.5, deck + 2, 0.05), '#aaa293', { p: [px, deck / 2 + 0.6, p + s * 1.21] }));
		};
		[-1, 1].forEach((s) => pylon(s * 3.75, end - 1.4));
		K.add(BX(6, 11, 2), stone, { p: [0, deck - 7, end - 1.2], m: 5 });
		[-1, 1].forEach((s) => pylon(s * 3.75, hill + 0.4));
		{
			const S = [[-4.4, 0], [-4.4, 5], [-2.6, 6], [2.6, 6], [4.4, 5], [4.4, 0], [2.4, 0]];
			for (let i = 0; i <= 10; i++) { const g = (i / 10) * Math.PI; S.push([Math.cos(g) * 2.4, 1.5 + Math.sin(g) * 2.4]); }
			S.push([-2.4, 0]);
			K.add(EX(S, 1.6), stone, { p: [0, deck + 0.2, hill - 0.9], m: 5 }).add(BX(5.6, 5, 0.1), '#23262a', { p: [0, deck + 2.4, hill - 1.6] });
			for (let i = 0; i < 3; i++) K.add(new T.TorusGeometry(2.5 + i * 0.22, 0.09, 6, 24, Math.PI), i % 2 ? '#e7e1d4' : C, { p: [0, deck + 1.7, hill - 0.08] });
			K.add(BX(8.8, 13, 1.6), stone, { p: [0, deck - 6.4, hill - 0.9], m: 5 });
		}
		done();
		const S = (w, d, lo, hi, u, v) => solids.box(x, z, ry, w, d, lo, hi, u, v);
		S(5.9, end * 2, deck - 1.75, deck + 0.28, 0, 0);
		[-1, 1].forEach((s) => {
			// the rails, and the cables in short steps
			S(0.2, end * 2, deck, deck + 1.12, s * 2.8, 0);
			for (let i = 0; i < 40; i++) { const t = (i + 0.5) / 40 - 0.5, h = cable(t), g = L / 80 / L; if (Math.abs(Math.abs(t * L) - a) < 0.7) continue; S(0.42, L / 40 + 0.05, Math.min(h, cable(t + g), cable(t - g)) - 0.25, Math.max(h, cable(t + g), cable(t - g)) + 0.25, s * X, t * L); }
		});
		[-1, 1].forEach((e) => {
			S(8.2, 3.4, -9, 1.75, 0, e * a);
			S(5, 1.6, -9, deck - 1.4, 0, e * a);
			if (e > 0) S(9.4, 6.4, -9, 0.4, 0, a);
			[-1, 1].forEach((s) => { S(1.75, 2.4, -9, deck, s * X, e * a); S(1.6, 2.15, deck - 0.2, 13.7, s * X, e * a); S(1.3, 1.8, 13.5, top + 1.6, s * X, e * a); S(1.6, 4, deck - 0.6, deck + 0.2, s * (X + 0.7), e * a); S(1.6, 2.5, -9, deck + 4, s * 3.75, e > 0 ? end - 1.4 : hill + 0.4); });
			stage.forEach(([, q], i) => { const hi = i === 3 ? q - 0.1 : q + 0.35; S(5, 1, hi - [1.75, 1.6, 1.45, 1.35][i], hi, 0, e * a); });
		});
		S(8.8, 1.7, deck + 3.9, deck + 6.2, 0, hill - 0.9);
		[-1, 1].forEach((s) => S(2, 1.7, -9, deck + 5, s * 3.4, hill - 0.9));
		S(5, 0.4, deck, deck + 5, 0, hill - 1.7);
	};
	return { nvidia, googleplex, goldenGate };
}
