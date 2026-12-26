// Renders public/og.png (1200 × 630), the social card, from the island itself, and
// public/apple-touch-icon.png from public/favicon.svg. Run `bun run build && bun run preview`,
// then `node scripts/render-og.mjs [url]` in another terminal.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const browser = await chromium.launch({
	executablePath: process.env.CHROMIUM_PATH,
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});
const file = (name) => new URL(`../public/${name}`, import.meta.url).pathname;

const icon = await browser.newPage({ viewport: { width: 180, height: 180 } });
// The phone rounds the corners itself.
await icon.setContent(`<style>body { margin: 0 } svg { display: block }</style>${readFileSync(file('favicon.svg'), 'utf8').replace(/ rx="8"/, '')}`);
await icon.screenshot({ path: file('apple-touch-icon.png') });

const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(process.argv[2] ?? 'http://localhost:4173/');
const enter = page.getByRole('button', { name: 'Walk around the island' });
if (await enter.isVisible()) await enter.click();
await page.waitForSelector('#island[data-phase="ready"]', { timeout: 90_000 });
// Only the island, with who it is about.
await page.addStyleTag({
	content: `#island > :not(div:has(> canvas[tabindex])), #island::after { display: none !important }
	#island canvas { transition: none !important }
	body::after {
		content: 'Willy Chang\\A Software engineer at TikTok'; white-space: pre; position: fixed; right: 48px; bottom: 44px; text-align: right;
		font: 700 34px/1.25 'Alegreya Sans'; color: #fff; text-shadow: 0 2px 14px rgb(12 26 60 / 0.9), 0 0 4px rgb(12 26 60 / 0.8);
	}`
});
await page.screenshot({ path: file('og.png'), timeout: 60_000 });
await browser.close();
