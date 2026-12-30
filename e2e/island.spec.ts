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

test('flying to a city shows what happened there, and each record opens', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	const problems = await open(page);
	const island = await start(page);
	await island.getByRole('list', { name: 'Fly to a city' }).getByRole('button', { name: 'Taipei' }).click();
	const card = island.getByRole('article', { name: 'Taipei' });
	await expect(card).toBeVisible({ timeout: 40_000 });
	await expect(island.getByRole('status').first()).toHaveText('Willy is in Taipei.');
	const records = card.getByRole('listitem');
	await expect(records).toHaveText([/Bachelor of Science/, /Augmented-reality navigation/, /Realtime chat/]);
	await records.nth(1).getByRole('button').click();
	await expect(page.getByRole('dialog', { name: 'Augmented-reality navigation' })).toBeVisible();
	await page.keyboard.press('Escape');
	await card.getByRole('button', { name: 'Close' }).click();
	await expect(card).toBeHidden();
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
	await expect.poll(() => metres(page, 3), { timeout: 20_000 }).toBeLessThan(80);
	expect(far).toBeGreaterThan(200);

	await page.keyboard.press('KeyT');
	await expect(island.getByText('Feather recall', { exact: true }).and(page.locator('[role=status] b'))).toBeVisible();
	const recall = island.getByRole('button', { name: 'Feather recall: DevOps' });
	await expect(recall.locator('i')).toHaveText(/^\d+\.\d$/);
	expect(problems).toEqual([]);
});

test('the menu leads to quests, talents, achievements and a guide to talk to', async ({ page }) => {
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
	// The results belong to the quests, not to him.
	await expect(dialog(/Attributes$/).getByText('Cities lived in')).toBeVisible();
	await expect(dialog(/Attributes$/).getByText('80%')).toHaveCount(0);
	await page.keyboard.press('Escape');

	await island.getByRole('button', { name: 'Contact' }).click();
	const talk = dialog('Talk to Bit');
	await expect(talk.getByRole('link', { name: /write to Willy/ })).toHaveAttribute('href', /^mailto:/);
	await talk.getByRole('button', { name: 'Goodbye.' }).click();
	await expect(talk).toBeHidden();

	await island.getByRole('button', { name: 'Achievements' }).click();
	await dialog('Achievements').getByRole('button', { name: /80%/ }).click();
	await expect(dialog('Privacy takedown automation')).toBeVisible();
	expect(problems).toEqual([]);
});

test('beside a star, F opens the project that is told there', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const problems = await open(page);
	const island = await start(page);
	await island.getByRole('button', { name: 'Open the map' }).click();
	const map = page.getByRole('dialog', { name: 'Map of the island' });
	await expect(map).toBeVisible();
	// Places close together overlap; a tap on a mark still chooses that place.
	const names = await map.locator('li button').allTextContents();
	for (const [i, name] of names.entries()) {
		const at = await map.locator('li').nth(i).evaluate((li) => {
			li.scrollIntoView({ block: 'center', inline: 'center' });
			const { left, top } = li.getBoundingClientRect();
			return [left, top] as const;
		});
		await page.mouse.click(...at);
		await expect.soft(map.getByRole('heading', { level: 3 })).toHaveText(name);
		// On a phone what is told about a place lies over the map.
		await map.getByRole('complementary').evaluate((aside) => (aside.style.pointerEvents = 'none'));
	}
	await map.getByRole('button', { name: 'TikTok' }).click();
	await map.getByRole('button', { name: 'Teleport' }).click();
	await expect(island.getByRole('button', { name: 'Account region change' })).toBeVisible({ timeout: 20_000 });
	await page.keyboard.press('KeyF');
	const project = page.getByRole('dialog', { name: 'Account region change' });
	await expect(project).toContainText('82%');
	await expect(project.getByRole('heading', { name: 'How it works' })).toBeVisible();
	expect(problems).toEqual([]);
});

test('W runs without a click first, and Pause holds the island still', async ({ page }) => {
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
	expect(problems).toEqual([]);
});

test('Tab aims at a critter while he is played, and the sound is fetched after a press and can be turned off', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	const heard: string[] = [];
	page.on('request', (r) => r.url().endsWith('.mp3') && heard.push(r.url()));
	const problems = await open(page);
	const island = await start(page);
	await page.keyboard.press('ArrowUp');
	// The critters' models may still be on their way.
	await expect(async () => {
		await page.keyboard.press('Tab');
		await expect(page.locator('.lock')).toBeAttached({ timeout: 1000 });
	}).toPass({ timeout: 40_000 });
	expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
	await page.keyboard.press('Shift+Tab');
	expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false);
	await expect.poll(() => heard.length, { timeout: 20_000 }).toBe(3);

	const sound = island.getByRole('button', { name: 'Sound' });
	await expect(sound).toHaveAttribute('aria-pressed', 'true');
	await page.keyboard.press('KeyN');
	await expect(sound).toHaveAttribute('aria-pressed', 'false');
	heard.length = 0;
	await page.reload();
	await start(page);
	await page.keyboard.press('ArrowUp');
	await expect(sound).toHaveAttribute('aria-pressed', 'false');
	expect(heard).toEqual([]);
	expect(problems).toEqual([]);
});

test('a click takes the mouse, which looks around and shoots, and Alt and the screens give it back', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	const problems = await open(page);
	const island = await start(page);
	const lent = () => page.evaluate(() => document.pointerLockElement !== null);
	await page.mouse.click(300, 400);
	await expect.poll(lent).toBe(true);
	await expect(island.getByText('hold for the cursor')).toBeVisible();

	// A turn to one side moves the landmarks across the picture. The event is made here: without a screen, Chromium follows
	// each movement of a mouse it has lent with the same movement backwards.
	const mark = () => page.locator('#island [aria-hidden] > button').first().evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e);
	const before = await mark();
	await page.evaluate(() => document.body.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, movementX: 120 })));
	await expect.poll(async () => Math.abs((await mark()) - before)).toBeGreaterThan(100);

	// A quick tap on Alt gives the mouse back and takes it again, and is not taken for Escape, which opens the menu.
	await page.evaluate(() => {
		const seen: boolean[] = [];
		document.addEventListener('pointerlockchange', () => seen.push(document.pointerLockElement !== null));
		Object.assign(window, { seen });
	});
	await Promise.all([page.keyboard.down('Alt'), page.keyboard.up('Alt')]);
	await expect.poll(() => page.evaluate(() => (window as unknown as { seen: boolean[] }).seen)).toEqual([false, true]);
	await expect(page.getByRole('dialog')).toHaveCount(0);

	await page.keyboard.press('KeyM');
	await expect(page.getByRole('dialog', { name: 'Map of the island' })).toBeVisible();
	await expect.poll(lent).toBe(false);
	expect(problems).toEqual([]);
});

test('with Alt held, a click on the ground makes Willy walk there', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 720 });
	const problems = await open(page);
	await start(page);
	const before = await metres(page, 0);
	// The grass to his left, clear of Bit, who would start to talk.
	await expect
		.poll(
			async () => {
				await page.keyboard.down('Alt');
				await page.mouse.click(300, 500);
				await page.keyboard.up('Alt');
				await page.waitForTimeout(700);
				return Math.abs((await metres(page, 0)) - before);
			},
			{ timeout: 20_000 }
		)
		.toBeGreaterThan(3);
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

test('with reduced motion it waits to be asked, and the screens open without it', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	const requests: string[] = [];
	page.on('request', (r) => requests.push(r.url()));
	await page.goto('/#role-kocree', { waitUntil: 'networkidle' });
	await expect(page.getByRole('dialog', { name: 'Quests' }).getByRole('heading', { name: 'Kocree' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('button', { name: 'Walk around the island' })).toBeVisible();
	expect(requests.filter((url) => /world-|willy-/.test(url))).toEqual([]);
});
