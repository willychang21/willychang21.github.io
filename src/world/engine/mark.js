const GOLD = '#ff9d1f',
	CREAM = '#ffedb8';

/** The circle of light on the ground where Willy was sent. There is only one: a new place, or none, puts out the last. */
export function makeMark({ circle, ripple }) {
	let mark = null,
		to = null;
	return (next) => {
		if (next === to) return;
		if (mark) mark.secs = Math.min(mark.secs, mark.t + 0.25);
		to = next;
		mark = to && circle(to.x, to.z, 0.75, 60, GOLD, CREAM, { n: 4, spin: 2.4 });
		if (to) ripple(to.x, to.z, 1.1, 0.35, 0.4, GOLD, CREAM);
	};
}
