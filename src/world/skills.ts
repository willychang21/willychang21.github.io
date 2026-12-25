import { skills } from '../content/skills';

/** The four skills on the island, in the engine's order (engine/powers.js), and the part of the résumé each one stands for. */
export const powers = [
	{ key: 'E', name: 'Agent swarm', does: 'Three agents go after nearby critters.', from: ['AI'] },
	{ key: 'R', name: 'Data stream', does: 'Sends packets rushing ahead.', from: ['Backend'] },
	{ key: 'T', name: 'Container shield', does: 'Wraps Willy in a shield for 7 seconds.', from: ['DevOps'] },
	{ key: 'Q', name: 'Ship it', does: 'Everything lands at once.', from: ['Languages', 'Frontend'] }
].map(({ from, ...power }) => {
	const groups = from.map((label) => skills.find((group) => group.label === label)!);
	const each = 4 / groups.length;
	return { ...power, group: from.join(' + '), stack: groups.flatMap((group) => group.items.slice(0, each).map((item) => item.name)) };
});
