import { readFileSync, readdirSync, statSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import takes from './assets/sound/effects.json';
import { KINDS } from './engine/beasts.js';
import { STOPS } from './engine/terrain.js';
import { DEFAULTS, LOOPS, cityAt, heard, readSettings, saveSettings } from './sound';

const engine = 'src/world/engine',
	assets = 'src/world/assets/sound';
const names = Object.keys(takes);

describe('sound effects', () => {
	it('has a sound for every name that the engine calls', () => {
		const called = readdirSync(engine)
			.filter((f) => f.endsWith('.js') && !f.includes('.test.'))
			.flatMap((f) => [...readFileSync(`${engine}/${f}`, 'utf8').matchAll(/\b(?:cry|mine)\(([^;]*?)[,)]/g)].flatMap(([, first]) => [...first.matchAll(/'([a-z-]+)'/g)].map(([, name]) => name)));
		expect(called.length).toBeGreaterThan(40);
		expect(called.filter((name) => !names.includes(name))).toEqual([]);
	});

	it('gives each kind of critter a voice of its own', () => {
		for (const kind of Object.keys(KINDS)) for (const what of ['call', 'tell', 'a', 'b', 'hurt', 'die']) expect(names).toContain(`${kind}-${what}`);
	});

	it('keeps its takes apart from one another', () => {
		let end = 0;
		for (const [from, secs] of Object.values(takes).flat()) {
			expect(from).toBeGreaterThan(end + 0.04);
			end = from + secs;
		}
	});
});

describe('music', () => {
	it('has a piece for each city, as long as its loop says, and a fight that fits into it', () => {
		for (const { code } of STOPS) {
			const [piece, fight] = LOOPS[code];
			// a constant bit rate: the size gives the length
			expect((statSync(`${assets}/${code}.mp3`).size * 8) / 96_000).toBeCloseTo(piece + 0.8, 0);
			expect((statSync(`${assets}/${code}-fight.mp3`).size * 8) / 64_000).toBeCloseTo(fight + 0.8, 0);
			expect(piece / fight).toBeCloseTo(Math.round(piece / fight), 9);
		}
	});

	it('follows the nearest city, but not back and forth on a border', () => {
		for (const { code, x, z } of STOPS) expect(cityAt(x, z, null)).toBe(code);
		const [a, b] = [STOPS[1], STOPS[3]];
		const near = (k) => [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k];
		expect(cityAt(...near(0.51), a.code)).toBe(a.code);
		expect(cityAt(...near(0.7), a.code)).toBe(b.code);
	});
});

describe('hearing', () => {
	it('is louder close by and comes from the side it is on', () => {
		const me = { x: 0, z: 0 };
		// The camera stands at +z and looks towards -z: +x is on the right.
		expect(heard(me, 0, 10, 0).side).toBeGreaterThan(0.5);
		expect(heard(me, 0, -10, 0).side).toBeLessThan(-0.5);
		expect(heard(me, 0, 0, -10).side).toBeCloseTo(0);
		expect(heard(me, 0, 3, 0).loud).toBe(1);
		expect(heard(me, 0, 20, 0).loud).toBeLessThan(0.3);
		expect(heard(me, 0, 60, 0).loud).toBe(0);
	});
});

describe('settings', () => {
	beforeEach(() => localStorage.clear());
	it('last between visits, and nonsense is ignored', () => {
		expect(readSettings()).toEqual(DEFAULTS);
		saveSettings({ on: false, music: 0.2, effects: 1 });
		expect(readSettings()).toEqual({ on: false, music: 0.2, effects: 1 });
		localStorage.setItem('island-sound', '{"on":3,"music":7}');
		expect(readSettings()).toEqual(DEFAULTS);
	});
});
