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
	/** Willy's energy, and how much he can have. */
	hp: number;
	max: number;
	/** Seconds in which nothing can hurt him. */
	safe?: number;
	/** Where a click sent him, and the critter he is after. */
	to: { x: number; z: number } | null;
	foe: Critter | null;
	/** The critter he has his eyes on: every shot and skill goes to it first. */
	lock?: Critter | null;
	/** Seconds in which the visitor turns the camera by hand. */
	hand?: number;
	/** The mouse is his to look with, so the camera does not turn by itself. */
	mouse?: boolean;
	/** Plays a sound from a place on the island, by its name in assets/sound/effects.json. */
	sound?: (name: string, x: number, y: number, z: number, loud?: number) => void;
	/** How fast he goes, in metres a second, and how far the wing is open, 0 to 1. */
	sp: number;
	fly: number;
	/** The critter under the pointer: its life bar shows. */
	over?: Critter | null;
	/** Seconds left on his knees, once he has no energy. */
	out?: number;
	/** Critters are after him. */
	fight?: boolean;
	/** Sprinting. */
	run: boolean;
	/** The camera's distance, as a share of the usual one. */
	near?: number;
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

export interface Critter {
	name: string;
	lv: number;
	hp: number;
	max: number;
	/** Seconds until it is back, once beaten. */
	gone: number;
	p: { x: number; y: number; z: number };
}

export interface World {
	S: WorldState;
	step(dt: number): void;
	/** Draws a frame, moves the city labels (one child of `labels` per stop) over their landmarks, and writes the fight's numbers and life bars into `notes`. */
	draw(dt: number, labels?: HTMLElement | null, notes?: HTMLElement | null): void;
	jump(): void;
	/** One shot of the bow, at the nearest critter, also on the run. Four in a row make a combo. */
	attack(): boolean;
	/** Looks for the next critter, walks up to it and keeps it in sight. False if there is none about. */
	seek(): boolean;
	/** Goes after a critter and shoots until it is beaten. */
	chase(foe: Critter): void;
	/** Turns to somebody at (x, z) and greets them, or reaches for a star. */
	meet(x: number, z: number, how: 'greet' | 'reach'): void;
	/** The name of the dozing critter beside him, and a hand held out to it: it wakes a friend. */
	tame(): string | null;
	pat(): boolean;
	/** A quick step in which nothing can touch him. */
	dash(): void;
	/** Sends Willy to a point on the ground, to `near` metres from it. */
	walk(x: number, z: number, near?: number): void;
	/** What lies under a point of the picture, from -1 to 1 each way, y up. */
	pick(x: number, y: number): { foe?: Critter; spot?: { id: string | null; x: number; z: number }; ground?: { x: number; z: number } } | null;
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
	/** Whether the graphics card has finished what it was given to draw. */
	settled(): boolean;
	/** Frees the GPU. The canvas cannot be used again. */
	end(): void;
}

export function makeWorld(options: {
	canvas: HTMLCanvasElement;
	map?: HTMLCanvasElement | null;
	/** No swaying grass, drifting clouds or tour; the world moves only when the visitor does. */
	still?: boolean;
	/** Told how much of the building is done, 0 to 1. */
	progress?: (done: number) => void;
	/** Smaller shadows and thinner grass, for phones. */
	lite?: boolean;
	model: ArrayBuffer;
	skin: HTMLImageElement;
	signs: HTMLImageElement;
	/** The model of a kind of critter, by name. Asked for when Willy first comes near one. */
	beast: (name: string) => Promise<ArrayBuffer>;
	signal?: AbortSignal;
}): Promise<World>;
