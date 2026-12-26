// The map: the island from above as a mapmaker would paint it. The land lies in flat steps
// of green, cliffs are inked, water has a bright rim, and buildings are their real outlines.
import { pathX } from './nature.js';
import { CX, CZ, HALF, HOMES, fbm, looks, noise, rnd, sm } from './terrain.js';

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)),
	blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** The land's steps, low to high. */
const GREEN = ['#7a8a35', '#879840', '#95a647', '#a4b34f', '#b3c05b', '#c0ca6a'].map(rgb),
	GOLD = ['#a9913c', '#b69e45', '#c3ab50', '#cdb65b', '#d6c069', '#decb78'].map(rgb),
	FIR = ['#5b7a3f', '#688847', '#76964f', '#85a358', '#93af62', '#a2bb6e'].map(rgb);
const FIELD = ['#9c9a45', '#aca74d', '#b8b257', '#c4bc62', '#cfc66e', '#d9d07b'].map(rgb),
	RED = ['#a8683f', '#b57548', '#c08252', '#cb905f', '#d59e6d', '#deac7c'].map(rgb),
	SNOW = rgb('#f1f2ea');
const ROCK = [rgb('#7d8078'), rgb('#a3a498')],
	INK = rgb('#333a1e'),
	SAND = rgb('#d9c68d'),
	RIM = rgb('#7fd6d3'),
	SHALLOW = rgb('#3c93a0'),
	DEEP = rgb('#1c566b');
export const SEA = '#1c566b';

export async function drawChart({ at, solids, trees, roads, size, pause }) {
	const cv = document.createElement('canvas');
	cv.width = cv.height = size;
	const g = cv.getContext('2d'),
		im = g.createImageData(size, size),
		k = (2 * HALF) / size,
		// heights one pixel wider all round, for the slopes
		W = size + 2,
		H = new Float32Array(W * W);
	for (let j = 0; j < W; j++) {
		if (j % 24 === 0) await pause();
		for (let i = 0; i < W; i++) H[j * W + i] = at(CX - HALF + (i - 0.5) * k, CZ - HALF + (j - 0.5) * k);
	}
	for (let j = 0; j < size; j++) {
		if (j % 16 === 0) await pause();
		for (let i = 0; i < size; i++) {
			const q = (j + 1) * W + i + 1,
				h = H[q],
				x = CX - HALF + (i + 0.5) * k,
				z = CZ - HALF + (j + 0.5) * k,
				dx = (H[q + 1] - H[q - 1]) / (2 * k),
				dz = (H[q + W] - H[q - W]) / (2 * k),
				slope = Math.hypot(dx, dz),
				grain = noise(x * 0.9, z * 0.9);
			let c;
			if (h < 0) {
				c = blend(SHALLOW, DEEP, sm(0.6, 7.5, -h + (noise(x * 0.03, z * 0.03) - 0.5) * 2));
				c = blend(c, RIM, 0.85 * sm(1.3, 0.2, -h));
			} else {
				const step = (y) => Math.max(0, Math.min(5, Math.floor((y + (fbm(x * 0.05, z * 0.05) - 0.5) * 5) / 5.2))),
					n = step(h);
				const look = looks(x, z);
				c = blend(GREEN[n], GOLD[n], 0.9 * look.gold);
				c = blend(c, FIELD[n], 0.7 * look.corn);
				c = blend(c, FIR[n], 0.9 * look.fir);
				c = blend(c, RED[n], 0.9 * look.red);
				// darker woods in patches, and light from the north-west
				c = blend(c, INK, 0.2 * sm(0.52, 0.62, noise(x * 0.03 + 70, z * 0.03)));
				const lit = 1 + Math.max(-0.2, Math.min(0.16, (dx + dz) * 0.22));
				if (slope > 0.85) {
					// strokes down the face of the cliff
					const run = noise((x * dz - z * dx) / (slope || 1) * 0.55, (x + z) * 0.06);
					c = blend(ROCK[0], ROCK[1], sm(0.3, 0.7, run));
					c = blend(c, INK, 0.55 * sm(0.62, 0.72, run));
				}
				c = c.map((v) => v * lit * (0.97 + grain * 0.06));
				c = blend(c, SNOW, 0.92 * sm(36, 46, h + grain * 5));
				if (h < 2.1 && slope < 0.85) c = blend(c, SAND, sm(2.1, 1.5, h));
				// an inked line round every cliff and along the edge of each step, broken like a pen's
				const edge = [q - 1, q + 1, q - W, q + W].some((o) => {
					const s = Math.hypot((H[o + 1] ?? h) - (H[o - 1] ?? h), (H[o + W] ?? h) - (H[o - W] ?? h)) / (2 * k);
					return s > 0.85 !== slope > 0.85;
				});
				if (edge) c = blend(c, INK, 0.85);
				else if (slope > 0.2 && [q + 1, q + W].some((o) => step(H[o]) !== n)) c = blend(c, INK, 0.5 * sm(0.36, 0.5, noise(x * 0.12 + 3, z * 0.12)));
				if (h < 0.35) c = blend(c, INK, 0.4);
			}
			const e = (j * size + i) * 4;
			im.data[e] = c[0];
			im.data[e + 1] = c[1];
			im.data[e + 2] = c[2];
			im.data[e + 3] = 255;
		}
	}
	g.putImageData(im, 0, 0);
	const X = (x) => (x - CX + HALF) / k,
		Y = (z) => (z - CZ + HALF) / k;
	g.lineJoin = g.lineCap = 'round';

	// roads
	const hill = [];
	for (let z = -4; z >= -78; z -= 2) hill.push([pathX(z), z]);
	[
		['rgb(60 58 28 / 0.55)', 4.4],
		['#e2d5a6', 2.9]
	].forEach(([c, w]) => {
		g.strokeStyle = c;
		g.lineWidth = w / k;
		[hill, ...roads.list].forEach((way) => {
			g.beginPath();
			way.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(z)));
			g.stroke();
		});
	});
	// trees, as little inked crowns
	trees.forEach((t, i) => {
		const r = (1.5 + rnd(i) * 0.8) / k,
			x = X(t.x),
			y = Y(t.z);
		g.fillStyle = t.pine ? '#3f6338' : t.gold ? '#a07a2c' : '#5f7d30';
		g.strokeStyle = 'rgb(42 48 22 / 0.7)';
		g.lineWidth = 0.35 / k;
		g.beginPath();
		if (t.pine) {
			g.moveTo(x, y - r * 1.5);
			g.lineTo(x + r, y + r * 0.7);
			g.lineTo(x - r, y + r * 0.7);
			g.closePath();
		} else g.arc(x, y, r, 0, 7);
		g.fill();
		g.stroke();
	});
	await pause();
	// the ground each landmark stands on, then every building's outline with its shadow
	const roofs = solids.all.filter((s) => !s.soft && !(s.r < 1.7) && s.R > 1.7 && s.hi - at(s.x, s.z) > 1.8);
	const outline = (s, dx = 0, dy = 0) => {
		g.beginPath();
		if (s.r !== undefined) g.arc(X(s.x) + dx, Y(s.z) + dy, s.r / k, 0, 7);
		else s.P.forEach(([x, z], i) => g[i ? 'lineTo' : 'moveTo'](X(x) + dx, Y(z) + dy));
		g.closePath();
	};
	// boulders are round and low; buildings that are round stand on a landmark's ground
	const built = roofs.filter((s) => s.P || s.hi - at(s.x, s.z) > 5),
		isHome = (s) => HOMES.some((h) => Math.hypot(h[0] - s.x, h[1] - s.z) < 4);
	g.fillStyle = 'rgb(226 214 176 / 0.6)';
	built.forEach((s) => {
		if (isHome(s) || at(s.x, s.z) < 0) return;
		g.beginPath();
		g.arc(X(s.x), Y(s.z), (s.R + 2.2) / k, 0, 7);
		g.fill();
	});
	g.fillStyle = 'rgb(40 42 24 / 0.45)';
	built.forEach((s) => {
		outline(s, 0.9 / k, 1.1 / k);
		g.fill();
	});
	built
		.sort((a, b) => a.hi - b.hi)
		.forEach((s) => {
			const home = isHome(s);
			g.fillStyle = home ? '#b8583c' : `rgb(${blend([214, 208, 190], [250, 247, 236], sm(4, 30, s.hi - at(s.x, s.z))).map(Math.round)})`;
			g.strokeStyle = home ? '#6b2f1f' : '#77705a';
			g.lineWidth = 0.5 / k;
			outline(s);
			g.fill();
			g.stroke();
		});
	// the open sea takes over before the edge of the paper
	const fade = 34 / k;
	[
		[0, 0, fade, 0, 0, 0, fade, size],
		[size, 0, size - fade, 0, size - fade, 0, fade, size],
		[0, 0, 0, fade, 0, 0, size, fade],
		[0, size, 0, size - fade, 0, size - fade, size, fade]
	].forEach(([a, b, c, d, x, y, w, h]) => {
		const s = g.createLinearGradient(a, b, c, d);
		s.addColorStop(0, SEA);
		s.addColorStop(1, SEA + '00');
		g.fillStyle = s;
		g.fillRect(x, y, w, h);
	});
	return cv;
}
