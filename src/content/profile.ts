import type { Station } from './types';

export const profile = {
	name: 'Willy Chang',
	/** What Willy is. The page's h1 reads "<name>, <role> at <employer>". */
	role: 'software engineer',
	employer: 'TikTok',
	base: 'Seattle, Washington',
	email: 'willysde2025@gmail.com',
	github: { handle: 'willychang21', url: 'https://github.com/willychang21' },
	/** The résumé itself, in public/. `filename` is the name it is saved under. */
	resume: { href: '/resume.pdf', filename: 'Willy-Chang-Resume.pdf' },
	avatar: { src: '/avatar.jpg', alt: 'Illustrated portrait of Willy in glasses and a black sweater, on a pier with a city skyline behind.' },
	/** The page's one figure of speech, set under the h1. The h1 itself says plainly who Willy is. */
	statement: 'I build the systems that carry requests where they need to go.',
	/** Starts with the work: the h1 above it has already said "software engineer at TikTok". */
	lede: 'At TikTok, I led AOP, an LLM agent platform for privacy requests, and designed and built it end to end. I also led takedown automation, which raised the automated share of takedown requests from 25% to 80%. Before TikTok, I built full-stack products for music co-creation and classroom attendance.'
} as const;

/** The stops on the route, in the order they were lived in. The return to Seattle is a stop of its own. */
export const stations: Record<Station['id'], Station> = {
	tpe: { id: 'tpe', code: 'TPE', city: 'Taipei' },
	sea: { id: 'sea', code: 'SEA', city: 'Seattle' },
	cmi: { id: 'cmi', code: 'CMI', city: 'Champaign' },
	sjc: { id: 'sjc', code: 'SJC', city: 'San Jose' },
	sea2: { id: 'sea2', code: 'SEA', city: 'Seattle' }
};

/**
 * When each stop was home. What happened there is not listed here: it comes from the
 * records that name the station (see content/route.ts). `note` speaks for a stop that
 * has no record on the page.
 */
export const legs: { station: Station['id']; years: string; note?: string }[] = [
	{ station: 'tpe', years: '2015–2022' },
	{ station: 'sea', years: '2022–2023', note: 'First stop in the United States.' },
	{ station: 'cmi', years: '2024' },
	{ station: 'sjc', years: '2025–2026' },
	{ station: 'sea2', years: '2026–now' }
];
