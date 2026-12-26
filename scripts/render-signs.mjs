// Paints every sign on the island into one picture, src/world/assets/signs.webp. The places
// on it are listed in src/world/engine/signs.js. Run it after changing a sign:
//   node scripts/render-signs.mjs <folder>
// where the folder is one that `npm pack @fontsource/noto-serif-tc @fontsource/noto-sans-tc`
// was unpacked into, with the .woff2 files together in it.
/* global document, Image, FontFace, Path2D -- used inside the page */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { SIGNS, SIZE } from '../src/world/engine/signs.js';

// from Simple Icons (CC0)
const EYE = 'M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z';
const data = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const logo = (name) => data(new URL(`../public/logos/${name}.png`, import.meta.url), 'image/png');
const font = (family, set) => data(`${process.argv[2]}/noto-${family}-tc-${set}-900-normal.woff2`, 'font/woff2');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage();
const webp = await page.evaluate(
	async ({ SIGNS, SIZE, EYE, fonts, logos }) => {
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
		for (const [x, y, w, h, look] of Object.values(SIGNS)) {
			g.save();
			g.beginPath();
			g.rect(x, y, w, h);
			g.clip();
			if (look.back) {
				g.fillStyle = look.back;
				g.beginPath();
				g.roundRect(x + 3, y + 3, w - 6, h - 6, look.round ?? 10);
				g.fill();
			}
			if (look.edge) {
				g.strokeStyle = look.edge;
				g.lineWidth = 6;
				g.beginPath();
				g.roundRect(x + 12, y + 12, w - 24, h - 24, 8);
				g.stroke();
			}
			if (look.logo) {
				const m = look.inset ?? 0;
				g.beginPath();
				g.roundRect(x + 4, y + 4, w - 8, h - 8, look.round ?? 0);
				g.clip();
				g.drawImage(await image(logos[look.logo]), x + m, y + m, w - 2 * m, h - 2 * m);
			}
			if (look.clock) {
				g.strokeStyle = '#2c3038';
				for (let i = 0; i < 12; i++) {
					const a = (i * Math.PI) / 6;
					g.lineWidth = i % 3 ? 6 : 13;
					g.beginPath();
					g.moveTo(x + w / 2 + Math.sin(a) * w * 0.4, y + h / 2 - Math.cos(a) * h * 0.4);
					g.lineTo(x + w / 2 + Math.sin(a) * w * 0.32, y + h / 2 - Math.cos(a) * h * 0.32);
					g.stroke();
				}
				g.lineCap = 'round';
				for (const [a, l, q] of [
					[5.3, 0.2, 14],
					[1.05, 0.3, 9]
				]) {
					g.lineWidth = q;
					g.beginPath();
					g.moveTo(x + w / 2, y + h / 2);
					g.lineTo(x + w / 2 + Math.sin(a) * w * l, y + h / 2 - Math.cos(a) * h * l);
					g.stroke();
				}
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
			const lines = look.lines ?? [];
			lines.forEach((s, i) => text(s, x + w / 2 + (look.eye ? 88 : 0), y + (h * (i + 0.5)) / lines.length + (look.size ?? 0) * 0.04, look.size, look.font === 'Serif' ? 'RomanSerif, SignSerif' : 'RomanSans, SignSans', look.ink, w - (look.eye ? 200 : 24)));
			g.restore();
		}
		return c.toDataURL('image/webp', 0.86).split(',')[1];
	},
	{ SIGNS, SIZE, EYE, fonts: { SignSerif: font('serif', 'chinese-traditional'), SignSans: font('sans', 'chinese-traditional'), RomanSerif: font('serif', 'latin'), RomanSans: font('sans', 'latin') }, logos: { fju: logo('fju'), tiktok: logo('tiktok') } }
);
writeFileSync(new URL('../src/world/assets/signs.webp', import.meta.url), Buffer.from(webp, 'base64'));
await browser.close();
