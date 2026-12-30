// Paints every sign on the island into one picture, src/world/assets/signs.webp. The places
// on it are listed in src/world/engine/signs.js. Run it after changing a sign:
//   node scripts/render-signs.mjs <fonts> <strokes>
// `fonts` holds the Latin .woff2 files of @fontsource/cinzel (800), poppins (800), graduate (400),
// and noto-sans-tc (900), each named after its package. `strokes` is the folder of the
// npm package hanzi-writer-data: how every character is written, stroke by stroke, under the Arphic
// Public License (src/world/assets/letters/ARPHICPL.TXT). No Chinese sign here is set in a font.
/* global document, Image, FontFace, Path2D -- used inside the page */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { SIGNS, SIZE } from '../src/world/engine/signs.js';

// from Simple Icons (CC0)
const EYE = 'M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z';
const data = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const logo = (name) => data(new URL(`../public/logos/${name}.png`, import.meta.url), 'image/png');
const font = (name) => data(`${process.argv[2]}/${name}.woff2`, 'font/woff2');
const words = [...new Set(Object.values(SIGNS).flatMap(([, , , , look]) => [...(look.hand ? [...(look.lines ?? []), ...(look.columns ?? [])] : []), ...(look.words ?? []).filter(([, , , , , o]) => !o?.font).map(([s]) => s)].concat((look.also ?? []).filter((q) => q.hand).map((q) => q.t)).flatMap((s) => [...s])))].filter((c) => c > '\u2fff');
const strokesOf = (c) => JSON.parse(readFileSync(`${process.argv[3]}/${c}.json`, 'utf8'));
// Dishes of Taiwan whose characters the data lacks, put together from others: [character, first stroke, last stroke, and
// the box it is squeezed into: left, right, bottom, top].
const MADE = {
	鐤: [['銅', 0, 8, 0, 900, -124, 900], ['鼎', 0, 13, 400, 1000, -124, 900]],
	趖: [['趙', 0, 7, 0, 1024, -124, 900], ['坐', 0, 7, 440, 1000, 110, 890]],
	焿: [['炮', 0, 4, 0, 1024, -124, 900], ['庚', 0, 8, 390, 1010, -124, 900]]
};
const made = (parts) =>
	parts.reduce(
		(all, [c, a, b, x0, x1, y0, y1]) => {
			const { strokes, medians } = strokesOf(c),
				X = (x) => Math.round(x0 + (x / 1024) * (x1 - x0)),
				Y = (y) => Math.round(y0 + ((y + 124) / 1024) * (y1 - y0));
			let odd = 0;
			all.strokes.push(...strokes.slice(a, b).map((d) => d.replace(/-?\d+(\.\d+)?/g, (n) => (odd++ % 2 ? Y(+n) : X(+n)))));
			all.medians.push(...medians.slice(a, b).map((m) => m.map(([x, y]) => [X(x), Y(y)])));
			return all;
		},
		{ strokes: [], medians: [] }
	);
const STROKES = Object.fromEntries(words.map((c) => [c, MADE[c] ? made(MADE[c]) : strokesOf(c)]));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage();
const webp = await page.evaluate(
	async ({ SIGNS, SIZE, EYE, STROKES, fonts, logos }) => {
		for (const [name, url] of Object.entries(fonts)) document.fonts.add(await new FontFace(name, `url(${url})`).load());
		const image = async (url) => {
			const i = new Image();
			i.src = url;
			await i.decode();
			return i;
		};
		const c = Object.assign(document.createElement('canvas'), { width: SIZE[0], height: SIZE[1] });
		const g = c.getContext('2d');
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		g.imageSmoothingQuality = 'high';
		const text = (s, x, y, size, font, color, wide) => {
			g.font = `${size}px ${font}`;
			g.fillStyle = color;
			g.fillText(s, x, y, wide);
		};
		// ── writing Chinese ────────────────────────────────────────────────
		let seed = 7;
		const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
		/** The line of a stroke, smoothed, as points [x, y, how far along]. y runs down, 0 to 1024. */
		const spine = (m) => {
			const p = m.map(([a, b]) => [a, 900 - b]),
				out = [];
			for (let i = 0; i < p.length - 1; i++) {
				const [a, b, c2, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
				for (let k = 0; k < 14; k++) {
					const t = k / 14;
					out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c2[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c2[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c2[e] + d[e]) * t ** 3)));
				}
			}
			out.push(p[p.length - 1]);
			return out.map((q, i) => [...q, i / (out.length - 1)]);
		};
		/** A brush drawn along points, `wide(t)` across, its hairs parting where the ink runs out. */
		const brush = (pts, wide, dry) => {
			const hairs = 46;
			for (let h = 0; h < hairs; h++) {
				const o = (h / (hairs - 1) - 0.5) * 2,
					ends = 1 - dry * rnd() ** 1.6 * (0.35 + 0.65 * Math.abs(Math.sin(h * 1.7)));
				g.beginPath();
				pts.forEach(([a, b, t], i) => {
					if (t > ends && t < 0.97) return;
					const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]],
						L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
						// the brush is held at a slant, so strokes going down to the right come out thickest
						slant = 0.8 + 0.34 * Math.abs(((q[0] - p[0]) * 0.6 + (q[1] - p[1]) * 0.8) / L),
						r = (wide(t) * slant * o) / 2;
					g.lineTo(a - ((q[1] - p[1]) / L) * r, b + ((q[0] - p[0]) / L) * r);
				});
				g.lineWidth = 9;
				g.stroke();
			}
		};
		/** One character in a square of `size` with its middle at (x, y). */
		const glyph = (c, x, y, size, hand, ink, o = {}) => {
			const { strokes, medians } = STROKES[c];
			g.save();
			g.translate(x, y);
			g.scale(size / 1024, size / 1024);
			if (o.run) g.transform(1, -0.05, -0.05, 1, 0, 0);
			g.translate(-512, -512);
			g.lineJoin = g.lineCap = 'round';
			g.fillStyle = g.strokeStyle = ink;
			// characters of many strokes are written finer
			const n = strokes.length,
				full = Math.max(0.5, Math.min(1.12, 1.24 - n * 0.031));
			if (hand === 'board' || hand === 'brush') {
				const heavy = (hand === 'board' ? 34 * full : 9) + (o.fat ?? 0);
				strokes.forEach((d, i) => {
					g.save();
					g.translate(0, 900);
					g.scale(1, -1);
					// each stroke swells a little and leans its own way, as one written by hand does
					const m = medians[i][Math.floor(medians[i].length / 2)];
					g.translate(m[0], m[1]);
					g.rotate((rnd() - 0.5) * 0.035);
					g.scale(1.03 + rnd() * 0.04, 1.03 + rnd() * 0.04);
					g.translate(-m[0], -m[1]);
					const p = new Path2D(d);
					g.lineWidth = heavy;
					g.fill(p);
					g.stroke(p);
					g.restore();
				});
			} else if (hand === 'round') {
				medians.forEach((m) => {
					g.beginPath();
					spine(m).forEach(([a, b]) => g.lineTo(a, b));
					g.lineWidth = (o.thin ?? 1) * 92 * full + (o.rim ?? 0);
					g.stroke();
				});
			} else {
				const lines = medians.map(spine);
				lines.forEach((p, i) => {
					const L = p.reduce((s, q, k) => (k ? s + Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0), 0),
						dot = L < 190,
						W = 112 * full * (dot ? 1.05 : 0.86 + rnd() * 0.3);
					// it lands heavily, travels light, presses again, and leaves in a point
					brush(p, (t) => W * (dot ? Math.sin(Math.min(1, t * 1.4 + 0.25) * Math.PI * 0.72) + 0.18 : 0.6 + 0.42 * Math.exp(-((t / 0.13) ** 2)) + 0.3 * Math.exp(-(((t - 0.8) / 0.16) ** 2)) - 0.72 * Math.max(0, (t - 0.86) / 0.14) ** 1.5), dot || L < 420 ? 0 : 0.3);
					// the thread the tip leaves on its way to the next stroke
					const next = lines[i + 1];
					if (!next) return;
					const [a, b] = p[p.length - 1],
						[e, f] = next[0],
						far = Math.hypot(e - a, f - b);
					if (far > 60 && far < 300) {
						g.beginPath();
						g.moveTo(a, b);
						g.quadraticCurveTo((a + e) / 2 + (f - b) * 0.16, (b + f) / 2 - (e - a) * 0.16, e, f);
						g.lineWidth = 13;
						g.stroke();
					}
				});
			}
			g.restore();
		};
		/** Letters cut into a board and gilded: dark on the lower edge, light on the upper, gold between. */
		const gilt = (c, x, y, size, look) => {
			const hand = look.run ? 'run' : 'board', from = seed, again = (dx, dy, ink) => { seed = from; glyph(c, x + dx, y + dy, size, hand, ink, { run: look.run }); };
			for (let i = 5; i > 0; i--) again(i, i, '#1c0e08');
			again(-2, -2, '#fff3c4');
			again(0, 0, look.ink);
		};
		const write = (c, x, y, size, look) => {
			if (look.hand === 'gilt') return gilt(c, x, y, size, look);
			if (look.dark) { const from = seed; for (let i = 6; i > 0; i--) { seed = from; glyph(c, x + i, y + i, size, look.hand, look.dark); } seed = from; }
			if (look.halo) {
				g.save();
				g.shadowColor = look.ink;
				g.shadowBlur = 26;
				glyph(c, x, y, size, 'round', look.halo, { thin: 1.25 });
				g.restore();
				glyph(c, x, y, size, 'round', look.ink);
				return glyph(c, x, y, size, 'round', '#fdffe0', { thin: 0.28 });
			}
			glyph(c, x, y, size, look.hand, look.ink, { run: look.hand === 'run' });
		};
		for (const [x, y, w, h, look] of Object.values(SIGNS)) {
			g.save();
			g.beginPath();
			g.rect(x, y, w, h);
			g.clip();
			if (look.back) {
				g.fillStyle = look.back;
				g.beginPath();
				// (one with square corners fills its place, or its edge would shine through)
				if (look.round === 0) g.rect(x, y, w, h);
				else g.roundRect(x + 3, y + 3, w - 6, h - 6, look.round ?? 10);
				g.fill();
			}
			// green mountains, one range before another, under a sky with clouds: `hills` is how far up they reach
			if (look.hills) {
				const sky = g.createLinearGradient(0, y, 0, y + h);
				[look.sky ?? '#3f9fd6', '#e6f4fa'].forEach((q, i) => sky.addColorStop(i * 0.75, q));
				g.fillStyle = sky;
				g.fillRect(x, y, w, h);
				for (let i = 0; i < w / 9; i++) { g.globalAlpha = 0.16; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + rnd() * w, y + h * (0.1 + rnd() * 0.45), h * (0.1 + rnd() * 0.3), h * (0.04 + rnd() * 0.1), 0, 0, 7); g.fill(); }
				g.globalAlpha = 1;
				(look.ranges ?? ['#8fb9a4', '#3f8a5c', '#1f5f45']).forEach((q, i, all) => {
					const up = look.hills * h * (1 - (i / all.length) * 0.45), step = h * (0.7 + i * 0.25);
					g.fillStyle = q;
					g.beginPath();
					g.moveTo(x, y + h);
					for (let a = -step * rnd(); a < w + step; a += step) { const top = up * (0.6 + rnd() * 0.4); g.lineTo(x + a, y + h - up * 0.3); g.quadraticCurveTo(x + a + step * 0.35, y + h - top * 1.15, x + a + step * 0.5, y + h - top); g.quadraticCurveTo(x + a + step * 0.7, y + h - top * 0.95, x + a + step, y + h - up * 0.3); }
					g.lineTo(x + w, y + h);
					g.fill();
				});
			}
			look.fields?.forEach(([a, b, c2, d, ink]) => { g.fillStyle = ink; g.fillRect(x + a, y + b, c2, d); });
			// the grain of a wooden board; stains and creases on an old cloth
			if (look.grain) for (let i = 0; i < 90; i++) { g.fillStyle = look.grain; g.globalAlpha = 0.25 + rnd() * 0.5; g.fillRect(x + 6, y + 6 + rnd() * (h - 12), w - 12, 1 + rnd() * 3); }
			if (look.worn) for (let i = 0; i < 46; i++) { g.globalAlpha = 0.05 + rnd() * 0.07; g.fillStyle = i % 3 ? '#a98447' : '#fff8e0'; g.beginPath(); g.ellipse(x + rnd() * w, y + rnd() * h, 10 + rnd() * 70, 4 + rnd() * 22, rnd() * 3, 0, 7); g.fill(); }
			g.globalAlpha = 1;
			if (look.ring) {
				g.strokeStyle = look.ring;
				g.lineWidth = 9;
				g.beginPath();
				g.arc(x + w / 2, y + h / 2, w * 0.4, 0, 7);
				g.stroke();
			}
			if (look.edge) {
				g.strokeStyle = look.edge;
				g.lineWidth = 6;
				g.beginPath();
				g.roundRect(x + 12, y + 12, w - 24, h - 24, 8);
				g.stroke();
			}
			if (look.frame) {
				g.strokeStyle = look.frame;
				g.lineWidth = 2;
				g.strokeRect(x + 8, y + 8, w - 16, h - 16);
			}
			if (look.logo) {
				const m = look.inset ?? 0;
				g.beginPath();
				g.roundRect(x + 4, y + 4, w - 8, h - 8, look.round ?? 0);
				g.clip();
				g.drawImage(await image(logos[look.logo]), x + m, y + m, w - 2 * m, h - 2 * m);
			}
			// NVIDIA's eye, beside the name
			if (look.eye) {
				g.save();
				g.translate(x + 6, y + h / 2 - 12 * 7);
				g.scale(7, 7);
				g.fillStyle = look.eye;
				g.fill(new Path2D(EYE));
				g.restore();
			}
			// words set one by one: [text, x, y, size, colour, { rim, fat, hand, font, turn, down, step }], x and y the middle.
			// `turn` lays them on their side, `down` writes from the top, `rim` is the colour round each character.
			look.words?.forEach(([s, a, b, size, ink, o = {}]) => {
				g.save();
				g.translate(x + a, y + b);
				g.rotate(o.turn ?? 0);
				if (o.font) text(s, 0, size * 0.04, size, o.font, ink, o.wide);
				else
					[...s].forEach((c, i, all) => {
						const at = (i - (all.length - 1) / 2) * size * (o.step ?? 1.06), p = o.down ? [0, at] : [at, 0], hand = o.hand ?? 'board', from = seed;
						if (o.rim) glyph(c, ...p, size, 'board', o.rim, { fat: o.fat ?? 90 });
						seed = from;
						glyph(c, ...p, size, hand, ink, { run: hand === 'run', thin: o.thin });
					});
				g.restore();
			});
			const lines = look.lines ?? [];
			if (look.hand)
				lines.forEach((s, i) => {
					const q = [...s], cy = y + (h * (i + 0.5)) / lines.length;
					if (lines.length > 1) return write(s, x + w / 2, y + (h - 24) * ((i + 0.5) / lines.length) + 12, Math.min(look.size, w * 0.9), look);
					const step = Math.min(look.size * 1.08, (w - 40) / q.length);
					q.forEach((c, k) => write(c, x + w / 2 + (k - (q.length - 1) / 2) * step, cy, look.size, look));
				});
			else
				lines.forEach((s, i) => {
					const X = x + w / 2 + (look.eye ? 88 : 0), Y = y + (h * (i + 0.5)) / lines.length + look.size * 0.04, wide = w - (look.eye ? 200 : 24);
					text(s, X, Y, look.size, look.font, look.ink, wide);
				});
			// a list of dishes, in columns from right to left; `slips` hangs each on a strip of its own
			look.columns?.forEach((s, i, all) => {
				const q = [...s], cw = (w - 24) / all.length, cx = x + w - 12 - cw * (i + 0.5), size = Math.min(look.size, cw * 0.86, (h - 28) / q.length);
				if (look.slips) { g.strokeStyle = 'rgb(0 0 0 / 0.35)'; g.lineWidth = 3; g.strokeRect(cx - cw / 2 + 3, y + 7, cw - 6, h - 14); }
				q.forEach((c, k) => write(c, cx, y + 14 + (h - 28) * ((k + 0.5) / q.length), size, look));
			});
			// `d` is a line or a shape at [x, y, scale]; `t` words with their middle at (x, y), `down` for a column of them
			look.also?.forEach((q) => {
				g.save();
				if (q.d) {
					g.translate(x + q.at[0], y + q.at[1]);
					g.scale(q.at[2], q.at[2]);
					g.lineJoin = g.lineCap = 'round';
					const p = new Path2D(q.d);
					if (q.fill) g.fillStyle = q.fill, g.fill(p);
					g.strokeStyle = q.ink;
					g.lineWidth = q.line;
					g.stroke(p);
				} else {
					g.translate(x + q.x, y + q.y);
					g.rotate(q.turn ?? 0);
					const cs = q.hand ? [...q.t] : [q.t], step = q.step ?? q.size * 1.08, each = (f) => cs.forEach((c, i) => { const o = (i - (cs.length - 1) / 2) * step; f(c, q.down ? 0 : o, q.down ? o : 0); });
					if (!q.hand) text(q.t, 0, q.size * 0.04, q.size, q.font, q.ink);
					// letters with a rim: all the rims first, so that none covers its neighbour
					if (q.rim) each((c, a, b) => glyph(c, a, b, q.size, q.hand, q.rim, { rim: 110 }));
					if (q.hand) each((c, a, b) => (c > '\u2fff' ? glyph(c, a, b, q.size, q.hand, q.ink, { run: q.hand === 'run' }) : text(c, a, b, q.size * 1.1, 'Sans', q.ink)));
				}
				g.restore();
			});
			g.restore();
		}
		return c.toDataURL('image/webp', 0.86).split(',')[1];
	},
	{ SIGNS, SIZE, EYE, STROKES, fonts: { Cinzel: font('cinzel'), Poppins: font('poppins'), Graduate: font('graduate'), Sans: font('noto-sans-tc') }, logos: { tiktok: logo('tiktok') } }
);
writeFileSync(new URL('../src/world/assets/signs.webp', import.meta.url), Buffer.from(webp, 'base64'));
await browser.close();
