// Paints every sign on the island into one picture, src/world/assets/signs.webp. The places
// on it are listed in src/world/engine/signs.js. Run it after changing a sign:
//   node scripts/render-signs.mjs <folder>
// where the folder is one that `npm pack @fontsource/noto-serif-tc @fontsource/noto-sans-tc`
// was unpacked into, with the .woff2 files together in it.
/* global document, Image, FontFace -- used inside the page */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { SIGNS, SIZE } from '../src/world/engine/signs.js';

const data = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const logo = (name) => data(new URL(`../public/logos/${name}.png`, import.meta.url), 'image/png');
const font = (family, set) => data(`${process.argv[2]}/noto-${family}-tc-${set}-900-normal.woff2`, 'font/woff2');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const page = await browser.newPage();
const webp = await page.evaluate(
	async ({ SIGNS, SIZE, fonts, logos }) => {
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
			const lines = look.lines ?? [];
			lines.forEach((s, i) => text(s, x + w / 2, y + (h * (i + 0.5)) / lines.length + (look.size ?? 0) * 0.04, look.size, look.font === 'Serif' ? 'RomanSerif, SignSerif' : 'RomanSans, SignSans', look.ink, w - 24));
			g.restore();
		}
		return c.toDataURL('image/webp', 0.86).split(',')[1];
	},
	{ SIGNS, SIZE, fonts: { SignSerif: font('serif', 'chinese-traditional'), SignSans: font('sans', 'chinese-traditional'), RomanSerif: font('serif', 'latin'), RomanSans: font('sans', 'latin') }, logos: { fju: logo('fju'), tiktok: logo('tiktok') } }
);
writeFileSync(new URL('../src/world/assets/signs.webp', import.meta.url), Buffer.from(webp, 'base64'));
await browser.close();
