// Tab: Willy looks for a critter, goes near enough to shoot, and keeps his eyes on it.
// Nothing here draws, so the tests can play it through.

/** Metres: how far he looks for one, and how far away he lets it go. */
export const LOOKS = 80,
	LOSES = 95;
/** Seconds after which Tab starts again with the nearest. */
const FRESH = 6;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** `clear(c)` says whether an arrow would reach the critter. */
export function makeSeek({ S, list, clear }) {
	const tried = new Set();
	let since = 0;
	S.lock = null;
	const far = (c) => Math.hypot(c.p.x - S.p.x, c.p.z - S.p.z),
		here = (c) => c.bones && c.gone <= 0 && c.st !== 'pal',
		angry = (c) => !['idle', 'home', 'pal'].includes(c.st);
	/** Lower is better: near, in the middle of the picture, and already after him. */
	const cost = (c) => far(c) + Math.abs(wrap(Math.atan2(c.p.x - S.p.x, c.p.z - S.p.z) - S.cy - Math.PI)) * 3 - (angry(c) ? 8 : 0);
	const best = (all) => all.reduce((a, c) => (!a || cost(c) < cost(a) ? c : a), null);
	const free = () => {
		S.lock = null;
		if (S.only) S.foe = S.only = null;
		tried.clear();
	};
	/** The next critter, or null if there is none about. He walks up to it but does not shoot yet. */
	const seek = () => {
		if (since > FRESH) tried.clear();
		since = 0;
		if (S.lock) tried.add(S.lock);
		const near = list.filter((c) => here(c) && far(c) < LOOKS);
		// all of them have had their turn: round again, but not to the same one twice
		if (near.every((c) => tried.has(c))) {
			tried.clear();
			if (near.length > 1) tried.add(S.lock);
		}
		const c = best(near.filter((n) => !tried.has(n)));
		if (!c) return null;
		S.lock = c;
		Object.assign(S, { foe: c, only: 'look', to: null, see: null, gaze: 0, stuck: 0, far: Infinity });
		return c;
	};
	/** Goes after `c`: `only` 'look' stops within range, 'shot' shoots once from there, null sees it through. */
	const chase = (c, only = null) => {
		S.lock = c;
		Object.assign(S, { foe: c, only, to: null, stuck: 0, far: Infinity });
	};
	const step = (dt) => {
		since += dt;
		const c = S.lock;
		if (!c) return;
		if (S.auto || S.goal != null || S.out > 0 || far(c) > LOSES || c.st === 'pal') return free();
		if (c.gone > 0) {
			// beaten: on to whoever else is after him
			S.lock = best(list.filter((n) => here(n) && angry(n) && far(n) < 20));
			return;
		}
		// the camera turns until it is well in the picture, unless a hand is on it
		S.hand = Math.max(0, (S.hand ?? 0) - dt);
		const off = wrap(Math.atan2(c.p.x - S.p.x, c.p.z - S.p.z) + Math.PI - S.cy),
			over = Math.sign(off) * Math.max(0, Math.abs(off) - 0.3);
		if (S.hand || S.shot) return;
		S.cy += over * Math.min(1, dt * 3.2);
		// and looks down a slope, if it stands below him
		const low = Math.min(0.75, 0.08 + Math.atan2(S.p.y - c.p.y, Math.max(3, far(c))) * 1.15);
		if (low > S.cp) S.cp += (low - S.cp) * Math.min(1, dt * 2.6);
	};
	/** In range of the bow, with nothing between. */
	const ready = (c) => far(c) < 13 && clear(c);
	return { seek, chase, free, step, ready };
}
