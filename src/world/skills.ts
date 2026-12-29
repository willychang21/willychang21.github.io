import { skills } from '../content/skills';

/** The four skills on the island, in the engine's order (engine/archer.js), the part of the résumé each one stands for, and the seconds it takes to recharge. */
export const powers = [
	{ key: 'E', name: 'Twin swallows', secs: 8, does: 'Two swallows leave the bow, cross at the far end and come back, striking both ways: there with a request, home with the answer.', from: ['Backend'] },
	{ key: 'R', name: 'Gale doubles', secs: 10, does: 'Willy darts aside and leaves two doubles of light. For 7 seconds they pick their own targets and shoot.', from: ['AI'] },
	{ key: 'T', name: 'Feather recall', secs: 12, does: 'Every feather still in the ground flies back to his hand. Critters in the way are hit and held, and the feathers then ward off blows for 9 seconds.', from: ['DevOps'] },
	{ key: 'Q', name: 'Wings of the sky', secs: 20, does: 'He rises on wings of light and one great shot brings a rain of feathers down. They stay in the ground, and Feather recall is ready at once.', from: ['Languages', 'Frontend'] }
].map(({ from, ...power }) => {
	const groups = from.map((label) => skills.find((group) => group.label === label)!);
	const each = 4 / groups.length;
	return { ...power, group: from.join(' + '), stack: groups.flatMap((group) => group.items.slice(0, each).map((item) => item.name)) };
});
