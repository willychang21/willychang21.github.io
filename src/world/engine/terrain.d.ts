export const STOPS: { code: string; x: number; z: number; ox: number; oz: number }[];
export const PLACES: { city: string; name: string; at: [number, number]; to: [number, number]; up?: number }[];
export const SPOTS: { id: string; place: number }[];
/** The map is 2 × HALF metres across, centred on (CX, CZ). */
export const HALF: number;
export const CX: number;
export const CZ: number;
