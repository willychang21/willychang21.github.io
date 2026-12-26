import { degrees, roles } from '../content/experience';
import { profile, stations } from '../content/profile';
import { skills } from '../content/skills';
import type { Link, Screenshot } from '../content/types';
import { featured, projects } from '../content/work';
import { cities } from './cities';
import { PLACES, SPOTS } from './engine/terrain.js';
import { powers } from './skills';

/*
 * The résumé as the game tells it: roles are quests, projects are places to find, skills are
 * talents, degrees and results are achievements. Everything here is taken from src/content,
 * so nothing is said on the island that the page does not say.
 */

export interface Spot {
	id: string;
	/** Index in PLACES. */
	place: number;
	title: string;
	context?: string;
	period?: string;
	summary: string;
	figure?: string;
	outcome: string;
	stack: string[];
	links: Link[];
	shot?: Screenshot;
}

const work = [{ ...featured, stack: featured.stack.flatMap((group) => group.items.map((item) => item.name)), links: [] as Link[], shot: undefined }, ...projects];

export const spots: Spot[] = SPOTS.map(({ id, place }) => {
	const { title, context, period, summary, outcome, stack, links, shot } = work.find((project) => project.id === id)!;
	return { id, place, title, context, period, summary, figure: outcome.figure, outcome: outcome.text, stack, links, shot };
});
export const spotOf = (id: string) => spots.find((spot) => spot.id === id)!;

export interface Quest {
	id: string;
	href: string;
	title: string;
	role: string;
	/** Index in the four cities. */
	city: number;
	dates: string;
	current: boolean;
	done: string[];
	spots: Spot[];
}

const cityOf = (code: string) => cities.findIndex((city) => city.code === code);
/** Which projects came out of which role. */
const results: Record<string, string[]> = { tiktok: ['aop', 'takedown', 'region-change'], kocree: ['muosaic'], uiuc: ['here'] };

export const quests: Quest[] = roles.map((role) => ({
	id: role.id,
	href: `#role-${role.id}`,
	title: role.company,
	role: role.title,
	city: cityOf(stations[role.station].code),
	dates: `${role.start} – ${role.end}`,
	current: role.end === 'Present',
	done: role.highlights,
	spots: (results[role.id] ?? []).map(spotOf)
}));
/** Projects that belong to no job. */
export const sideQuests: Quest[] = spots
	.filter((spot) => !Object.values(results).flat().includes(spot.id))
	.map((spot) => ({
		id: spot.id,
		href: `#project-${spot.id}`,
		title: spot.title,
		role: spot.context ?? 'Personal project',
		city: cityOf(PLACES[spot.place]!.city),
		dates: spot.period ?? '',
		current: false,
		done: [spot.summary],
		spots: [spot]
	}));

const plain = (name: string) => name.toLowerCase().replace(/[^a-z0-9+#]/g, '');
/** Each group of skills, the island skill that stands for it, and the projects that name each one. */
export const talents = skills.map((group) => ({
	name: group.label,
	power: powers.findIndex((power) => power.group.split(' + ').includes(group.label)),
	items: group.items.map((item) => ({ ...item, spots: spots.filter((spot) => spot.stack.some((name) => plain(name) === plain(item.name))) }))
}));

/** The numbers on the character screen: only ones the résumé has. */
export const attributes: { label: string; value: string }[] = [
	...(
		[
			['takedown', 'Takedowns automated'],
			['region-change', 'Region changes automated'],
			['here', 'Students on Here @ UIUC']
		] as const
	).map(([id, label]) => ({ label, value: spotOf(id).figure! })),
	{ label: 'Skills', value: String(skills.reduce((n, group) => n + group.items.length, 0)) },
	{ label: 'Projects', value: String(spots.length) },
	{ label: 'Cities lived in', value: String(cities.length) }
];

export const feats: { icon: 'cap' | 'medal'; code: string; title: string; detail: string; href: string }[] = [
	...degrees.map((degree) => ({
		icon: 'cap' as const,
		code: stations[degree.station].code,
		title: degree.degree,
		detail: `${degree.school}, ${degree.end.split(' ').at(-1)}`,
		href: `#degree-${degree.id}`
	})),
	...spots
		.filter((spot) => spot.figure)
		.map((spot) => ({ icon: 'medal' as const, code: PLACES[spot.place]!.city, title: spot.figure!, detail: spot.outcome, href: `#project-${spot.id}` }))
];

export const guide = {
	name: 'Bit',
	hello: `Hi! I’m Bit, one of ${profile.name.split(' ')[0]}’s agents. I pass on every message. What can I do for you?`,
	about: profile.lede,
	where: 'Follow the gold stars. Each one is a project. Open the map with M to see where they are.',
	copied: `Copied: ${profile.email}`
};
