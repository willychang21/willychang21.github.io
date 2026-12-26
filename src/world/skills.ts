import { skills } from '../content/skills';

/** The four skills on the island, in the engine's order (engine/powers.js), the part of the résumé each one stands for, and the seconds it takes to recharge. */
export const powers = [
	{ key: 'Q', name: 'Agent swarm', secs: 9, does: 'Calls three agents that fly beside Willy for 9 seconds and fire at critters by themselves.', from: ['AI'] },
	{ key: 'W', name: 'Data stream', secs: 7, does: 'A dragon made of data circles Willy, then dives at what is ahead.', from: ['Backend'] },
	{ key: 'E', name: 'Container shield', secs: 12, does: 'Crystals break out of the ground and close into a shield for 9 seconds.', from: ['DevOps'] },
	{ key: 'R', name: 'Ship it', secs: 18, does: 'The sky opens and a release lands on everything close by.', from: ['Languages', 'Frontend'] }
].map(({ from, ...power }) => {
	const groups = from.map((label) => skills.find((group) => group.label === label)!);
	const each = 4 / groups.length;
	return { ...power, group: from.join(' + '), stack: groups.flatMap((group) => group.items.slice(0, each).map((item) => item.name)) };
});
