// Everything built on the island, and where it stands.
import { builders } from './buildings.js';
import { landmarks } from './landmarks.js';
import { pathX } from './nature.js';
import { GUIDE, HOMES, STOPS } from './terrain.js';

/** Builds the four cities into K, their signs into `boards`, and what is solid about them into `solids`. */
export async function buildTown({ K, boards, at, solids, pause = async () => {} }) {
	const B = builders(K, at, solids),
		L = landmarks(K, at, B, solids, boards),
		[TP, SE, CM, SJ] = STOPS;
	HOMES.forEach(([x, z, ry, o]) => (o.tw ? L.shophouse : B.house)(x, z, ry, o));
	await pause();
	B.taipei(TP.x, TP.z);
	L.zhongmei(-58, -64, 1.0);
	await pause();
	B.needle(SE.x, SE.z);
	L.market(20, -233, 0.62);
	L.coffee(30, -247, 0.42);
	L.wheel(80, -200, -0.1);
	L.ferry(14, -152, 0.12);
	await pause();
	L.foellinger(CM.x, CM.z - 2, -0.42);
	L.altgeld(150, -250, 0.36);
	L.alma(160, -223, 0.12);
	L.blockI(151, -226, 0.55);
	B.barn(216, -242);
	[
		[157.5, -216],
		[171, -216],
		[165, -230],
		[184, -218]
	].forEach(([x, z]) => L.banner(x, z, -0.2));
	await pause();
	L.tiktok(SJ.x, SJ.z, 0.12);
	L.nvidia(-184, -258, 0.55);
	L.ring(-118, -270);
	B.dome(-104, -226);
	await pause();
	STOPS.forEach((s) => B.marker(s.x + s.ox + 3.2, s.z + s.oz - 3.4));
	B.marker(5.2, -6.5);
	B.sign(-5.2, -6.5, 0.35);
	[-14, -28, -40, -62].forEach((z, i) => B.lamp(pathX(z) + (i % 2 ? 3 : -3), z));
	[
		[-20, -73],
		[-48, -73],
		[-20, -110],
		[-48, -110],
		[40, -214],
		[58, -216]
	].forEach((q) => B.lamp(...q));
	const run = (f, a, b, d) => {
		const p = [];
		for (let i = 0; i <= Math.abs(b - a) / d; i++) p.push(f(a + Math.sign(b - a) * i * d));
		return p;
	};
	B.fence(run((z) => [pathX(z) + 3.4, z], -17, -36, 2.3));
	B.fence(run((z) => [pathX(z) - 3.4, z], -8, -24, 2.3));
	B.fence(run((x) => [x, -184.5 - (x % 3) * 0.1], 168, 194, 2.4));
	solids.round(GUIDE[0], GUIDE[1], 0.5, at(...GUIDE) - 1, at(...GUIDE) + 2);
	return B;
}
