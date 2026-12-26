// The part of the engine that the page uses. The engine itself is plain JavaScript.
export interface WorldState {
	/** Where Willy is pushed: left, right, up (ahead) and down, each from 0 to 1. */
	k: Partial<Record<'l' | 'r' | 'u' | 'd', number>>;
	/** The tour: Willy flies from city to city until a visitor takes over. */
	auto: boolean;
	/** Seconds until the tour moves on. */
	wait: number;
	/** The stop that Willy is heading for, and the one the camera is looking at. */
	goal: number | null;
	see: number | null;
	launch: number;
	/** A city's card is open. On phones it covers the lower half, so the camera lifts Willy above it. */
	card?: boolean;
	/** Where the camera is: angle around Willy, and height above him. */
	cy: number;
	cp: number;
	/** Seconds until each skill can be used again. */
	ready: number[];
	/** How many critters the skills have sent off. */
	tally: number;
	yaw: number;
	air: number;
	/** Ids of the projects whose star has been opened: those turn from gold to blue. */
	found: string[];
	/** The character screen in place of the island: Willy under the night sky, or the sky alone. */
	show?: 'hero' | 'stars' | null;
	/** How far Willy is turned there, in radians. */
	turn?: number;
	/** Willy's position on the island, in metres. */
	p: { x: number; y: number; z: number };
}

export interface World {
	S: WorldState;
	step(dt: number): void;
	/** Draws a frame, and moves the city labels (one child of `labels` per stop) over their landmarks. */
	draw(dt: number, labels?: HTMLElement | null): void;
	jump(): void;
	/** Puts Willy down at a place, by its index in PLACES. */
	teleport(place: number): void;
	/** Uses a skill, by its index in COOLDOWN. False while it recharges. */
	cast(skill: number): boolean;
	/** What a visitor can walk up to: the guide first (no id), then a star for each project. */
	spots: { id: string | null; x: number; y: number; z: number }[];
	/** The whole island from above, north up. */
	chart: HTMLCanvasElement;
	/** Sends Willy to a stop, by its index in STOPS. */
	go(stop: number): void;
	standing(held: number): number;
	/** Frees the GPU. The canvas cannot be used again. */
	end(): void;
}

export function makeWorld(options: {
	canvas: HTMLCanvasElement;
	map?: HTMLCanvasElement | null;
	/** No swaying grass, drifting clouds or tour; the world moves only when the visitor does. */
	still?: boolean;
	/** Smaller shadows and thinner grass, for phones. */
	lite?: boolean;
	model: ArrayBuffer;
	skin: HTMLImageElement;
	signs: HTMLImageElement;
	signal?: AbortSignal;
}): Promise<World>;
