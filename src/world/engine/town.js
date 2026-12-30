// Everything built on the island, and where it stands.
import { bay } from './bay.js';
import { builders } from './buildings.js';
import { campus } from './campus.js';
import { engineering } from './engineering.js';
import { landmarks } from './landmarks.js';
import { pathX } from './nature.js';
import { shops } from './shops.js';
import { taiwan } from './taiwan.js';
import { GUIDE, HOMES, PLACES, STOPS } from './terrain.js';

/** Builds the four cities into K, their signs into `boards`, and what is solid about them into `solids`. */
export async function buildTown({ K, boards, at, solids, pause = async () => {} }) {
	const B = builders(K, at, solids),
		L = landmarks(K, at, B, solids, boards),
		W = taiwan(K, at, B, solids, L.sign),
		R = shops(K, at, B, solids, L),
		C = campus(K, at, B, solids, L.sign),
		G = engineering(K, at, B, solids, L.sign),
		Y = bay(K, at, B, solids, L.sign),
		[TP, SE, CM, SJ] = STOPS;
	HOMES.forEach(([x, z, ry, o]) => (o.shop ? R[o.shop] : B.house)(x, z, ry, o));
	await pause();
	/** Builds a place by its name, facing where people arrive (or `ry`). */
	const place = (name, build, ry) => {
		const {
			at: [x, z],
			to
		} = PLACES.find((p) => p.name === name);
		build(x, z, ry ?? Math.atan2(to[0] - x, to[1] - z));
	};
	// Taiwan
	B.taipei(TP.x, TP.z);
	place('Fu Jen Catholic University', L.zhongmei);
	await pause();
	place('Chiang Kai-shek Memorial Hall', W.cks, 0);
	W.gate(-92, 3, 0);
	W.theater(-111, -12, Math.PI / 2);
	W.theater(-73, -12, -Math.PI / 2);
	await pause();
	place('Grand Hotel', W.grandHotel);
	place('Longshan Temple', W.longshan);
	await pause();
	place('Jiufen', W.jiufen);
	place('National Taichung Theater', W.opera);
	await pause();
	place('Dragon and Tiger Pagodas', W.pagodas);
	place('Eluanbi Lighthouse', W.lighthouse);
	await pause();
	// Seattle
	B.needle(SE.x, SE.z);
	place('Pike Place Market', L.market);
	L.coffee(-92, -450, 1.2);
	place('Seattle Great Wheel', L.wheel);
	L.ferry(-122, -484, 1.45);
	await pause();
	// the University of Illinois
	L.foellinger(CM.x, CM.z, Math.PI);
	place('Altgeld Hall', L.altgeld);
	place('Alma Mater', L.alma);
	L.blockI(305, -291, -2.7);
	place('Round Barns', B.barn);
	await pause();
	place('Illini Union', C.union, 0);
	place('Grainger Engineering Library', G.grainger, 0);
	await pause();
	place('Siebel Center for Computer Science', G.siebel, Math.PI);
	await pause();
	place('McFarland Carillon', C.carillon);
	place('Memorial Stadium', C.stadium, 0);
	await pause();
	place('State Farm Center', C.stateFarm);
	[
		[284, -286],
		[302, -286],
		[284, -300],
		[302, -300]
	].forEach(([x, z]) => L.banner(x, z, 0));
	await pause();
	// the Bay Area
	L.tiktok(SJ.x, SJ.z, 0.12);
	place('NVIDIA', Y.nvidia);
	place('Apple Park', L.ring);
	await pause();
	place('Golden Gate Bridge', Y.goldenGate, 0);
	place('Googleplex', Y.googleplex);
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
		[-84, -26],
		[-100, -26],
		[-84, -6],
		[-100, -6],
		[-72, -488],
		[-90, -490],
		[-76, -304],
		[-98, -304],
		[284, -276],
		[302, -276]
	].forEach((q) => B.lamp(...q));
	const run = (f, a, b, d) => {
		const p = [];
		for (let i = 0; i <= Math.abs(b - a) / d; i++) p.push(f(a + Math.sign(b - a) * i * d));
		return p;
	};
	B.fence(run((z) => [pathX(z) + 3.4, z], -17, -36, 2.3));
	B.fence(run((z) => [pathX(z) - 3.4, z], -8, -24, 2.3));
	B.fence(run((x) => [x, -236 - (x % 3) * 0.1], 330, 356, 2.4));
	solids.round(GUIDE[0], GUIDE[1], 0.5, at(...GUIDE) - 1, at(...GUIDE) + 2);
	return B;
}
