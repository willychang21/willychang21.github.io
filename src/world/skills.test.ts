import { describe, expect, it } from 'vitest';
import { cities } from './cities';
import { COOLDOWN } from './engine/powers.js';
import { PLACES, STOPS } from './engine/terrain.js';
import { powers } from './skills';

describe('the island’s skills and places', () => {
	it('name real skills from the résumé, four to each', () => {
		expect(powers.map((p) => p.key).join('')).toBe('ERTQ');
		for (const p of powers) expect(p.stack, p.name).toHaveLength(4);
		expect(powers[1]!.stack).toContain('MCP');
	});

	it('show the time the engine takes to recharge them', () => {
		expect(powers.map((p) => p.secs)).toEqual(COOLDOWN);
	});

	it('put the four stops first on the map, in the same order, and every place in a known city', () => {
		expect(PLACES.slice(0, 4).map((p) => p.city)).toEqual(STOPS.map((s) => s.code));
		expect(PLACES.slice(0, 4).map((p) => p.to)).toEqual(STOPS.map((s) => [s.x + s.ox, s.z + s.oz]));
		for (const p of PLACES) expect(cities.map((c) => c.code)).toContain(p.city);
	});
});
