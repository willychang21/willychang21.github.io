import { route, type StopRecord } from '../content/route';

export interface City {
	code: string;
	name: string;
	years: string;
	note?: string;
	records: StopRecord[];
}

/**
 * The route by city, for the island: a city lived in twice stands on it once. The latest
 * stay comes first. The order is the engine's STOPS (engine/terrain.js).
 */
export const cities: City[] = [...new Set(route.map((stop) => stop.station.code))].map((code) => {
	const stays = route.filter((stop) => stop.station.code === code).toReversed();
	return {
		code,
		name: stays[0]!.station.city,
		years: stays.map((stop) => stop.years).toReversed().join(', '),
		note: stays.find((stop) => stop.note)?.note,
		records: stays.flatMap((stop) => stop.records)
	};
});
