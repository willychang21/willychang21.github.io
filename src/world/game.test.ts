import { expect, test } from 'vitest';
import { degrees, roles } from '../content/experience';
import { skills } from '../content/skills';
import { featured, projects } from '../content/work';
import { PLACES, STOPS } from './engine/terrain.js';
import { attributes, feats, quests, sideQuests, spots, talents } from './game';

test('every project has one star on the island, at a place of its own', () => {
	expect(spots.map((spot) => spot.id).toSorted()).toEqual([featured, ...projects].map((project) => project.id).toSorted());
	expect(new Set(spots.map((spot) => spot.place)).size).toBe(spots.length);
	expect(spots.every((spot) => PLACES[spot.place])).toBe(true);
});

test('every job is a quest with results, and every project belongs to exactly one quest', () => {
	expect(quests.map((quest) => quest.id)).toEqual(roles.map((role) => role.id));
	expect(quests.every((quest) => quest.spots.length > 0 && STOPS[quest.city])).toBe(true);
	const told = [...quests, ...sideQuests].flatMap((quest) => quest.spots.map((spot) => spot.id));
	expect(told.toSorted()).toEqual(spots.map((spot) => spot.id).toSorted());
});

test('every skill is a talent with a skill on the island behind its group', () => {
	expect(talents.flatMap((group) => group.items.map((item) => item.name))).toEqual(skills.flatMap((group) => group.items.map((item) => item.name)));
	expect(talents.every((group) => group.power >= 0)).toBe(true);
});

test('every project tells all it has: what was done, how it works and what it is built with', () => {
	for (const { id, notes } of projects) expect(spots.find((spot) => spot.id === id)!.details[0]!.points).toEqual(notes);
	const aop = spots.find((spot) => spot.id === featured.id)!;
	expect(aop.details).toEqual(featured.ledger);
	expect(aop.flow).toEqual(featured.flow);
	for (const spot of spots) expect(spot.diagram.nodes.length, spot.id).toBeGreaterThan(3);
});

test('achievements and attributes come from the résumé', () => {
	expect(feats.filter((feat) => feat.icon === 'cap')).toHaveLength(degrees.length);
	expect(feats.filter((feat) => feat.spot).map((feat) => feat.title)).toEqual(spots.filter((spot) => spot.figure).map((spot) => spot.figure));
	expect(attributes.every(({ value }) => value && value !== 'undefined')).toBe(true);
});
