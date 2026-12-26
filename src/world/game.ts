import { degrees, roles } from '../content/experience';
import { profile, stations } from '../content/profile';
import { skills } from '../content/skills';
import type { Diagram, Link, RichText, Screenshot, SkillGroup } from '../content/types';
import { featured, projects } from '../content/work';
import { cities } from './cities';
import { PLACES, SPOTS } from './engine/terrain.js';
import { powers } from './skills';

/*
 * The résumé as the game tells it: roles are quests, projects are places to find, skills are
 * talents, degrees and results are achievements. Everything here is taken from src/content,
 * so the copy has one home.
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
	/** The same tools by layer, where the project says which is which. */
	layers?: SkillGroup[];
	/** How the work was done before. */
	before?: string;
	/** How it works, a step per part of the drawing. */
	flow: { node: string; text: RichText }[];
	/** What was done and why: under headings, or as one list. */
	details: { label?: string; points: RichText[] }[];
	diagram: Diagram;
	links: Link[];
	shot?: Screenshot;
}

const work: Omit<Spot, 'place'>[] = [
	{
		...featured,
		figure: featured.outcome.figure,
		outcome: featured.outcome.text,
		stack: featured.stack.flatMap((group) => group.items.map((item) => item.name)),
		layers: featured.stack,
		details: featured.ledger,
		links: []
	},
	...projects.map(({ outcome, notes, ...project }) => ({ ...project, figure: outcome.figure, outcome: outcome.text, flow: [], details: [{ points: notes }] }))
];

export const spots: Spot[] = SPOTS.map(({ id, place }) => ({ ...work.find((project) => project.id === id)!, place }));
export const spotOf = (id: string) => spots.find((spot) => spot.id === id)!;

export interface Quest {
	id: string;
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

/** The numbers on the character screen: what there is of him. Results belong to the quests. */
export const attributes: { label: string; value: string }[] = [
	{ label: 'Jobs', value: String(roles.length) },
	{ label: 'Degrees', value: String(degrees.length) },
	{ label: 'Projects', value: String(spots.length) },
	{ label: 'Skills', value: String(skills.reduce((n, group) => n + group.items.length, 0)) },
	{ label: 'Cities lived in', value: String(cities.length) }
];

export const feats: { id: string; icon: 'cap' | 'medal'; code: string; title: string; detail: string; when?: string; spot?: Spot }[] = [
	...degrees.map((degree) => ({
		id: `degree-${degree.id}`,
		icon: 'cap' as const,
		code: stations[degree.station].code,
		title: degree.degree,
		detail: degree.school,
		when: `${degree.start} – ${degree.end}, ${degree.location}`
	})),
	...spots
		.filter((spot) => spot.figure)
		.map((spot) => ({ id: spot.id, icon: 'medal' as const, code: PLACES[spot.place]!.city, title: spot.figure!, detail: spot.outcome, when: spot.title, spot }))
];

export const guide = {
	name: 'Bit',
	hello: `Hi! I’m Bit, one of ${profile.name.split(' ')[0]}’s agents. I pass on every message. What can I do for you?`,
	about: profile.lede,
	where: 'Follow the gold stars. Each one is a project: click it and Willy walks over. The map shows them all, and takes you to any place at once.',
	copied: `Copied: ${profile.email}`
};
