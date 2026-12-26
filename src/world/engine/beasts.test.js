import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Matrix4 } from 'three';
import { describe, expect, it } from 'vitest';
import { KINDS, readBeast, skeleton } from './beasts.js';
import { STOPS } from './terrain.js';

const folder = 'src/world/assets/critters/';

describe('the critters', () => {
	it('come two to a city, each with its model', () => {
		for (const { code } of STOPS) expect(Object.values(KINDS).filter((k) => k.city === code)).toHaveLength(2);
		expect(readdirSync(folder).sort()).toEqual(Object.keys(KINDS).map((name) => `${name}.bin`).sort());
	});

	it.each(Object.keys(KINDS))('%s moves only bones it has', (name) => {
		const z = gunzipSync(readFileSync(`${folder}${name}.bin`)),
			beast = readBeast(z.buffer.slice(z.byteOffset, z.byteOffset + z.length)),
			bones = skeleton(beast.bones),
			out = Array.from({ length: 16 }, () => new Matrix4()),
			calm = { t: 3, ph: 1, w: 0, mad: 0, tell: 0, act: 0, rest: 0, nap: 0, two: 0, hurt: 0, afraid: 0, dizzy: 0, glad: 0, trick: 0, sink: 0, eye: 1 };
		for (const more of [{}, { w: 1 }, { mad: 1, tell: 1 }, { mad: 1, act: 0.5 }, { rest: 1, dizzy: 1 }, { nap: 1 }, { mad: 1, two: 1, tell: 1 }, { mad: 1, two: 1, act: 0.5 }, { hurt: 1 }, { afraid: 1 }, { glad: 1, trick: 0.5 }]) {
			KINDS[name].move(bones.by, { ...calm, ...more });
			bones.pose(out);
			expect(out.flatMap((m) => m.elements).every(Number.isFinite)).toBe(true);
		}
		expect(Math.max(...beast.near.index.array)).toBeLessThan(beast.near.attributes.aPos.count);
	});
});
