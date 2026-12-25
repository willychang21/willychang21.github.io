// Renders the pictures shown while the island loads (src/world/assets/poster-*.webp) from the
// island itself. Run it after changing the island's opening view: `bun run build`, then
// `bun run preview` in one terminal and `node scripts/render-posters.mjs` in another.
/* global document, Image -- used inside the page */
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const browser = await chromium.launch({
	executablePath: process.env.CHROMIUM_PATH,
	args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
});

async function render(name, width, height) {
	const page = await browser.newPage({ viewport: { width, height } });
	await page.goto(process.argv[2] ?? 'http://localhost:4173/');
	const enter = page.getByRole('button', { name: 'Walk around the island' });
	if (await enter.isVisible()) await enter.click();
	await page.waitForSelector('#island[data-phase="ready"]', { timeout: 90_000 });
	// Only the island: no words, signs or controls, and no fade.
	await page.addStyleTag({
		content: '#island > :not(div:has(> canvas[tabindex])), #island::after { display: none !important } #island canvas { transition: none !important }'
	});
	const png = await page.screenshot({ timeout: 60_000 });
	const webp = await page.evaluate(async (data) => {
		const image = new Image();
		image.src = `data:image/png;base64,${data}`;
		await image.decode();
		const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
		canvas.getContext('2d').drawImage(image, 0, 0);
		return canvas.toDataURL('image/webp', 0.66).split(',')[1];
	}, png.toString('base64'));
	writeFileSync(new URL(`../src/world/assets/poster-${name}.webp`, import.meta.url), Buffer.from(webp, 'base64'));
	await page.close();
}

// One at a time: a software-drawn page can fail to capture beside another.
await render('wide', 1600, 900);
await render('tall', 720, 1440);
await browser.close();
