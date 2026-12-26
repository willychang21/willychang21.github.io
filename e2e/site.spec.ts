import { expect, test, type Page } from '@playwright/test';

// The site in a browser without 3D: a still picture, and every screen of the game over it.
// These check what needs real layout, real <dialog>, real fonts and media queries.

const sizes = [
	[320, 640],
	[390, 844],
	[768, 1024],
	[1024, 768],
	[1280, 720],
	[1920, 1080]
] as const;
const views = ['', '#experience', '#toolkit', '#contact', '#project-aop', '#project-muosaic', '#role-kocree', '#degree-uiuc'];

/** Fails the test on console errors and failed same-origin requests. */
function watch(page: Page) {
	const problems: string[] = [];
	page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
	page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
	page.on('response', (r) => {
		if (r.url().startsWith('http://localhost') && r.status() >= 400) problems.push(`${r.status()} ${r.url()}`);
	});
	page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
	return problems;
}

type Box = { left: number; right: number; top: number; bottom: number };
const intersects = (a: Box, b: Box, gap = 0) =>
	!(a.right + gap <= b.left || a.left - gap >= b.right || a.bottom <= b.top || a.top >= b.bottom);

for (const [width, height] of sizes)
	test(`nothing is wider than the window, and no error is logged (${width} × ${height})`, async ({ page }) => {
		const problems = watch(page);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await page.setViewportSize({ width, height });
		for (const view of views) {
			await page.goto('about:blank');
			await page.goto(`/${view}`);
			await page.evaluate(() => document.fonts.ready);
			if (view) await expect(page.getByRole('dialog')).toBeVisible();
			const over = await page.evaluate(() =>
				[document.documentElement, ...document.querySelectorAll('dialog')].map((e) => e.scrollWidth - e.clientWidth)
			);
			expect(Math.max(...over), view).toBeLessThanOrEqual(0);
			expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `${view} scrolls`).toBeLessThanOrEqual(0);
		}
		expect(problems).toEqual([]);
	});

test('system diagram labels never collide on phones', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const width of [320, 390]) {
		await page.setViewportSize({ width, height: 844 });
		for (const id of ['aop', 'takedown', 'region-change', 'muosaic', 'here', 'orchestrator', 'ar-navigation', 'messenger']) {
			await page.goto('about:blank');
			await page.goto(`/#project-${id}`);
			await page.evaluate(() => document.fonts.ready);
			await expect(page.getByRole('dialog')).toBeVisible();
			const labels = await page
				.locator('dialog figure:has(svg) li')
				.evaluateAll((els) => els.map((e) => ({ text: e.textContent, box: e.getBoundingClientRect().toJSON() })));
			for (let i = 0; i < labels.length; i++)
				for (let j = i + 1; j < labels.length; j++)
					expect(intersects(labels[i]!.box, labels[j]!.box, 4), `${id} at ${width}px: ${labels[i]!.text} × ${labels[j]!.text}`).toBe(false);
		}
	}
});

test('the names in a constellation never collide', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const [width, height] of [
		[390, 844],
		[1280, 720]
	] as const) {
		await page.setViewportSize({ width, height });
		await page.goto('about:blank');
		await page.goto('/#toolkit');
		for (const group of ['Languages', 'AI', 'Backend', 'DevOps', 'Frontend']) {
			await page.getByRole('button', { name: group, exact: true }).click();
			const names = await page
				.locator('dialog button[style*="left"] > span')
				.evaluateAll((els) => els.map((e) => ({ text: e.textContent, box: e.getBoundingClientRect().toJSON() })));
			expect(names.length).toBeGreaterThan(3);
			for (const [i, a] of names.entries()) {
				expect(a.box.left, `${a.text} at ${width}px`).toBeGreaterThanOrEqual(0);
				expect(a.box.right, `${a.text} at ${width}px`).toBeLessThanOrEqual(width);
				for (const b of names.slice(i + 1)) expect.soft(intersects(a.box, b.box, 2), `${width}px: ${a.text} × ${b.text}`).toBe(false);
			}
		}
	}
});

test('the menu and its screens work from the keyboard, and Escape goes back', async ({ page }) => {
	await page.goto('/', { waitUntil: 'networkidle' });
	await page.keyboard.press('Escape');
	const menu = page.getByRole('dialog', { name: 'Menu' });
	await expect(menu).toBeVisible();
	await menu.getByRole('button', { name: /^Quests/ }).press('Enter');
	const quests = page.getByRole('dialog', { name: 'Quests' });
	await quests.getByRole('button', { name: /AOP/ }).press('Enter');
	await expect(page.getByRole('dialog', { name: /AOP/ })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(quests).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await page.keyboard.press('KeyL');
	await expect(page.getByRole('dialog', { name: 'Achievements' })).toBeVisible();
});

test('the résumé downloads as a PDF under a readable name', async ({ page }) => {
	await page.goto('/#contact');
	const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: /résumé/ }).click()]);
	expect(download.suggestedFilename()).toBe('Willy-Chang-Resume.pdf');
	const file = await page.request.get('/resume.pdf');
	expect(file.headers()['content-type']).toContain('application/pdf');
	expect((await file.body()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('the 404 page renders and links home', async ({ page }) => {
	const problems = watch(page);
	await page.goto('/404.html');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('This place isn’t on the map.');
	await expect(page.getByRole('link', { name: 'Back to the island' })).toHaveAttribute('href', '/');
	expect(problems).toEqual([]);
});
