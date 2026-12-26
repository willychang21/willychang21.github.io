// Textures painted in code at start-up, so none have to be downloaded.
import { hash, mix, noise, rnd, sm } from './terrain.js';

// tiling paint: grass strokes, and chipped rock with its own small normals
export const paintGround = () => {
	const c = document.createElement('canvas');
	c.width = c.height = 512;
	const g = c.getContext('2d');
	g.fillStyle = '#808080';
	g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 5200; i++) {
		const x = rnd(i) * 512,
			y = rnd(i + 7000) * 512,
			L = 9 + rnd(i + 90) * 20,
			a = -1.57 + (rnd(i + 33) - 0.5) * 1.5,
			v = (128 + (noise(x / 64 + 3, y / 64) - 0.5) * 60 + (rnd(i + 5) - 0.5) * 74) | 0;
		g.strokeStyle = `rgba(${v},${v},${v},.6)`;
		g.lineWidth = 1.2 + rnd(i + 11) * 2.6;
		g.lineCap = 'round';
		[
			[0, 0],
			[512, 0],
			[-512, 0],
			[0, 512],
			[0, -512]
		].forEach(([u, w]) => {
			if (x + u < -30 || x + u > 542 || y + w < -30 || y + w > 542) return;
			g.beginPath();
			g.moveTo(x + u, y + w);
			g.quadraticCurveTo(
				x + u + Math.cos(a) * L * 0.5 + 3,
				y + w + Math.sin(a) * L * 0.5,
				x + u + Math.cos(a) * L,
				y + w + Math.sin(a) * L
			);
			g.stroke();
		});
	}
	return c;
};
export const paintRock = () => {
	const S = 384,
		H = new Float32Array(S * S),
		K = [
			[5, 1],
			[11, 0.42]
		],
		out = new Uint8Array(S * S * 4),
		per = (x, y, f) => {
			const a = (x / S) * f,
				b = (y / S) * f,
				w = (i, j) => hash((((i % f) + f) % f) + f * 3, (((j % f) + f) % f) + f),
				i = Math.floor(a),
				j = Math.floor(b),
				u = sm(0, 1, a - i),
				v = sm(0, 1, b - j);
			return mix(mix(w(i, j), w(i + 1, j), u), mix(w(i, j + 1), w(i + 1, j + 1), u), v);
		};
	for (let y = 0; y < S; y++)
		for (let x = 0; x < S; x++) {
			let h = 0;
			const dx = (per(x, y, 8) - 0.5) * 26,
				dy = (per(x, y + 77, 8) - 0.5) * 26;
			K.forEach(([f, amp]) => {
				const a = ((x + dx) / S) * f,
					b = ((y + dy) / S) * f * 0.62 * 1.613,
					i = Math.floor(a),
					j = Math.floor(b);
				let d1 = 9,
					id = 0,
					ox = 0,
					oy = 0;
				for (let q = -1; q < 2; q++)
					for (let r = -1; r < 2; r++) {
						const ii = (((i + q) % f) + f) % f,
							jj = (((j + r) % f) + f) % f,
							px = i + q + hash(ii + f, jj) - a,
							py = j + r + hash(ii, jj + f * 2) - b,
							d = px * px + py * py;
						if (d < d1) {
							d1 = d;
							id = hash(ii * 3 + 1, jj * 5 + f);
							ox = px;
							oy = py;
						}
					}
				h += amp * (id * 0.75 + (ox * (id - 0.5) + oy * (hash(id * 99, 3) - 0.3)) * 1.1 - Math.sqrt(d1) * 0.22);
			});
			H[y * S + x] = h + per(x, y, 32) * 0.07;
		}
	for (let y = 0; y < S; y++)
		for (let x = 0; x < S; x++) {
			const q = (a, b) => H[((y + b + S) % S) * S + ((x + a + S) % S)],
				nx = (q(-1, 0) - q(1, 0)) * 2.1,
				ny = (q(0, -1) - q(0, 1)) * 2.1,
				k = (y * S + x) * 4,
				lap = q(-2, 0) + q(2, 0) + q(0, -2) + q(0, 2) - 4 * q(0, 0);
			out[k] = 128 + Math.max(-1, Math.min(1, nx)) * 127;
			out[k + 1] = 128 + Math.max(-1, Math.min(1, ny)) * 127;
			out[k + 2] = Math.max(0, Math.min(255, 128 + (q(0, 0) - 0.75) * 70 - lap * 150));
			out[k + 3] = 255;
		}
	return [out, S];
};
export const paintLeaves = () => {
	const c = document.createElement('canvas');
	c.width = c.height = 256;
	const g = c.getContext('2d');
	for (let i = 0; i < 150; i++) {
		const a = rnd(i) * 6.28,
			r = Math.sqrt(rnd(i + 50)) * 104,
			s = 0.62 + rnd(i + 70) * 0.5;
		g.save();
		g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
		g.rotate(a + (rnd(i + 9) - 0.5) * 1.9);
		g.scale(s, s);
		const v = (168 + i * 0.42 + rnd(i + 80) * 24) | 0;
		g.fillStyle = `rgb(${v},${v},${v})`;
		g.beginPath();
		g.moveTo(-18, 0);
		g.quadraticCurveTo(-3, -13, 20, 0);
		g.quadraticCurveTo(-3, 13, -18, 0);
		g.fill();
		g.strokeStyle = `rgba(255,255,255,.35)`;
		g.lineWidth = 1.4;
		g.beginPath();
		g.moveTo(-15, 0);
		g.lineTo(16, 0);
		g.stroke();
		g.restore();
	}
	return c;
};
export const paintCloud = (seed) => {
	const c = document.createElement('canvas');
	c.width = 1024;
	c.height = 512;
	const g = c.getContext('2d'),
		R = (i) => rnd(seed * 97 + i * 1.37),
		P = [];
	const heaps = [
		[0.52, 1, 1],
		[0.34, 0.66, 0.9],
		[0.7, 0.74, 0.9],
		[0.2, 0.36, 0.8],
		[0.84, 0.4, 0.7],
		[0.43, 0.84, 0.8],
		[0.6, 0.86, 0.8]
	];
	heaps.forEach(([x, k, w], n) => {
		for (let i = 0; i < 90; i++) {
			const a = R(n * 100 + i) * Math.PI,
				d = Math.sqrt(R(n * 100 + i + 50)),
				px = Math.cos(a) * d * 118 * w,
				py = Math.sin(a) * d * 330 * k,
				e = d * d;
			P.push([x * 1024 + px * (1.35 - (0.5 * py) / 330), 446 - py, 13 + (1 - e) * 34 + R(i + n * 31) * 17]);
		}
	});
	const blob = (x, y, r, k, col) => {
		const q = g.createRadialGradient(x, y, 0, x, y, r);
		q.addColorStop(0, `rgba(${col},1)`);
		q.addColorStop(k, `rgba(${col},1)`);
		q.addColorStop(1, `rgba(${col},0)`);
		g.fillStyle = q;
		g.beginPath();
		g.arc(x, y, r, 0, 7);
		g.fill();
	};
	P.forEach(([x, y, r]) => blob(x, y, r, 0.8, '186,212,240'));
	g.globalCompositeOperation = 'source-atop';
	P.sort((a, b) => a[1] - b[1]);
	P.forEach(([x, y, r], i) => {
		if (i % 3 === 0) {
			g.globalAlpha = 0.55;
			blob(x - r * 0.2, y + r * 0.35, r * 1.05, 0.3, '196,218,243');
		}
		g.globalAlpha = 0.9;
		blob(x + r * 0.2, y - r * 0.26, r * 0.8, 0.45, y < 330 ? '255,254,250' : '240,247,254');
	});
	g.globalAlpha = 1;
	const q = g.createLinearGradient(0, 250, 0, 450);
	q.addColorStop(0, 'rgba(180,212,241,0)');
	q.addColorStop(1, 'rgba(180,212,241,.85)');
	g.fillStyle = q;
	g.fillRect(0, 0, 1024, 512);
	g.globalCompositeOperation = 'destination-out';
	const f = g.createLinearGradient(0, 360, 0, 460);
	f.addColorStop(0, 'rgba(0,0,0,0)');
	f.addColorStop(1, '#000');
	g.fillStyle = f;
	g.fillRect(0, 350, 1024, 162);
	return c;
};
