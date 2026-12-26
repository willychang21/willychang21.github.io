import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as T from 'three';
import { describe, expect, it, vi } from 'vitest';
import { makeCritters } from './critters.js';
import { makeMotion } from './motion.js';
import { LOSES, makeSeek } from './seek.js';

// A flat field with nothing on it.
const at = () => 5,
	solids = { at: () => null, clear() {}, near: () => [], all: [] };
const foe = (x, z, more) => ({ p: { x, y: 5, z }, bones: {}, gone: 0, st: 'idle', ...more });
/** Willy at the middle, looking along +z. */
const willy = () => {
	const { S, step } = makeMotion({ at, solids, still: true });
	return Object.assign(S, { cy: Math.PI, go: step });
};

describe('Tab', () => {
	it('takes the nearest in view, then each of the others in turn, then begins again', () => {
		const S = willy(),
			[near, far, behind] = [foe(1, 8), foe(-2, 14), foe(0, -9)],
			{ seek } = makeSeek({ S, list: [behind, far, near], clear: () => true });
		expect([seek(), seek(), seek(), seek()]).toEqual([near, far, behind, near]);
	});

	it('prefers one that is after him, and leaves friends and the beaten alone', () => {
		const S = willy(),
			angry = foe(0, 14, { st: 'hunt' });
		const { seek } = makeSeek({ S, list: [foe(0, 3, { st: 'pal' }), foe(0, 4, { gone: 9 }), foe(0, 10), angry], clear: () => true });
		expect(seek()).toBe(angry);
	});

	it('says so when nobody is about', () => {
		const S = willy();
		expect(makeSeek({ S, list: [foe(0, 300)], clear: () => true }).seek()).toBeNull();
		expect(S.lock).toBeNull();
	});

	it('turns the camera to it, but not against the hand that holds it', () => {
		const S = willy(),
			it = makeSeek({ S, list: [foe(10, 0)], clear: () => true });
		it.seek();
		S.hand = 1;
		it.step(0.5);
		expect(S.cy).toBe(Math.PI);
		for (let i = 0; i < 90; i++) it.step(1 / 30);
		expect(Math.abs(Math.PI * 1.5 - S.cy)).toBeLessThan(0.35);
	});

	it('goes on to the next that is after him once it is beaten, and lets go far away', () => {
		const S = willy(),
			[a, b] = [foe(0, 6), foe(0, 9, { st: 'hunt' })],
			it = makeSeek({ S, list: [a, b, foe(0, 7)], clear: () => true });
		it.chase(a);
		a.gone = 20;
		it.step(0.1);
		expect(S.lock).toBe(b);
		S.p.z = -LOSES;
		it.step(0.1);
		expect(S.lock).toBeNull();
	});
});

describe('critters', () => {
	const fx = new Proxy({}, { get: (_, name) => (name === 'R' ? () => 0.5 : () => ({ m: { position: new T.Vector3() } })) });
	const file = (name) => {
		const z = gunzipSync(readFileSync(`src/world/assets/critters/${name}.bin`));
		return z.buffer.slice(z.byteOffset, z.byteOffset + z.length);
	};
	const SM = () => new T.ShaderMaterial({ uniforms: { lo: { value: new T.Vector3() }, size: { value: new T.Vector3() } } });
	/** Willy stands `far` metres from the first of them, with his back to it, for `secs`. Gives the blows it struck at. */
	const wait = async (far, secs, state = {}) => {
		const critters = makeCritters({ SM, at, solids, scene: new T.Scene(), fx, still: state.still, beast: async (name) => file(name) });
		const S = Object.assign(willy(), { hits: [], sp: 0, struck: vi.fn(), sound: vi.fn() }, state);
		const c = critters.list[0];
		critters.list.splice(1);
		Object.assign(S.p, { x: c.p.x, y: 5, z: c.p.z + far });
		critters.step(0.03, S);
		await vi.waitFor(() => expect(c.bones).toBeTruthy());
		c.gone = 0;
		c.yaw = 0;
		for (let t = 0; t < secs; t += 1 / 30) critters.step(1 / 30, S);
		return { S, c, sounds: S.sound.mock.calls.map(([name]) => name) };
	};

	it('attack somebody who only stands there', async () => {
		const { S, sounds } = await wait(14, 14);
		expect(S.struck).toHaveBeenCalled();
		expect(sounds).toEqual(expect.arrayContaining(['jelly-call', 'jelly-tell', 'jelly-a', 'jelly-b', 'splat']));
	});

	it('attack with reduced motion as well', async () => {
		expect((await wait(8, 12, { still: true })).S.struck).toHaveBeenCalled();
	});

	it('leave him alone on the tour, and for a while when he has just come to a city', async () => {
		expect((await wait(8, 12, { auto: true })).S.struck).not.toHaveBeenCalled();
		expect((await wait(8, 5, { see: 0 })).c.st).toBe('idle');
		expect((await wait(8, 20, { see: 0 })).S.struck).toHaveBeenCalled();
	});
});
