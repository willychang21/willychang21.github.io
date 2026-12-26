import { degrees, roles } from './experience';
import { legs, stations } from './profile';
import type { Project, Station } from './types';
import { featured, projects } from './work';

/** Something that happened at a stop. `href` names it: opened as a link, it opens that record in the game. */
export interface StopRecord {
	kind: 'Role' | 'Degree' | 'Project';
	title: string;
	/** A project's headline figure, when it has one. */
	figure?: string;
	detail: string;
	href: string;
}

export interface Stop {
	station: Station;
	years: string;
	note?: string;
	records: StopRecord[];
}

/**
 * The route, stop by stop, with everything that names each station: roles,
 * degrees and projects. The relationship is each record's own `station` field, so a new
 * role or project joins its stop without touching this file or the map.
 */
const work: Pick<Project, 'id' | 'title' | 'station' | 'outcome'>[] = [featured, ...projects];

export const route: Stop[] = legs.map(({ station: id, years, note }) => ({
	station: stations[id],
	years,
	note,
	records: [
		...roles
			.filter((r) => r.station === id)
			.map((r): StopRecord => ({ kind: 'Role', title: r.company, detail: r.title, href: `#role-${r.id}` })),
		...degrees
			.filter((d) => d.station === id)
			.map((d): StopRecord => ({ kind: 'Degree', title: d.degree, detail: d.school, href: `#degree-${d.id}` })),
		...work
			.filter((p) => p.station === id)
			.map((p): StopRecord => ({
				kind: 'Project',
				title: p.title,
				figure: p.outcome.figure,
				detail: p.outcome.text,
				href: `#project-${p.id}`
			}))
	]
}));
