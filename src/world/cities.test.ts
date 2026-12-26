import { describe, expect, it } from 'vitest';
import { route } from '../content/route';
import { cities } from './cities';
import { STOPS } from './engine/terrain.js';

describe('the island’s cities', () => {
	it('match the engine’s landmarks, in the same order', () => {
		expect(cities.map((c) => c.code)).toEqual(STOPS.map((s) => s.code));
	});

	it('hold every record on the route, once', () => {
		const filed = cities.flatMap((c) => c.records.map((r) => r.href));
		expect(filed.toSorted()).toEqual(route.flatMap((s) => s.records.map((r) => r.href)).toSorted());
	});

	it('put the latest stay in a city first, and the years in the order they were lived in', () => {
		const seattle = cities.find((c) => c.code === 'SEA')!;
		expect(seattle.records[0]?.title).toBe('TikTok');
		expect(seattle.years).toBe('2022–2023, 2026–now');
		expect(seattle.note).toBe('First stop in the United States.');
	});
});
