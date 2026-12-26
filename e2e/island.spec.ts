import { expect, test, type Page } from '@playwright/test';

// The island in a browser that can draw it. A test machine has no graphics card, so once the
// first frame is up, drawing is switched off: the world keeps running, without the wait.

async function open(page: Page) {
	const problems: string[] = [];
	page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
	page.on('pageerror', (e) => problems.push(e.message));
	await page.addInitScript(() => {
		const gl = WebGL2RenderingContext.prototype as unknown as Record<string, (...args: unknown[]) => void>;
		for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'blitFramebuffer', 'clear']) {
			const draw = gl[name]!;
			gl[name] = function (...args) {
				if (document.querySelector('#island')?.getAttribute('data-phase') !== 'ready') draw.apply(this, args);
			};
		}
	});
	await page.goto('/');
	return problems;
}

/** Starts it by hand where the browser reports slow graphics, and waits for the first frame. */
async function start(page: Page) {
	const island = page.locator('#island');
	const enter = page.getByRole('button', { name: 'Walk around the island' });
	if (await enter.isVisible()) await enter.click();
	await expect(island).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
	return island;
}

const metres = (page: Page, stop: number) =>
	page.locator('#island [aria-hidden] > button > i').nth(stop).evaluate((e) => parseInt(e.textContent!, 10));

test('flying to a city shows what happened there, with links into the résumé', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	const problems = await open(page);
	const island = await start(page);
	await island.getByRole('list', { name: 'Fly to a city' }).getByRole('button', { name: 'Taipei' }).click();
	const card = island.getByRole('article', { name: 'Taipei' });
	await expect(card).toBeVisible({ timeout: 40_000 });
	await expect(island.getByRole('status')).toHaveText('Willy is in Taipei.');
	await expect(card.getByRole('link')).toHaveText([/Bachelor of Science/, /Augmented-reality navigation/, /Realtime chat/]);

	await card.getByRole('button', { name: 'Close' }).click();
	await expect(card).toBeHidden();
	await island.getByRole('list').getByRole('button', { name: 'Taipei' }).click();
	await card.getByRole('link', { name: /Augmented-reality navigation/ }).click();
	await expect(page).toHaveURL(/#project-ar-navigation$/);
	await expect(page.locator('#project-ar-navigation')).toBeInViewport();
	expect(problems).toEqual([]);
});

test('the map opens, holds the island still, and teleports; the skills recharge after use', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	const problems = await open(page);
	const island = await start(page);
	await page.keyboard.press('KeyM');
	const map = page.getByRole('dialog', { name: 'Map of the island' });
	await expect(map).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(map).toBeHidden();

	const far = await metres(page, 3);
	await island.getByRole('button', { name: 'Open the map' }).click();
	await map.getByRole('button', { name: 'NVIDIA' }).click();
	await map.getByRole('button', { name: 'Teleport' }).click();
	await expect(map).toBeHidden();
	await expect.poll(() => metres(page, 3), { timeout: 20_000 }).toBeLessThan(60);
	expect(far).toBeGreaterThan(200);

	await page.keyboard.press('KeyT');
	await expect(island.getByText('Container shield', { exact: true }).and(page.locator('[role=status] b'))).toBeVisible();
	const shield = island.getByRole('button', { name: 'Container shield: DevOps' });
	await expect(shield.locator('i')).toHaveText(/^\d+\.\d$/);
	expect(problems).toEqual([]);
});

test('the menu leads to the résumé as a game: quests, talents, achievements and a guide to talk to', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	const problems = await open(page);
	const island = await start(page);
	const dialog = (name: string | RegExp) => page.getByRole('dialog', { name });

	await page.keyboard.press('Escape');
	await dialog('Menu').getByRole('button', { name: /^Quests/ }).click();
	const quests = dialog('Quests');
	await expect(quests.getByRole('button', { name: /Privacy takedown automation/ })).toContainText('80%');
	await quests.getByRole('button', { name: /^Kocree/ }).click();
	await expect(quests.getByRole('heading', { name: 'Kocree' })).toBeVisible();

	// A project opened from a quest goes back to the quest, and counts as found.
	await quests.getByRole('button', { name: /Muosaic/ }).click();
	await page.keyboard.press('Escape');
	await expect(quests).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(quests).toBeHidden();
	await page.keyboard.press('Escape');
	await expect(dialog('Menu').getByRole('button', { name: /^Map/ })).toContainText('1 of 8 projects');
	await page.keyboard.press('Escape');

	await island.getByRole('button', { name: 'Talents' }).click();
	const talents = dialog(/Talents$/);
	await talents.getByRole('button', { name: 'Backend' }).click();
	await talents.getByRole('button', { name: 'MongoDB', exact: true }).click();
	await expect(talents.getByRole('button', { name: /Privacy takedown/ })).toBeVisible();
	await talents.getByRole('button', { name: 'Attributes' }).click();
	await expect(dialog(/Attributes$/).getByText('Takedowns automated')).toBeVisible();
	await page.keyboard.press('Escape');

	await island.getByRole('button', { name: 'Contact' }).click();
	const talk = dialog('Talk to Bit');
	await expect(talk.getByRole('link', { name: /write to Willy/ })).toHaveAttribute('href', /^mailto:/);
	await talk.getByRole('button', { name: 'Goodbye.' }).click();
	await expect(talk).toBeHidden();

	await island.getByRole('button', { name: 'Achievements' }).click();
	await dialog('Achievements').getByRole('link', { name: /80%/ }).click();
	await expect(page.locator('#project-takedown')).toBeInViewport();
	expect(problems).toEqual([]);
});

test('beside a star, F opens the project that is told there', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const problems = await open(page);
	const island = await start(page);
	await island.getByRole('button', { name: 'Open the map' }).click();
	const map = page.getByRole('dialog', { name: 'Map of the island' });
	await map.getByRole('button', { name: 'TikTok' }).click();
	await map.getByRole('button', { name: 'Teleport' }).click();
	await expect(island.getByRole('button', { name: 'Account region change' })).toBeVisible({ timeout: 20_000 });
	await page.keyboard.press('KeyF');
	const project = page.getByRole('dialog', { name: 'Account region change' });
	await expect(project).toContainText('82%');
	await project.getByRole('link', { name: 'See how it works' }).click();
	await expect(page.locator('#project-region-change')).toBeInViewport();
	expect(problems).toEqual([]);
});

test('W runs without a click first, Pause holds the island still, and the résumé is one click away', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const problems = await open(page);
	const island = await start(page);
	const before = await metres(page, 0);
	await page.keyboard.down('KeyW');
	await expect.poll(() => metres(page, 0), { timeout: 20_000 }).toBeLessThan(before - 5);
	await page.keyboard.up('KeyW');

	// The numbers fly to a city, and the quest line follows the flight.
	await page.keyboard.press('Digit2');
	await expect(island.getByText(/^Fly to Seattle \d+ m$/)).toBeVisible();
	await expect(island.getByRole('button', { name: 'Seattle' })).toHaveAttribute('aria-current', 'location');

	await island.getByRole('button', { name: 'Pause' }).click();
	const held = await metres(page, 0);
	await page.waitForTimeout(500);
	expect(await metres(page, 0)).toBe(held);

	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
	await island.getByRole('link', { name: 'Skip to the résumé' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
	expect(problems).toEqual([]);
});

test('a push on the thumb stick makes Willy walk', async ({ browser }) => {
	const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
	const page = await context.newPage();
	await open(page);
	const island = await start(page);
	const stick = (await island.locator('[class*="stick"]').boundingBox())!;
	const before = await metres(page, 0);
	await page.mouse.move(stick.x + stick.width / 2, stick.y + stick.height / 2);
	await page.mouse.down();
	await page.mouse.move(stick.x + stick.width / 2, stick.y);
	await expect.poll(() => metres(page, 0), { timeout: 20_000 }).toBeLessThan(before - 5);
	await page.mouse.up();
	await context.close();
});

test('with reduced motion it waits to be asked, and a link to an entry never loads it', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const requests: string[] = [];
	page.on('request', (r) => requests.push(r.url()));
	await page.goto('/');
	await expect(page.getByRole('button', { name: 'Walk around the island' })).toBeVisible();
	await page.goto('about:blank');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto('/#role-kocree', { waitUntil: 'networkidle' });
	await expect(page.locator('#role-kocree')).toBeInViewport();
	expect(requests.filter((url) => /world-|willy-/.test(url))).toEqual([]);
});
