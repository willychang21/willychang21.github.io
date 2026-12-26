// More of the University of Illinois: buildings around the Quad and the south end of campus.
import * as T from 'three';
import { masonry } from './taiwan.js';

export function campus(K, at, B, solids, sign) {
	const { BX, CY, LA, TUBE, O, win } = B,
		{ put, cloth, slab, rect, arch, mix } = masonry(K, B),
		TAU = Math.PI * 2,
		BRICK = '#a9543d',
		TRIM = '#f3ecdc',
		SLATE = '#6d7a84';
	const done = () => K.base.identity();
	/** A hipped slate roof over w × d, flat at the top when `flat` is given. */
	const hip = (w, d, h, y, c = SLATE, cut = 0.86) => {
		const a = w / 2, b = d / 2, r = Math.min(a, b) * cut;
		const face = (p, q, s, t, len) => K.add(cloth(1, 1, (u, v) => { const L = p.map((e, i) => mix(e, q[i], u)), H = t.map((e, i) => mix(e, s[i], u)); return L.map((e, i) => mix(e, H[i], v)); }, len, 5), c, { m: 3 });
		const lo = [[-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b]], hi = [[-a + r, y + h, b - r], [a - r, y + h, b - r], [a - r, y + h, -b + r], [-a + r, y + h, -b + r]];
		for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; face(lo[i], lo[j], hi[j], hi[i], i % 2 ? d : w); }
		K.add(BX(w - 2 * r + 0.1, 0.12, d - 2 * r + 0.1), c, { p: [0, y + h, 0] });
	};
	/** A run of tall windows, white-framed, on a wall facing +z. */
	const row = (n, step, y, z, w = 0.8, h = 1.5) => { for (let i = 0; i < n; i++) win((i - (n - 1) / 2) * step, y, z, 0, TRIM, null, 0, w, h); };

	/** The Illini Union: Georgian brick, a white portico and a cupola, closing the north end of the Quad. */
	const union = (x, z, ry) => {
		const y = at(x, z) - 0.1;
		O(x, y, z, ry);
		K.add(BX(31, 1.6, 12.4), '#c9c0b0', { p: [0, -0.3, 0], m: 5 });
		K.add(BX(17, 8.6, 9), BRICK, { p: [0, 4.6, -0.6], m: 10 });
		[-1, 1].forEach((s) => {
			K.add(BX(6.8, 6.6, 10.8), BRICK, { p: [s * 11.8, 3.6, 0], m: 10 }).add(BX(7.2, 0.4, 11.2), TRIM, { p: [s * 11.8, 7, 0] });
			put(s * 11.8, 0, 0, 0, () => { hip(7.6, 11.6, 2.5, 7.2); row(2, 2.6, 2.4, 5.42); row(2, 2.6, 5.2, 5.42, 0.8, 1.2); });
			put(s * 11.8, 0, 0, (s * Math.PI) / 2, () => { row(4, 2.4, 2.4, 3.42); row(4, 2.4, 5.2, 3.42, 0.8, 1.2); });
			K.add(BX(1, 4, 1.6), BRICK, { p: [s * 7.4, 11.6, -1], m: 10 }).add(BX(1.2, 0.3, 1.8), TRIM, { p: [s * 7.4, 13.6, -1] });
			[2.4, 5.2, 7.6].forEach((h, i) => { for (let k = 0; k < 2; k++) win(s * (5.4 + k * 2), h, 3.92, 0, TRIM, null, 0, 0.8, i > 1 ? 0.9 : 1.5); });
		});
		put(0, 0, -0.6, Math.PI, () => { [2.4, 5.2].forEach((h) => row(7, 2.3, h, 4.52)); });
		K.add(BX(17.6, 0.5, 9.8), TRIM, { p: [0, 9.1, -0.6] });
		put(0, 0, -0.6, 0, () => hip(18, 10.2, 3.2, 9.3));
		// the portico: a tall arcade below, white columns above, a pediment
		K.add(BX(9.2, 0.4, 3), '#d8d0c0', { p: [0, 0.6, 5.2], m: 5 });
		for (let i = 0; i < 6; i++) K.add(CY(0.3, 0.36, 7.4, 16), '#fdfaf2', { p: [(i - 2.5) * 1.66, 4.5, 6.1] }).add(BX(0.86, 0.26, 0.86), '#fdfaf2', { p: [(i - 2.5) * 1.66, 8.3, 6.1] }).add(BX(0.86, 0.24, 0.86), '#fdfaf2', { p: [(i - 2.5) * 1.66, 0.9, 6.1] });
		K.add(BX(9.6, 0.8, 3.4), TRIM, { p: [0, 8.8, 5.2] }).add(slab((p) => p.moveTo(-4.9, 0).lineTo(4.9, 0).lineTo(0, 1.9).lineTo(-4.9, 0), [], 0.4), TRIM, { p: [0, 9.2, 6.7] });
		[-1, 1].forEach((s) => K.add(cloth(1, 1, (u, v) => [s * mix(5.1, 0, v), mix(9.25, 11.25, v), mix(1, 7, s > 0 ? 1 - u : u)], 6, 5), SLATE, { m: 3 }));
		sign('union', 7.4, 0.82, [0, 8.8, 6.93]);
		[-1, 0, 1].forEach((i) => K.add(BX(1.4, 3, 0.16), '#fdfaf2', { p: [i * 2.4, 2.2, 3.96] }).add(BX(1.1, 2.6, 0.18), '#3f6f8e', { p: [i * 2.4, 2.1, 3.98], m: 4 }).add(new T.TorusGeometry(0.64, 0.1, 6, 18, Math.PI), '#fdfaf2', { p: [i * 2.4, 3.6, 4.02] }));
		[-1, 0, 1].forEach((i) => win(i * 2.4, 6.6, 3.92, 0, TRIM, null, 0, 0.9, 1.8));
		// the cupola
		K.add(BX(3, 1.6, 3), TRIM, { p: [0, 13, -0.6] }).add(CY(1.2, 1.2, 2.2, 8), '#fdfaf2', { p: [0, 14.9, -0.6] });
		for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; K.add(BX(0.5, 1.4, 0.1), '#3f6f8e', { p: [Math.sin(a) * 1.13, 14.9, -0.6 + Math.cos(a) * 1.13], r: [0, a, 0], m: 4 }).add(CY(0.1, 0.1, 2.2, 8), '#fdfaf2', { p: [Math.sin(a + 0.39) * 1.3, 14.9, -0.6 + Math.cos(a + 0.39) * 1.3] }); }
		K.add(CY(1.5, 1.5, 0.2, 24), TRIM, { p: [0, 16.05, -0.6] }).add(new T.SphereGeometry(1.3, 24, 12, 0, TAU, 0, Math.PI / 2), '#5f9a86', { p: [0, 16.1, -0.6] }).add(CY(0.04, 0.16, 2, 8), '#e9c46a', { p: [0, 18.2, -0.6], k: 1 });
		for (let i = 0; i < 4; i++) K.add(BX(9, 0.18 * (4 - i) + 0.5, 0.42), '#d8d0c0', { p: [0, (0.18 * (4 - i)) / 2 - 0.25, 6.9 + i * 0.42], m: 5 });
		done();
		solids.box(x, z, ry, 31.4, 12.8, y - 3, y + 7.4);
		solids.box(x, z, ry, 31, 8, y + 7, y + 10);
		solids.box(x, z, ry, 18.2, 10.4, y + 6, y + 12.6, 0, -0.6);
		solids.box(x, z, ry, 10.4, 6, y - 2, y + 11.4, 0, 4.4);
		solids.box(x, z, ry, 3.2, 3.2, y + 12, y + 19.2, 0, -0.6);
	};

	/** Grainger Library: a hollow curve of brick laid in diamonds, between two gabled ends. */
	const grainger = (x, z, ry) => {
		const y = at(x, z) - 0.1;
		O(x, y, z, ry);
		const R = 26, span = 0.42, n = 9;
		// the curved middle opens towards the front: its centre lies ahead of it
		for (let i = 0; i < n; i++) {
			const a = ((i + 0.5) / n - 0.5) * 2 * span, w = (2 * span * R) / n + 0.12;
			put(Math.sin(a) * R, 0, R - 4.4 - Math.cos(a) * R + 0, -a, () => {
				K.add(BX(w + 0.24, 8.6, 6), '#b5583c', { p: [0, 2.3, -3], m: 10 }).add(BX(w + 0.24, 0.5, 6.2), TRIM, { p: [0, 6.7, -3] }).add(BX(w + 0.24, 0.3, 6.1), TRIM, { p: [0, 2.6, -3] });
				if (i === 4) return;
				win(0, 1.5, 0.02, 0, TRIM, null, 0, 1.3, 1.5);
				win(0, 4.6, 0.02, 0, TRIM, null, 0, 1.3, 2.2);
				[-1, 1].forEach((s) => K.add(BX(0.62, 0.62, 0.05), '#7e3a2a', { p: [s * (w / 2), 4.7, 0.02], r: [0, 0, Math.PI / 4] }));
			});
		}
		K.add(cloth(36, 4, (u, v) => { const a = (u - 0.5) * 2 * span, r = R + mix(-0.5, 6.6, v) , q = Math.sin(v * Math.PI); return [Math.sin(a) * r, 6.9 + q * 2.9, R - 4.4 - Math.cos(a) * r]; }, 22, 8), SLATE, { m: 3 });
		// the portico in the middle
		K.add(BX(4.4, 0.4, 2.4), '#d8d0c0', { p: [0, 0.2, -3.4], m: 5 }).add(BX(4.2, 0.6, 2.2), TRIM, { p: [0, 4, -3.4] }).add(BX(1.7, 2.8, 0.14), '#3f6f8e', { p: [0, 1.8, -4.34], m: 4 });
		[-1.7, -0.6, 0.6, 1.7].forEach((q) => K.add(CY(0.18, 0.21, 3.4, 12), '#fdfaf2', { p: [q, 2.1, -2.6] }));
		win(0, 5.4, -4.36, 0, TRIM, null, 0, 1.6, 1.2);
		[-1, 1].forEach((s) => put(s * 14.2, 0, -2.4, -s * 0.24, () => {
			K.add(BX(8.6, 10, 10), '#b5583c', { p: [0, 3, 0], m: 10 }).add(BX(9, 0.5, 10.4), TRIM, { p: [0, 8.1, 0] }).add(BX(8.7, 0.3, 10.1), TRIM, { p: [0, 2.7, 0] });
			hip(9.4, 10.8, 3.4, 8.3);
			// diamonds of darker brick
			for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) K.add(BX(0.5, 0.5, 0.05), '#7e3a2a', { p: [(i - 2) * 1.7 + (j % 2 ? 0.85 : 0) - 0.4, 3.6 + j * 1.5, 5.02], r: [0, 0, Math.PI / 4] });
			for (let i = 0; i < 3; i++) K.add(BX(1.5, 1.7, 0.1), '#2f3a44', { p: [(i - 1) * 2.5, 0.9, 5.0] }).add(new T.CircleGeometry(0.75, 20, 0, Math.PI), '#2f3a44', { p: [(i - 1) * 2.5, 1.75, 5.05] }).add(new T.TorusGeometry(0.78, 0.09, 6, 18, Math.PI), TRIM, { p: [(i - 1) * 2.5, 1.75, 5.06] });
			[-1, 0, 1].forEach((i) => win(i * 1.5, 5.6, 5.0, 0, TRIM, null, 0, 1, 2));
			// the round-headed dormer
			K.add(BX(3.6, 1.2, 2.4), SLATE, { p: [0, 9.1, 3.6] }).add(CY(1.8, 1.8, 2.4, 28, false), SLATE, { p: [0, 9.7, 3.6], r: [Math.PI / 2, 0, 0] }).add(new T.CircleGeometry(1.45, 28, 0, Math.PI), '#3f6f8e', { p: [0, 9.2, 4.84], m: 4 }).add(new T.TorusGeometry(1.5, 0.13, 8, 28, Math.PI), TRIM, { p: [0, 9.2, 4.86] });
			for (let i = 1; i < 4; i++) { const a = (i / 4) * Math.PI; K.add(BX(1.4, 0.08, 0.08), TRIM, { p: [Math.cos(a) * 0.72, 9.2 + Math.sin(a) * 0.72, 4.88], r: [0, 0, a] }); }
			K.add(BX(1.3, 3.6, 1.3), '#b5583c', { p: [s * 2.4, 11.4, -1.4], m: 10 }).add(BX(1.6, 0.4, 1.6), '#8f4532', { p: [s * 2.4, 13.2, -1.4] });
			put(0, 0, 0, (s * Math.PI) / 2, () => { [1.5, 5.4].forEach((h) => [-2.6, 0, 2.6].forEach((q) => win(q, h, 4.32, 0, TRIM, null, 0, 1, 1.5))); });
			put(0, 0, 0, Math.PI, () => { [1.5, 5.4].forEach((h) => [-2, 0, 2].forEach((q) => win(q, h, 5.02, 0, TRIM, null, 0, 1, 1.5))); });
		}));
		sign('grainger', 4.1, 0.46, [0, 4, -2.27]);
		done();
		const c = Math.cos(ry), q = Math.sin(ry);
		[-1, 1].forEach((s) => { solids.box(x, z, ry - s * 0.24, 9.4, 10.8, y - 3, y + 10, s * 14.2 * Math.cos(0.24) - 2.4 * -s * Math.sin(0.24) * -1, -2.4 * Math.cos(0.24) + 14.2 * Math.sin(0.24)); });
		for (let i = 0; i < 5; i++) { const a = ((i + 0.5) / 5 - 0.5) * 2 * span, r = R + 3, lx = Math.sin(a) * r, lz = R - 4.4 - Math.cos(a) * r; solids.box(x + lx * c + lz * q, z - lx * q + lz * c, ry - a, 5.6, 6.8, y - 3, y + 10); }
		[-1, 1].forEach((s) => solids.round(x + s * 14.6 * c - 3.4 * q, z - s * 14.6 * q - 3.4 * c, 4, y + 8, y + 13.6));
		solids.box(x, z, ry, 4.6, 2.6, y - 2, y + 4.4, 0, -3.4);
	};

	/** McFarland Carillon: slim brick walls with a white slot cut down the middle, bells in a black cage. */
	const carillon = (x, z, ry) => {
		const y = at(x, z) - 0.1;
		O(x, y, z, ry);
		K.add(CY(6.4, 6.6, 0.8, 48), '#d2cabc', { p: [0, 0, 0], m: 5 }).add(new T.TorusGeometry(5.6, 0.12, 6, 48), '#b5583c', { p: [0, 0.42, 0], r: [Math.PI / 2, 0, 0] });
		const W = 4.8, H = 23;
		const face = () => slab((p) => {
			p.moveTo(-W / 2, 0).lineTo(W / 2, 0).lineTo(W / 2, H - 0.7);
			p.absarc(W / 2 - 0.6, H - 0.6, 0.6, 0, Math.PI / 2, false);
			p.lineTo(1.15, H - 0.2);
			p.lineTo(1.15, 13.2);
			p.absarc(0, 13.2, 1.15, 0, Math.PI, true);
			p.lineTo(-1.15, H - 0.2);
			p.lineTo(-W / 2 + 0.6, H);
			p.absarc(-W / 2 + 0.6, H - 0.6, 0.6, Math.PI / 2, Math.PI, false);
			p.lineTo(-W / 2, 0);
		}, [arch(-1.45, 1.05, 0.05, 3.7), arch(1.45, 1.05, 0.05, 3.7), rect(-0.32, 0.6, 0.32, 10.6)], 0.62);
		[0, 1].forEach((i) => put(0, 0, 0, i * Math.PI, () => {
			K.add(face(), '#b5644c', { p: [0, 0.4, 1.75], m: 10 });
			K.add(TUBE([[1.12, H + 0.1, 2], [1.12, 17, 2], [1.12, 13.8, 2], [0.8, 12.8, 2], [0, 12.42, 2], [-0.8, 12.8, 2], [-1.12, 13.8, 2], [-1.12, 17, 2], [-1.12, H + 0.1, 2]], 0.16, 60, 8), '#fbf8f0');
			[-1.45, 1.45].forEach((q) => K.add(new T.TorusGeometry(0.6, 0.1, 6, 18, Math.PI), '#8f4532', { p: [q, 4.1, 2.08] }));
			K.add(BX(0.62, H - 6, 3.2), '#a85a43', { p: [W / 2 - 0.33, (H - 6) / 2 + 5.6, 0], m: 10 });
		}));
		for (let i = 0; i < 8; i++) K.add(BX(2.2, 0.12, 2.6), '#3a3f45', { p: [0, 3 + i * 2.5, 0] });
		// the bell cage and its flaring roof
		for (let k = 0; k < 4; k++) { K.add(BX(4.2, 0.16, 4.2), '#24282d', { p: [0, 23.3 + k * 1.75, 0] }); for (let i = 0; i < 4; i++) { const a = [-1.4, -0.45, 0.5, 1.4][i], r = 0.52 - k * 0.09; for (let j = -1; j < 2; j += 2) K.add(LA([[0, 0.9], [0.24, 0.86], [0.42, 0.5], [0.52, 0.12], [0.72, -0.1], [0.7, -0.14], [0, -0.05]].map(([p, q]) => [p * r * 1.7, q * r * 1.7]), 16), '#8a6a3a', { p: [a, 24.1 + k * 1.75, j * 1.2], k: 1 }); } }
		[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1.0], [0, -1], [1, 0], [-1, 0]].forEach(([a, b]) => K.add(BX(0.2, 7.2, 0.2), '#24282d', { p: [a * 2, 26.4, b * 2] }));
		for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) put(0, 0, 0, (i * Math.PI) / 2, () => K.add(BX(4.3, 0.08, 0.08), '#24282d', { p: [0, 24.2 + k * 1.75, 2], r: [0, 0, k % 2 ? 0.4 : -0.4] }));
		K.add(CY(2.2, 4.2, 3.4, 4).rotateY(Math.PI / 4), '#343c43', { p: [0, 31.6, 0], m: 7 }).add(BX(5.9, 0.2, 5.9), '#24282d', { p: [0, 29.95, 0] }).add(BX(3.2, 0.2, 3.2), '#24282d', { p: [0, 33.4, 0] });
		done();
		solids.round(x, z, 6.5, y - 3, y + 0.5);
		solids.box(x, z, ry, 5, 4.4, y - 1, y + 24.2);
		solids.box(x, z, ry, 4.6, 4.6, y + 23, y + 30.2);
		solids.box(x, z, ry, 6, 6, y + 29.6, y + 33.8);
	};

	/** Memorial Stadium: brick towers and colonnades, steep stands, orange end zones. */
	const stadium = (x, z, ry) => {
		const y = at(x, z) - 0.1,
			L = 27, W = 13.4;
		O(x, y, z, ry);
		K.add(BX(W + 3.4, 1.2, L + 3), '#5e9c4a', { p: [0, -0.35, 0] });
		for (let i = 0; i < 12; i++) K.add(BX(W - 1.4, 0.05, (L - 5) / 12), i % 2 ? '#4f9143' : '#62a94f', { p: [0, 0.27, ((i + 0.5) / 12 - 0.5) * (L - 5)] });
		for (let i = 0; i <= 10; i++) K.add(BX(W - 1.5, 0.05, 0.1), '#ffffff', { p: [0, 0.29, (i / 10 - 0.5) * (L - 5)] });
		[-1, 1].forEach((s) => {
			K.add(BX(0.12, 0.05, L - 1), '#ffffff', { p: [s * (W / 2 - 0.7), 0.3, 0] }).add(BX(W - 1.4, 0.06, 2.4), '#e8602c', { p: [0, 0.27, s * (L / 2 - 1.4)] });
			sign('illinois', 9.6, 1.9, [0, 0.33, s * (L / 2 - 1.4)], [-Math.PI / 2, 0, s > 0 ? 0 : Math.PI]);
			K.add(TUBE([[0, 0.2, s * (L / 2 + 0.5)], [0, 1.7, s * (L / 2 + 0.5)], [0, 2, s * (L / 2 - 0.1)]], 0.1, 10, 6), '#f6c945').add(BX(3, 0.12, 0.12), '#f6c945', { p: [0, 2, s * (L / 2 - 0.1)] });
			[-1.5, 1.5].forEach((q) => K.add(CY(0.06, 0.06, 3.4, 6), '#f6c945', { p: [q, 3.7, s * (L / 2 - 0.1)] }));
			// the long stands, in two decks, with a colonnade of brick outside
			const n = 15;
			for (let i = 0; i < n; i++) K.add(BX(0.72, 0.6 + i * 0.52, L + 1), i % 5 === 4 ? '#e8602c' : i % 2 ? '#c3c6c8' : '#aeb3b7', { p: [s * (W / 2 + 0.9 + i * 0.68), (0.6 + i * 0.52) / 2, 0] });
			const o = W / 2 + 0.9 + n * 0.68 + 0.5;
			K.add(BX(1, 9, L + 1), BRICK, { p: [s * o, 4.5, 0], m: 10 }).add(BX(1.6, 0.4, L + 1.4), TRIM, { p: [s * o, 9.1, 0] }).add(BX(1.3, 0.3, L + 1.2), TRIM, { p: [s * o, 3.4, 0] });
			put(s * (o + 0.5), 0, 0, (s * Math.PI) / 2, () => { for (let i = 0; i < 11; i++) { const q = (i - 5) * 2.4; K.add(BX(1.3, 2, 0.1), '#33272a', { p: [q, 1.3, 0.02] }).add(new T.CircleGeometry(0.65, 18, 0, Math.PI), '#33272a', { p: [q, 2.3, 0.08] }).add(BX(1.3, 4, 0.1), '#40343a', { p: [q, 6, 0.02] }); K.add(CY(0.24, 0.27, 5.2, 12), TRIM, { p: [q + 1.2, 6.2, 0.36] }); } });
			// corner towers
			[-1, 1].forEach((e) => put(s * (o - 2.4), 0, e * (L / 2 + 3), 0, () => {
				K.add(BX(6.4, 10.6, 6), BRICK, { p: [0, 5.3, 0], m: 10 }).add(BX(7, 0.5, 6.6), TRIM, { p: [0, 8.8, 0] }).add(BX(6.8, 0.5, 6.4), TRIM, { p: [0, 10.8, 0] }).add(BX(5, 0.5, 4.6), '#d9d6cc', { p: [0, 11.1, 0] });
				for (let i = 0; i < 4; i++) put(0, 0, 0, (i * Math.PI) / 2, () => { const f = i % 2 ? 3.22 : 3.02; [-1.7, 0, 1.7].forEach((q) => { K.add(BX(0.9, 3.4, 0.1), '#3f6f8e', { p: [q, 6.2, f], m: 4 }).add(BX(0.08, 3.4, 0.14), TRIM, { p: [q, 6.2, f] }).add(BX(1.2, 0.2, 0.2), TRIM, { p: [q, 4.4, f] }); }); K.add(BX(1.6, 2.4, 0.12), '#33272a', { p: [0, 1.3, f] }); });
			}));
			if (s > 0) { K.add(BX(2.4, 3.6, L - 4), '#eceae4', { p: [o - 1, 10.9, 0] }).add(BX(0.1, 1.3, L - 5), '#3f6f8e', { p: [o - 2.24, 11.6, 0], m: 4 }).add(BX(0.1, 0.9, L - 5), '#3f6f8e', { p: [o - 2.24, 9.9, 0], m: 4 }); }
		});
		// the horseshoe closes the north end; the south end has the big screen
		for (let i = 0; i < 9; i++) K.add(BX(W + 2 + i * 1.1, 0.6 + i * 0.52, 0.72), i % 2 ? '#c3c6c8' : '#aeb3b7', { p: [0, (0.6 + i * 0.52) / 2, -(L / 2 + 1.4 + i * 0.68)] });
		K.add(BX(W + 11.6, 5.4, 0.9), BRICK, { p: [0, 2.7, -(L / 2 + 7.9)], m: 10 }).add(BX(W + 12, 0.35, 1.3), TRIM, { p: [0, 5.5, -(L / 2 + 7.9)] });
		K.add(BX(11, 4.4, 0.6), '#1b2433', { p: [0, 6.4, L / 2 + 4.4] }).add(BX(10.2, 0.2, 0.7), '#e8602c', { p: [0, 4.4, L / 2 + 4.4], m: 6 });
		[-4, 4].forEach((q) => K.add(BX(0.6, 4.4, 0.6), '#d9d6cc', { p: [q, 2.2, L / 2 + 4.4] }));
		sign('illinois', 9, 1.8, [0, 6.5, L / 2 + 4.08], [0, Math.PI, 0], 6);
		sign('illinois', 9, 1.8, [0, 6.5, L / 2 + 4.72], [0, 0, 0], 6);
		done();
		const o = W / 2 + 0.9 + 15 * 0.68 + 0.5;
		[-1, 1].forEach((s) => {
			for (let i = 0; i < 5; i++) solids.box(x, z, ry, 2.2, L + 1.2, y - 3, y + 1.8 + i * 1.56, s * (W / 2 + 1.6 + i * 2.04), 0);
			solids.box(x, z, ry, 1.8, L + 1.6, y - 3, y + 9.4, s * o, 0);
			[-1, 1].forEach((e) => solids.box(x, z, ry, 7, 6.6, y - 3, y + 11.5, s * (o - 2.4), e * (L / 2 + 3)));
		});
		solids.box(x, z, ry, 2.8, L - 3.6, y + 8, y + 12.8, o - 1, 0);
		solids.box(x, z, ry, W + 6, 6.8, y - 3, y + 5, 0, -(L / 2 + 4.4));
		solids.box(x, z, ry, W + 12, 1.4, y - 3, y + 5.8, 0, -(L / 2 + 7.9));
		solids.box(x, z, ry, 11.2, 0.9, y - 1, y + 8.8, 0, L / 2 + 4.4);
	};

	/** State Farm Center: a white pleated saucer resting on a folded, flaring ring. */
	const stateFarm = (x, z) => {
		const y = at(x, z) - 0.1,
			N = 48, R = 13;
		O(x, y, z);
		K.add(CY(R + 2, R + 2.4, 1, 64), '#d2cabc', { p: [0, 0, 0], m: 5 }).add(CY(8.6, 8.6, 3, 48), '#5f97b4', { p: [0, 1.9, 0], m: 8 });
		const fold = (u) => Math.abs(((u * N) % 1) * 2 - 1);
		K.add(cloth(N * 4, 12, (u, v) => { const a = u * TAU, r = R * (1 - v), k = fold(u) * 0.6 * Math.sin(Math.PI * (0.08 + 0.92 * (1 - v)) * 0.94) * (1 - v) ** 0.4; return [Math.sin(a) * r, 5.8 + 4.8 * Math.sqrt(Math.max(0, 1 - (r / (R + 0.4)) ** 2)) + k, Math.cos(a) * r]; }), '#dedbd3', { m: 1 });
		K.add(cloth(N * 4, 5, (u, v) => { const a = u * TAU, r = mix(8.2, R + 0.1, v), k = (fold(u) - 0.5) * 1.1 * (0.35 + 0.65 * v); return [Math.sin(a) * r, 2.4 + 4 * v ** 1.15 + k * 0.55, Math.cos(a) * r]; }), '#e6e1d5', { m: 1 });
		K.add(new T.TorusGeometry(R + 0.1, 0.42, 10, 96), '#efece4', { p: [0, 6.8, 0], r: [Math.PI / 2, 0, 0] });
		for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; put(0, 0, 0, a, () => { K.add(slab((p) => p.moveTo(8, 0).lineTo(9.4, 0).lineTo(11.6, 4.6).lineTo(10.4, 4.6).lineTo(8, 2.4).lineTo(8, 0), [], 0.8), '#d9d3c5').add(BX(0.1, 1.3, 1.2), '#ffd98c', { p: [8.62, 1.6, 1.1], r: [0, 0.13, 0], m: 6 }); }); }
		K.add(CY(0.9, 1.1, 0.5, 24), '#e6e1d5', { p: [0, 10.75, 0] });
		done();
		solids.round(x, z, R + 2.2, y - 3, y + 0.55);
		solids.round(x, z, 10.4, y - 2, y + 3.8);
		solids.round(x, z, R + 0.5, y + 3.4, y + 8);
		solids.round(x, z, 9.6, y + 7, y + 10);
		solids.round(x, z, 5.4, y + 9, y + 11.4);
	};
	return { union, grainger, carillon, stadium, stateFarm };
}
