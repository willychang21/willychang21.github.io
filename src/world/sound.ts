import type { WorldState } from './engine/world.js';
import { STOPS } from './engine/terrain.js';
import effectsUrl from './assets/sound/effects.mp3';
import takes from './assets/sound/effects.json';

const tracks = import.meta.glob<string>('./assets/sound/???*.mp3', { query: '?url', import: 'default', eager: true });
const track = (name: string) => tracks[`./assets/sound/${name}.mp3`]!;

export type EffectName = keyof typeof takes;
export interface SoundSettings {
	on: boolean;
	/** How loud, 0 to 1. */
	music: number;
	effects: number;
}

const KEY = 'island-sound';
export const DEFAULTS: SoundSettings = { on: true, music: 0.6, effects: 0.8 };

export function readSettings(): SoundSettings {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}');
		const share = (v: unknown, or: number) => (typeof v === 'number' && v >= 0 && v <= 1 ? v : or);
		return { on: typeof saved.on === 'boolean' ? saved.on : DEFAULTS.on, music: share(saved.music, DEFAULTS.music), effects: share(saved.effects, DEFAULTS.effects) };
	} catch {
		return DEFAULTS;
	}
}
export function saveSettings(settings: SoundSettings) {
	try {
		localStorage.setItem(KEY, JSON.stringify(settings));
	} catch {
		// Private windows may refuse; the choice lasts for this visit.
	}
}

/** Seconds of the loop that a track repeats before its beginning and after its end (scripts/sound/music.py). */
const LAP = 0.4;
/** Where the click is that every decoder's delay is measured by (scripts/sound/effects.py). */
const CLICK = 0.05;
/** Metres: sounds are at their loudest up to here, and gone at the second. */
const NEAR = 6,
	GONE = 45;
/** How many metres nearer another city must be before its music takes over. */
const SWITCH = 12;

/** The city whose music belongs to a place: the nearest, but the last one keeps it near the border. */
export function cityAt(x: number, z: number, last: string | null): string {
	const far = (s: { x: number; z: number }) => Math.hypot(s.x - x, s.z - z);
	const nearest = STOPS.reduce((a, b) => (far(b) < far(a) ? b : a));
	const held = STOPS.find((s) => s.code === last);
	return held && far(held) - far(nearest) < SWITCH ? held.code : nearest.code;
}

/** How loud something is, 0 to 1, and from which side it comes, -1 to 1, for somebody at `me` who looks along the camera's angle `cy`. */
export function heard(me: { x: number; z: number }, cy: number, x: number, z: number) {
	const dx = x - me.x,
		dz = z - me.z,
		d = Math.hypot(dx, dz);
	const loud = d >= GONE ? 0 : d <= NEAR ? 1 : (NEAR / d) * (1 - ((d - NEAR) / (GONE - NEAR)) ** 2);
	// The camera is behind him at `cy`, so its right is (cos, -sin).
	const side = d < 0.5 ? 0 : (dx * Math.cos(cy) - dz * Math.sin(cy)) / Math.max(d, NEAR / 2);
	return { loud, side: Math.max(-1, Math.min(1, side)) * 0.8 };
}

interface Player {
	code: string;
	out: GainNode;
	fight: GainNode;
	sources: AudioBufferSourceNode[];
}

export type Sound = ReturnType<typeof makeSound>;

/** The island's sound. Browsers allow none before the visitor has pressed something: `wake` is for that moment, and only then is anything fetched. */
export function makeSound(first: SoundSettings) {
	let settings = first;
	let ctx: AudioContext | null = null;
	let music: GainNode, effects: GainNode, soft: GainNode;
	let buffer: AudioBuffer | null = null,
		shift = 0;
	let asked = false,
		ended = false;
	let city: string | null = null,
		playing: Player | null = null,
		wanted: string | null = null;
	let glide: { gain: GainNode; source: AudioBufferSourceNode } | null = null;
	const last = new Map<string, { at: number; take: number }>();
	const kept = new Map<string, Promise<[AudioBuffer, AudioBuffer]>>();

	const load = async (url: string) => {
		const response = await fetch(url);
		if (!response.ok) throw new Error(`sound: ${response.status}`);
		return ctx!.decodeAudioData(await response.arrayBuffer());
	};
	const to = (gain: GainNode, value: number, secs: number) => {
		if (!ctx) return;
		gain.gain.cancelScheduledValues(ctx.currentTime);
		gain.gain.setTargetAtTime(value, ctx.currentTime, secs / 3);
	};
	const levels = () => {
		if (!ctx) return;
		to(music, settings.music ** 1.5, 0.3);
		to(effects, settings.effects ** 1.5, 0.1);
	};
	/** Fetches the effects, once, after the visitor's first press and only if sound is wanted. */
	const fetchEffects = async () => {
		if (asked) return;
		asked = true;
		try {
			const sheet = await load(effectsUrl);
			const data = sheet.getChannelData(0);
			let k = 0;
			while (k < sheet.sampleRate * 0.12 && Math.abs(data[k]!) < 0.2) k++;
			shift = k < sheet.sampleRate * 0.12 ? k / sheet.sampleRate - CLICK : 0;
			buffer = sheet;
		} catch {
			// No connection: another press tries again.
			asked = false;
		}
	};
	const wake = () => {
		if (ended || !settings.on || typeof AudioContext === 'undefined') return;
		if (!ctx) {
			ctx = new AudioContext();
			// Many blows at once are held together rather than cut off.
			const limit = new DynamicsCompressorNode(ctx, { threshold: -10, knee: 8, ratio: 8, attack: 0.003, release: 0.2 });
			limit.connect(ctx.destination);
			music = new GainNode(ctx, { gain: 0 });
			soft = new GainNode(ctx, { gain: 1 });
			effects = new GainNode(ctx, { gain: 0 });
			music.connect(soft).connect(limit);
			effects.connect(limit);
			levels();
		}
		if (ctx.state === 'suspended' && !document.hidden) void ctx.resume().catch(() => {});
		void fetchEffects();
	};

	const start = (name: string, loud: number, side: number) => {
		if (!ctx || !buffer || ctx.state !== 'running' || !settings.on || !(loud > 0.015)) return;
		const all = takes[name as EffectName];
		if (!all) return;
		const now = ctx.currentTime,
			before = last.get(name);
		// The same thing many times in an instant is one sound.
		if (before && now - before.at < 0.045) return;
		const take = before && all.length > 1 ? (before.take + 1 + Math.floor(Math.random() * (all.length - 1))) % all.length : 0;
		last.set(name, { at: now, take });
		const [from, secs] = all[take]! as [number, number];
		const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: name.startsWith('ui-') ? 1 : 0.95 + Math.random() * 0.1 });
		const gain = new GainNode(ctx, { gain: loud });
		source.connect(gain);
		if (side) gain.connect(new StereoPannerNode(ctx, { pan: side })).connect(effects);
		else gain.connect(effects);
		source.start(now, Math.max(0, from + shift), secs);
		source.onended = () => gain.disconnect();
	};

	const stop = (player: Player, secs: number) => {
		to(player.out, 0, secs);
		player.sources.forEach((s) => s.stop(ctx!.currentTime + secs * 2));
	};
	const change = async (code: string) => {
		wanted = code;
		try {
			// Decoded music is large, so only the last two pieces are kept.
			let pair = kept.get(code);
			if (!pair) pair = Promise.all([load(track(code)), load(track(`${code}-fight`))]);
			kept.delete(code);
			kept.set(code, pair);
			if (kept.size > 2) kept.delete(kept.keys().next().value!);
			const buffers = await pair;
			if (wanted !== code || ended || !ctx) return;
			if (playing) stop(playing, 2.5);
			const out = new GainNode(ctx, { gain: 0 }),
				fight = new GainNode(ctx, { gain: 0 });
			out.connect(music);
			fight.connect(out);
			const at = ctx.currentTime + 0.05;
			// A track repeats itself round its loop, so what a decoder adds in front does no harm.
			const sources = buffers.map((piece, i) => {
				const source = new AudioBufferSourceNode(ctx!, { buffer: piece, loop: true, loopStart: LAP, loopEnd: LAP + LOOPS[code]![i]! });
				source.connect(i ? fight : out);
				source.start(at, LAP);
				return source;
			});
			sources[0]!.onended = () => out.disconnect();
			playing = { code, out, fight, sources };
			to(out, 1, 2.5);
			fighting = false;
		} catch {
			kept.delete(code);
			// tried again by the next frame that asks
			setTimeout(() => wanted === code && playing?.code !== code && (wanted = null), 5000);
		}
	};
	let fighting = false,
		calm = 0,
		held = false,
		stay = 0;

	return {
		wake,
		/** A sound of the page itself. */
		ui: (name: EffectName, loud = 1) => start(name, loud, 0),
		/** A sound from a place on the island, as `S` hears it. */
		at: (S: WorldState, name: string, x: number, z: number, loud = 1) => {
			const { loud: far, side } = heard(S.p, S.cy, x, z);
			start(name, far * loud, side);
		},
		/** Once a frame: which city's music plays, whether there is a fight, and the wind under the glider. */
		frame: (S: WorldState, dt: number) => {
			if (!ctx || !settings.on || ctx.state !== 'running') return;
			const here = cityAt(S.p.x, S.p.z, city);
			// Flying past a city does not start its music.
			stay = here === city ? 0 : stay + dt;
			if (city === null || stay > 1.5) {
				city = here;
				stay = 0;
			}
			if (wanted !== city) void change(city);
			if (playing) {
				calm = S.fight ? 0 : calm + dt;
				const now = Boolean(S.fight) || (fighting && calm < 2.5);
				if (now !== fighting) to(playing.fight, now ? 0.95 : 0, now ? 0.6 : 3);
				fighting = now;
			}
			if (buffer && !glide) {
				const [from, secs] = takes['wind-loop'][0]! as [number, number];
				const gain = new GainNode(ctx, { gain: 0 });
				const source = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: from + shift, loopEnd: from + shift + secs });
				source.connect(gain).connect(effects);
				source.start(0, from + shift);
				glide = { gain, source };
			}
			if (glide) {
				const wind = S.fly ? 0.25 + Math.min(1, S.sp / 26) * 0.75 : 0;
				to(glide.gain, wind, 0.6);
				glide.source.playbackRate.value = 0.85 + Math.min(1, S.sp / 26) * 0.5;
			}
		},
		/** A screen is open or the island is paused: the music goes on, more quietly, and nothing else sounds. */
		hold: (on: boolean) => {
			if (on === held || !ctx) return;
			held = on;
			to(soft, on ? 0.5 : 1, 0.5);
			if (on && glide) to(glide.gain, 0, 0.3);
		},
		set: (next: SoundSettings) => {
			settings = next;
			if (next.on) {
				wake();
				levels();
			} else void ctx?.suspend().catch(() => {});
		},
		/** Another window is in front: silence. */
		hide: (hidden: boolean) => {
			if (hidden) void ctx?.suspend().catch(() => {});
			else if (settings.on) void ctx?.resume().catch(() => {});
		},
		end: () => {
			ended = true;
			void ctx?.close().catch(() => {});
			ctx = null;
		}
	};
}

/** Seconds of each loop, the piece and its fight, as scripts/sound/music.py plays them: bars × beats × 60 / tempo. */
export const LOOPS: Record<string, [number, number]> = {
	TPE: [(28 * 4 * 60) / 80, (4 * 4 * 60) / 80],
	SEA: [(24 * 4 * 60) / 72, (4 * 4 * 60) / 72],
	CMI: [(48 * 3 * 60) / 108, (8 * 3 * 60) / 108],
	SJC: [(36 * 4 * 60) / 100, (4 * 4 * 60) / 100]
};
