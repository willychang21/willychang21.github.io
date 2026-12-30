import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { profile } from '../content/profile';
import posterTall from './assets/poster-tall.webp';
import posterWide from './assets/poster-wide.webp';
import { cities } from './cities';
import { Kind, Landmark, Mouse, Shot, Skill, Wings } from './Glyph';
import { PLACES } from './engine/terrain.js';
import type { World, WorldState } from './engine/world.js';
import { guide, spotOf, spots, type Spot } from './game';
import { Icon, type IconName } from './Icons';
import styles from './Island.module.css';
import { Joystick } from './Joystick';
import { loadWorld } from './load';
import { Loader } from './Loader';
import { MapView } from './MapView';
import { Character, type Tab } from './screens/Character';
import { Controls } from './screens/Controls';
import { Feats } from './screens/Feats';
import { Menu, type Screen } from './screens/Menu';
import { Quests } from './screens/Quests';
import { SpotPanel } from './screens/SpotPanel';
import { Talk } from './screens/Talk';
import { Sound } from './screens/Sound';
import { powers } from './skills';
import { makeSound, readSettings, saveSettings, type Sound as Player, type SoundSettings } from './sound';
import { detectSupport, type Support } from './support';
import { useProgress } from './useProgress';

type Key = keyof WorldState['k'];
const KEYS: Record<string, Key> = {
	KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd',
	ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd'
};
const LABEL =
	'Willy on a grassy hill above an island. Taipei 101, the Space Needle, Foellinger Auditorium and the TikTok office stand in the distance. W, A, S and D run, the mouse looks around once it has clicked the island, Shift sprints, Space jumps, Space again opens a paper glider, Tab finds a critter, the left button attacks, E, R, T and Q use his skills, F talks to what is close, M opens the map and Escape the menu.';
/** What the skills' buttons do not say, with the cursor free and with the mouse looking around. The rest is in the Controls screen. */
const HINTS: Record<'free' | 'taken', [ReactNode, string][]> = {
	free: [
		['W A S D', 'move'],
		[<Mouse key="m" part="left" />, 'click to look with the mouse and attack'],
		['M', 'map'],
		['Esc', 'menu']
	],
	taken: [
		['W A S D', 'move'],
		[<Mouse key="m" part="none" />, 'look'],
		['Alt', 'hold for the cursor'],
		['M', 'map'],
		['Esc', 'menu']
	]
};
/** How close Willy has to be, in metres, to open a star or talk, and to have reached a place. */
const REACH = 4.5,
	ARRIVED = 26;
/** The screens with an icon of their own at the top right. */
const ROW: [Screen, IconName, string, string][] = [
	['character', 'character', 'Character', 'C'],
	['quests', 'quests', 'Quests', 'J'],
	['talents', 'talents', 'Talents', 'K'],
	['feats', 'feats', 'Achievements', 'L'],
	['talk', 'chat', 'Contact', 'O']
];

/** What a link's fragment opens: a project, a job, the degrees, or a whole screen. */
function named(hash: string): { screen?: Screen; spot?: Spot; job?: string } {
	const [, kind, id] = /^#(role|degree|project)-(.+)$/.exec(hash) ?? [];
	if (kind === 'project') return { spot: spots.find((spot) => spot.id === id) };
	if (kind === 'role') return { screen: 'quests', job: id };
	if (kind === 'degree') return { screen: 'feats' };
	const screens: Record<string, Screen> = { '#work': 'quests', '#experience': 'quests', '#toolkit': 'talents', '#contact': 'talk' };
	return { screen: screens[hash] };
}

/**
 * The whole site: an island with a landmark for each city Willy has lived in. He tours it by
 * himself until a visitor takes the controls. Everything about him is in the game's screens,
 * which also open over a still picture where the island cannot be drawn.
 */
export function Island() {
	const [support] = useState(detectSupport);
	return <Stage support={support} />;
}

function Stage({ support }: { support: Support }) {
	const [wanted, setWanted] = useState(support === 'play');
	const [phase, setPhase] = useState<'poster' | 'loading' | 'ready' | 'failed'>(support === 'none' ? 'failed' : 'poster');
	/** A link to a job or a project opens it. */
	const [link] = useState(() => named(location.hash));
	const [paused, setPaused] = useState(false);
	const [open, setOpen] = useState(-1);
	/** Where Willy is, or is heading: the lit slot. And whether he is still on the way there. */
	const [target, setTarget] = useState(-1);
	const [flying, setFlying] = useState(false);
	const [played, setPlayed] = useState(false);
	/** The screen over the island, which stands still meanwhile, and a project opened on top of it. */
	const [screen, setScreen] = useState<Screen | null>(link.screen === 'talents' ? 'character' : (link.screen ?? null));
	const [job, setJob] = useState(link.job);
	const [spot, setSpot] = useState<Spot | null>(link.spot ?? null);
	const [tab, setTab] = useState<Tab>(link.screen === 'talents' ? 'talents' : 'attributes');
	/** How much of the island is there, 0 to 1. */
	const [built, setBuilt] = useState(0);
	const [engine, setEngine] = useState<World | null>(null);
	/** What Willy could open here: a project's id, the guide, or nothing. */
	const [near, setNear] = useState<string | null>(null);
	/** A dozing critter that Willy could make friends with. */
	const [sleeper, setSleeper] = useState<string | null>(null);
	const [progress, add] = useProgress();
	/** Between two places: the screen is covered while Willy moves. */
	const [warping, setWarping] = useState(false);
	/** The skill used last, and a count that makes its caption new each time. */
	const [used, setUsed] = useState<{ skill: number; times: number } | null>(null);
	const [tally, setTally] = useState(0);
	/** Out of energy: he wakes up at the nearest city. */
	const [down, setDown] = useState(false);

	const stage = useRef<HTMLDivElement>(null);
	const minimap = useRef<HTMLCanvasElement>(null);
	const slots = useRef<HTMLUListElement>(null);
	const labels = useRef<HTMLDivElement>(null);
	const notes = useRef<HTMLDivElement>(null);
	const energy = useRef<HTMLParagraphElement>(null);
	const distance = useRef<HTMLElement>(null);
	const world = useRef<World | null>(null);
	/** Fingers, or the mouse button, on the picture. */
	const fingers = useRef(new Map<number, [number, number]>());
	/** How far the pointer has gone since it was pressed: a short way is a click. */
	const moved = useRef(0);
	/** Where the mouse rests, for the cursor and the life bar of what is under it. */
	const hover = useRef<[number, number] | null>(null);
	/** What a click sent him to, to be opened when he gets there. */
	const bound = useRef<string | null>(null);
	const running = useRef(!link.screen && !link.spot);
	/** The stop whose card was shown last, so that a card closed by hand stays closed. */
	const held = useRef(-1);
	const seen = useRef(add);
	useEffect(() => {
		seen.current = add;
	});

	useEffect(() => {
		if (world.current) world.current.S.card = open >= 0;
	}, [open]);

	useEffect(() => {
		if (world.current) world.current.S.found = progress.found;
	}, [phase, progress.found]);
	useEffect(() => {
		if (world.current) world.current.S.show = spot ? null : screen === 'character' ? (tab === 'talents' ? 'stars' : 'hero') : null;
	}, [phase, screen, tab, spot]);

	const [settings, setSettings] = useState(readSettings);
	const player = useRef<Player | null>(null);
	useEffect(() => {
		const made = makeSound(readSettings());
		player.current = made;
		const wake = () => made.wake();
		const hide = () => made.hide(document.hidden);
		// Browsers allow sound only once the visitor has pressed something.
		addEventListener('pointerup', wake, true);
		addEventListener('keydown', wake, true);
		document.addEventListener('visibilitychange', hide);
		return () => {
			removeEventListener('pointerup', wake, true);
			removeEventListener('keydown', wake, true);
			document.removeEventListener('visibilitychange', hide);
			made.end();
			player.current = null;
		};
	}, []);
	const tune = (next: SoundSettings) => {
		setSettings(next);
		saveSettings(next);
		player.current?.set(next);
	};

	/** The visitor takes over: the tour ends, and a paused island moves again. */
	const take = () => {
		const w = world.current;
		if (!w) return null;
		Object.assign(w.S, { auto: false, goal: null, see: null, launch: 0 });
		bound.current = null;
		running.current = true;
		setPaused(false);
		setPlayed(true);
		return w;
	};
	/** The mouse looks around and its buttons fight, as in any such game, from a click on the island until Alt, Escape or a screen gives the cursor back. */
	const [taken, setTaken] = useState(false);
	const mouse = useRef({
		/** We gave the cursor back ourselves: it was not Escape. */
		let: false,
		/** Whether the mouse is to look around again when the screens are closed. */
		back: false,
		/** The browser does not lend it: then a drag looks around, and clicks walk and attack. */
		never: false,
		once: false,
		/** Asked for again before it was wholly given back. */
		again: false,
		alt: false,
		firing: false
	});
	const grab = () => {
		// The browser reports a little later that the mouse was given back. Asked for before that, it would look like Escape.
		if (mouse.current.let) {
			mouse.current.again = true;
			return;
		}
		// A refusal is reported by an event as well.
		try {
			void Promise.resolve(stage.current?.requestPointerLock()).catch(() => {});
		} catch {
			mouse.current.never = true;
		}
	};
	const letGo = () => {
		mouse.current.again = false;
		if (document.pointerLockElement !== stage.current || !stage.current) return;
		mouse.current.let = true;
		document.exitPointerLock();
	};
	const press = (key: Key, down: boolean) => {
		if (down) take();
		if (world.current) world.current.S.k[key] = down ? 1 : 0;
	};
	const jump = () => {
		const w = world.current;
		if (!w) return;
		// Jumping on the way to a city does not cancel the flight.
		const { goal } = w.S;
		take();
		w.S.goal = goal;
		w.jump();
	};
	const fly = (stop: number) => {
		const w = take();
		// Without the island, the city's card is all there is to show.
		if (!w) return setOpen(stop);
		if (held.current === stop) held.current = -1;
		setOpen(-1);
		w.go(stop);
	};

	const attack = () => {
		const w = take();
		if (!w) return;
		w.S.to = null;
		w.attack();
	};
	/** Tab, or the round sight on a phone: the next critter. */
	const seek = () => take()?.seek();
	const sprint = (on: boolean) => {
		const w = world.current;
		if (!w) return;
		w.S.run = on;
		if (!on || w.S.goal !== null || w.S.air) return;
		take();
		w.dash();
	};
	/** A click on the picture, with either button: at a critter, at something to open, or at the ground to walk to. */
	const click = (x: number, y: number) => {
		const hit = world.current?.pick(...spotOn(x, y));
		const w = take();
		if (!w) return;
		if (hit?.foe) w.chase(hit.foe);
		else if (hit?.spot) {
			w.walk(hit.spot.x, hit.spot.z, 2.8);
			bound.current = hit.spot.id ?? 'guide';
		} else if (hit?.ground) w.walk(hit.ground.x, hit.ground.z);
		else attack();
	};
	/** A point of the window as the engine counts them: -1 to 1, y up. */
	const spotOn = (x: number, y: number): [number, number] => {
		const box = stage.current!.getBoundingClientRect();
		return [((x - box.left) / box.width) * 2 - 1, 1 - ((y - box.top) / box.height) * 2];
	};

	const cast = (skill: number) => {
		if (!world.current) return;
		const { goal, see, auto } = world.current.S;
		const w = take()!;
		if (w.cast(skill)) setUsed((last) => ({ skill, times: (last?.times ?? 0) + 1 }));
		// The first three do not keep him from going on to a city, and a card stays open.
		else {
			Object.assign(w.S, { goal, see, auto });
			player.current?.ui('ui-no');
		}
		if (skill < 3) Object.assign(w.S, { goal, see });
	};
	const show = (next: Screen) => {
		if (next === 'map' && !world.current) return;
		if (world.current) Object.assign(world.current.S, { k: {}, turn: 0, run: false });
		setJob(undefined);
		running.current = false;
		player.current?.ui('ui-open');
		setTab(next === 'talents' ? 'talents' : 'attributes');
		setScreen(next === 'talents' ? 'character' : next);
	};
	const hide = () => {
		player.current?.ui('ui-close');
		running.current = !paused;
		setScreen(null);
		setSpot(null);
	};
	const visit = (to: Spot) => {
		if (world.current) Object.assign(world.current.S, { k: {}, run: false });
		running.current = false;
		player.current?.ui(progress.found.includes(to.id) ? 'ui-open' : 'star');
		add('found', to.id);
		setSpot(to);
	};
	/** Opens what Willy stands beside. */
	const meet = (what = near) => {
		if (!what) return void world.current?.pat();
		const beside = world.current?.spots.find((s) => (s.id ?? 'guide') === what);
		if (beside) world.current!.meet(beside.x, beside.z, what === 'guide' ? 'greet' : 'reach');
		if (what === 'guide') show('talk');
		else if (what) visit(spotOf(what));
	};
	/** Opens a job, a degree or a project by its record's href, which is also a link to it. */
	const openRecord = (href: string) => {
		const to = named(href);
		if (to.spot) return visit(to.spot);
		if (to.screen) show(to.screen);
		setJob(to.job);
	};
	const teleport = (place: number) => {
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		setScreen(null);
		setSpot(null);
		setOpen(-1);
		setWarping(!still);
		setTimeout(
			() => {
				const w = take();
				held.current = -1;
				w?.teleport(place);
				setTimeout(() => setWarping(false), 350);
			},
			still ? 0 : 320
		);
	};

	const revive = () => {
		if (down) return;
		setDown(true);
		running.current = false;
		setTimeout(() => {
			const w = world.current;
			if (!w) return;
			const { p } = w.S;
			const from = PLACES.slice(0, 4).map(({ to }) => Math.hypot(to[0] - p.x, to[1] - p.z));
			held.current = -1;
			take();
			w.teleport(from.indexOf(Math.min(...from)));
			Object.assign(w.S, { hp: w.S.max, safe: 3 });
			setDown(false);
		}, 1900);
	};
	const fallen = useRef(revive);
	const meeting = useRef(meet);
	useEffect(() => {
		fallen.current = revive;
		meeting.current = meet;
	});

	useEffect(() => {
		if (!wanted) return;
		const host = stage.current!;
		const stop = new AbortController();
		const { signal } = stop;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		// A canvas whose context was given up cannot be drawn on again, so each start gets its own.
		const canvas = document.createElement('canvas');
		canvas.tabIndex = 0;
		canvas.setAttribute('role', 'img');
		canvas.setAttribute('aria-label', LABEL);
		const charging: boolean[] = [];
		let frame = 0,
			frames = 0;

		const fail = (error: unknown) => {
			if (signal.aborted) return;
			console.warn('The island could not start.', error);
			end();
			setPhase('failed');
		};
		const start = async () => {
			setPhase('loading');
			host.append(canvas);
			canvas.addEventListener('webglcontextlost', () => fail('The graphics context was lost.'), { signal });
			try {
				const made = await loadWorld({ canvas, map: minimap.current, still, lite: matchMedia('(pointer: coarse)').matches, signal, progress: setBuilt });
				if (signal.aborted) return made.end();
				made.S.sound = (name, x, _y, z, loud) => player.current?.at(made.S, name, x, z, loud);
				world.current = made;
				setEngine(made);
			} catch (error) {
				return fail(error);
			}
			let last = performance.now();
			let shown = false;
			/** The first picture is with the graphics card. The loading screen stays until it is done, or it would lift on an island that does not answer. */
			let first = false;
			const loop = (now: number) => {
				frame = requestAnimationFrame(loop);
				const dt = Math.min(0.05, (now - last) / 1000);
				last = now;
				const w = world.current;
				if (!w) return;
				if (first) {
					if (!w.settled()) return;
					first = false;
					shown = true;
					return setPhase('ready');
				}
				player.current?.hold(shown && !running.current);
				// The character screen is drawn while the island stands still.
				if (shown && w.S.show) return w.draw(dt);
				if (shown && !running.current) return;
				if (mouse.current.firing) w.attack();
				w.step(dt);
				player.current?.frame(w.S, dt);
				w.draw(dt, labels.current, notes.current);
				if (!shown) {
					first = true;
					return;
				}
				const at = w.standing(held.current);
				if (at !== held.current) {
					setOpen((held.current = at));
					if (at >= 0) player.current?.ui('city');
				}
				setTally(w.S.tally);
				const { p, hp, max } = w.S;
				if (energy.current) {
					energy.current.style.setProperty('--full', String(hp / max));
					energy.current.lastElementChild!.textContent = `${Math.round(hp)} / ${max}`;
				}
				// once he has sunk to his knees
				if (hp <= 0 && (w.S.out ?? 0) < 1.2) fallen.current();
				const close = w.S.air ? undefined : w.spots.find((s) => Math.hypot(s.x - p.x, s.z - p.z) < REACH);
				const beside = close ? (close.id ?? 'guide') : null;
				setNear(beside);
				setSleeper(close ? null : w.tame());
				if (bound.current && !w.S.to) {
					if (bound.current === beside) meeting.current(beside);
					bound.current = null;
				}
				// What the mouse is over: looked up a few times a second.
				if (frames++ % 6 === 0) {
					const under = hover.current && !fingers.current.size ? w.pick(...hover.current) : null;
					w.S.over = under?.foe ?? null;
					host.dataset.over = under ? Object.keys(under)[0] : '';
				}
				PLACES.forEach(({ name, at, to }) => {
					if (Math.hypot(at[0] - p.x, at[1] - p.z) < ARRIVED || Math.hypot(to[0] - p.x, to[1] - p.z) < ARRIVED / 2) seen.current('seen', name);
				});
				// The dark part of each skill's button shrinks as it recharges.
				w.S.ready.forEach((secs, i) => {
					if (charging[i] && !secs) player.current?.ui('ready');
					charging[i] = secs > 0;
					const slot = slots.current?.children[i]?.firstElementChild as HTMLElement | undefined;
					if (!slot) return;
					slot.style.setProperty('--wait', String(secs / powers[i]!.secs));
					slot.querySelector('i')!.textContent = secs > 0 ? secs.toFixed(1) : '';
				});
				const { goal } = w.S;
				setTarget(goal ?? at);
				setFlying(goal !== null);
				// The engine has just written the distance on the waypoint; the quest line repeats it.
				if (goal !== null && distance.current)
					distance.current.textContent = labels.current?.children[goal]?.querySelector('i')?.textContent ?? '';
			};
			frame = requestAnimationFrame(loop);
		};
		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			const { S } = world.current ?? {};
			if (S) S.near = Math.max(0.55, Math.min(2.4, (S.near ?? 1) * Math.exp(e.deltaY * 0.0012)));
		};
		host.addEventListener('wheel', onWheel, { passive: false, signal });
		void start();

		function end() {
			stop.abort();
			cancelAnimationFrame(frame);
			world.current?.end();
			world.current = null;
			setEngine(null);
			canvas.remove();
		}
		return end;
	}, [wanted]);

	const toggle = () => {
		if (!world.current) return;
		running.current = paused;
		setPaused(!paused);
	};

	const act = (code: string) => {
		if (code === 'KeyP') toggle();
		else if (code === 'KeyM') show('map');
		else if (code === 'Escape') show('menu');
		else if (code === 'KeyF') meet();
		else if (code === 'KeyN') tune({ ...settings, on: !settings.on });
		else if (code === 'Tab') seek();
		else if (code === 'Space') jump();
		else if (code === 'Enter') attack();
		else if (code.startsWith('Shift')) sprint(true);
		else if (/^Digit[1-4]$/.test(code)) fly(Number(code.at(-1)) - 1);
		else if (powers.some(({ key }) => code === `Key${key}`)) cast(powers.findIndex(({ key }) => code === `Key${key}`));
		else if (ROW.some(([, , , key]) => code === `Key${key}`)) show(ROW.find(([, , , key]) => code === `Key${key}`)![0]);
		else if (KEYS[code]) press(KEYS[code], true);
	};
	const button = (which: number, down: boolean) => {
		if (which === 0) {
			if (down) attack();
			mouse.current.firing = down;
		} else if (which === 2) sprint(down);
		else if (which === 1 && down) seek();
	};
	const keys = useRef({ act, press, sprint, openRecord, show, grab, letGo, button });
	useEffect(() => {
		keys.current = { act, press, sprint, openRecord, show, grab, letGo, button };
	});
	useEffect(() => {
		const down = (e: globalThis.KeyboardEvent) => {
			const on = e.target as Element;
			if (e.key === 'Alt') {
				// Held, it gives the cursor back. Left to the browser, it would open its menu bar.
				if (on.closest('dialog') || !document.pointerLockElement) return;
				e.preventDefault();
				mouse.current.alt = true;
				keys.current.letGo();
				return;
			}
			// A screen that is open handles its own keys, and a focused button its own Space and Enter.
			if (e.ctrlKey || e.metaKey || e.altKey || on.closest('dialog')) return;
			if (/^(Space|Enter)$/.test(e.code) && on.closest('button, a')) return;
			if (e.code === 'Tab') {
				// Tab aims while he is being played. Otherwise, from a button, and with Shift, it moves the focus as on any page.
				if (e.shiftKey || !running.current || !world.current || world.current.S.auto || !(on === document.body || on instanceof HTMLCanvasElement)) return;
				e.preventDefault();
			}
			// Escape would close the menu it has just opened, and the arrows and Space would scroll.
			if (KEYS[e.code] || /^(Space|Escape)$/.test(e.code)) e.preventDefault();
			if (!e.repeat || KEYS[e.code]) keys.current.act(e.code);
		};
		const up = (e: globalThis.KeyboardEvent) => {
			if (e.key === 'Alt' && mouse.current.alt) {
				e.preventDefault();
				mouse.current.alt = false;
				if (running.current) keys.current.grab();
			}
			if (KEYS[e.code]) keys.current.press(KEYS[e.code]!, false);
			else if (e.code.startsWith('Shift')) keys.current.sprint(false);
		};
		// A key let go in another window never reports it.
		const release = () => {
			if (world.current) Object.assign(world.current.S, { k: {}, run: false });
			mouse.current.alt = mouse.current.firing = false;
		};
		const follow = () => keys.current.openRecord(location.hash);
		addEventListener('keydown', down);
		addEventListener('keyup', up);
		addEventListener('blur', release);
		addEventListener('hashchange', follow);
		return () => {
			removeEventListener('keydown', down);
			removeEventListener('keyup', up);
			removeEventListener('blur', release);
			removeEventListener('hashchange', follow);
		};
	}, []);

	useEffect(() => {
		const host = stage.current!;
		const m = mouse.current;
		const ours = () => document.pointerLockElement === host;
		const change = () => {
			const on = ours();
			setTaken(on);
			if (world.current) world.current.S.mouse = on;
			if (on) {
				m.once = true;
				hover.current = null;
				fingers.current.clear();
				// asked for just before a screen opened
				if (!running.current) keys.current.letGo();
				return;
			}
			m.firing = false;
			keys.current.sprint(false);
			// The browser keeps Escape for itself here, so this is how it is noticed. Going to another window is not Escape.
			if (!m.let && running.current && document.hasFocus()) {
				m.back = true;
				keys.current.show('menu');
			}
			m.let = false;
			if (m.again) {
				m.again = false;
				if (running.current) keys.current.grab();
			}
		};
		const refused = () => {
			if (!m.once) m.never = true;
		};
		const move = (e: MouseEvent) => {
			const S = world.current?.S;
			if (!ours() || !S || !running.current) return;
			// Some browsers report a jump now and then.
			const [dx, dy] = [e.movementX, e.movementY].map((n) => Math.max(-150, Math.min(150, n))) as [number, number];
			if (!dx && !dy) return;
			Object.assign(S, { see: null, hand: 1.2 });
			S.cy -= dx * 0.0028;
			S.cp = Math.max(-0.12, Math.min(1.1, S.cp + dy * 0.0024));
		};
		const button = (e: MouseEvent) => {
			if (ours() && running.current) {
				e.preventDefault();
				keys.current.button(e.button, e.type === 'mousedown');
			}
		};
		document.addEventListener('pointerlockchange', change);
		document.addEventListener('pointerlockerror', refused);
		document.addEventListener('mousemove', move);
		host.addEventListener('mousedown', button);
		host.addEventListener('mouseup', button);
		return () => {
			document.removeEventListener('pointerlockchange', change);
			document.removeEventListener('pointerlockerror', refused);
			document.removeEventListener('mousemove', move);
			host.removeEventListener('mousedown', button);
			host.removeEventListener('mouseup', button);
			if (ours()) document.exitPointerLock();
		};
	}, []);
	/** A screen, or a pause, needs the cursor; afterwards the mouse looks around again. */
	const covered = screen !== null || spot !== null || paused || down;
	useEffect(() => {
		const m = mouse.current;
		if (covered) {
			if (document.pointerLockElement === stage.current) m.back = true;
			keys.current.letGo();
		} else if (m.back) {
			m.back = false;
			keys.current.grab();
		}
	}, [covered]);

	const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
		const w = world.current;
		if (!w || e.button === 1 || document.pointerLockElement) return;
		// Something to open that is close by is opened by a click. Any other click takes the mouse.
		if (e.pointerType === 'mouse' && !e.altKey && !mouse.current.never) {
			const to = w.pick(...spotOn(e.clientX, e.clientY))?.spot;
			if (!to || Math.hypot(to.x - w.S.p.x, to.z - w.S.p.z) > 30) {
				take();
				grab();
				return;
			}
		}
		e.currentTarget.setPointerCapture(e.pointerId);
		fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
		moved.current = fingers.current.size > 1 ? Infinity : 0;
	};
	const onPointerMove = (e: PointerEvent) => {
		const w = world.current;
		if (!w || document.pointerLockElement) return;
		if (e.pointerType === 'mouse') hover.current = spotOn(e.clientX, e.clientY);
		const from = fingers.current.get(e.pointerId);
		if (!from) return;
		const spread = () => {
			const [a, b] = [...fingers.current.values()];
			return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0;
		};
		const apart = spread();
		const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]];
		fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
		// Two fingers zoom.
		if (apart) {
			w.S.near = Math.max(0.55, Math.min(2.4, ((w.S.near ?? 1) * apart) / Math.max(1, spread())));
			return;
		}
		moved.current += Math.hypot(dx, dy);
		if (moved.current < 7) return;
		w.S.auto = false;
		w.S.see = null;
		w.S.hand = 2.5;
		w.S.cy -= dx * 0.005;
		w.S.cp = Math.max(-0.12, Math.min(1.1, w.S.cp + dy * 0.004));
	};
	const onPointerEnd = (e: PointerEvent) => {
		if (!fingers.current.delete(e.pointerId)) return;
		if (e.type === 'pointerup' && moved.current < 7) click(e.clientX, e.clientY);
	};

	const ready = phase === 'ready';
	const busy = screen !== null || spot !== null;
	const explored = (code?: string) => {
		const all = PLACES.filter((place) => !code || place.city === code);
		return all.filter((place) => progress.seen.includes(place.name)).length / all.length;
	};
	const city = cities[open];
	return (
		<section
			id="island"
			className={styles.island}
			aria-label="Willy’s island"
			data-phase={phase}
			data-busy={busy || undefined}
			data-covered={(wanted && !ready && phase !== 'failed') || undefined}
			// A click on a button leaves the keyboard with the game, so that Space goes on jumping.
			onMouseDown={(e) => {
				const on = e.target as Element;
				if (on.closest('button') && !on.closest('dialog')) e.preventDefault();
			}}
		>
			{/* Only where the island waits to be asked, or cannot be drawn. */}
			{(!wanted || phase === 'failed') && (
				<picture>
					<source media="(max-aspect-ratio: 1/1)" srcSet={posterTall} />
					<img src={posterWide} alt="" className={styles.poster} fetchPriority="high" />
				</picture>
			)}
			<div
				ref={stage}
				className={styles.stage}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerEnd}
				onPointerCancel={onPointerEnd}
				onPointerLeave={() => (hover.current = null)}
				onContextMenu={(e) => e.preventDefault()}
			/>
			<div ref={notes} className={styles.notes} aria-hidden="true" />

			{/* Waypoints over the landmarks, placed by the engine. The slots do the same and never
			    move, so these are for the pointer only. */}
			<div ref={labels} className={styles.waypoints} aria-hidden="true" hidden={!ready}>
				{cities.map(({ code }, i) => (
					<button key={code} type="button" tabIndex={-1} onClick={() => fly(i)}>
						<span className={styles.diamond}>
							<Landmark code={code} />
						</span>
						<i />
					</button>
				))}
			</div>

			<div className={styles.corner}>
				<button type="button" className={styles.bit} aria-label="Open the menu" title="Menu (Esc)" onClick={() => show('menu')}>
					<Icon name="bit" />
				</button>
				<button type="button" className={styles.map} aria-label="Open the map" title="Map (M)" onClick={() => show('map')} hidden={!ready}>
					<canvas ref={minimap} width={320} height={320} aria-hidden="true" />
					<b aria-hidden="true">N</b>
				</button>
				<div className={styles.quest}>
					<h1>
						<span className={styles.name}>{profile.name}</span>
						<span className="sr-only">, </span>
						<span>
							{profile.role} at {profile.employer}
						</span>
					</h1>
					{ready &&
						(flying && cities[target] ? (
							<p className={styles.objective}>
								Fly to {cities[target].name} <b ref={distance} />
							</p>
						) : (
							<p className={styles.objective}>
								Follow the gold stars{' '}
								<b>
									{progress.found.length}/{spots.length}
								</b>
							</p>
						))}
					{tally > 0 && (
						<p className={styles.tally}>
							Critters beaten <b>{tally}</b>
						</p>
					)}
				</div>
			</div>

			<nav className={styles.menu} aria-label="Screens">
				{ROW.map(([name, icon, label, key]) => (
					<button key={name} type="button" className={styles.icon} onClick={() => show(name)} aria-label={label} title={`${label} (${key})`}>
						<Icon name={icon} />
						<kbd aria-hidden="true">{key}</kbd>
					</button>
				))}
				<button
					type="button"
					className={styles.icon}
					onClick={() => tune({ ...settings, on: !settings.on })}
					aria-pressed={settings.on}
					aria-label="Sound"
					title={settings.on ? 'Sound off (N)' : 'Sound on (N)'}
				>
					<Icon name={settings.on ? 'sound' : 'muted'} />
					<kbd aria-hidden="true">N</kbd>
				</button>
				{ready && (
					<button type="button" className={styles.icon} onClick={toggle} aria-label={paused ? 'Play' : 'Pause'} title={paused ? 'Play (P)' : 'Pause (P)'}>
						<Icon name={paused ? 'play' : 'pause'} />
					</button>
				)}
			</nav>

			{(ready || phase === 'failed') && (
				<ul className={styles.party} aria-label={ready ? 'Fly to a city' : 'Cities'}>
					{cities.map(({ code, name }, i) => (
						<li key={code}>
							<button type="button" onClick={() => fly(i)} aria-current={i === target ? 'location' : undefined}>
								<span className={styles.who}>
									{name}
									<span style={{ '--full': explored(code) } as CSSProperties} aria-hidden="true" />
								</span>
								<span className={styles.face}>
									<Landmark code={code} />
								</span>
								<kbd aria-hidden="true">{i + 1}</kbd>
							</button>
						</li>
					))}
				</ul>
			)}

			<p className="sr-only" role="status">
				{city ? `Willy is in ${city.name}.` : ''}
			</p>
			{city && (
				<>
					<div key={city.code} className={styles.banner} aria-hidden="true">
						<p>{city.name}</p>
						<p>{city.years}</p>
					</div>
					<article
						className={styles.records}
						aria-labelledby="island-city"
						// The tour waits while someone is reading.
						onPointerEnter={() => world.current && (world.current.S.wait = Infinity)}
						onPointerLeave={() => world.current && (world.current.S.wait = 2)}
					>
						<div className={styles.recordsTop}>
							<p id="island-city">{city.name}</p>
							<p>{city.years}</p>
							<button
								type="button"
								aria-label="Close"
								onClick={() => {
									setOpen(-1);
									if (world.current) world.current.S.wait = 1;
								}}
							>
								<svg viewBox="0 0 16 16" width="16" height="16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
									<path d="m3 3 10 10M13 3 3 13" />
								</svg>
							</button>
						</div>
						<ul>
							{city.records.map((record) => (
								<li key={record.href}>
									<button type="button" onClick={() => openRecord(record.href)}>
										<Kind kind={record.kind} />
										<span>
											<span className={styles.recordTitle}>{record.title}</span>
											{record.figure && <b>{record.figure} </b>}
											{record.detail}
										</span>
									</button>
								</li>
							))}
						</ul>
						{city.note && <p className={styles.note}>{city.note}</p>}
					</article>
				</>
			)}

			{wanted && phase !== 'failed' && <Loader done={ready ? 1 : built} over={ready} onMenu={() => show('menu')} />}
			{phase === 'failed' && <p className={styles.message}>The 3D island can’t run in this browser, but every screen of the game does.</p>}
			{phase === 'poster' && !wanted && (
				<button type="button" className={`${styles.pill} ${styles.enter}`} onClick={() => setWanted(true)}>
					<span className={styles.disc} aria-hidden="true">
						<i />
					</span>
					Walk around the island
				</button>
			)}

			{ready && (
				<>
					<p className={styles.keys}>
						{HINTS[taken ? 'taken' : 'free'].map(([key, does]) => (
							<span key={does}>
								<kbd>{key}</kbd> {does}
							</span>
						))}
					</p>
					{near && !busy && (
						<button type="button" className={styles.prompt} data-card={open >= 0 || undefined} onClick={() => meet()}>
							<kbd aria-hidden="true">F</kbd>
							<Icon name={near === 'guide' ? 'chat' : 'star'} />
							{near === 'guide' ? `Talk to ${guide.name}` : spotOf(near).title}
						</button>
					)}
					{!near && sleeper && !busy && (
						<button type="button" className={styles.prompt} data-card={open >= 0 || undefined} onClick={() => meet()}>
							<kbd aria-hidden="true">F</kbd>
							<Icon name="paw" />
							Pat the {sleeper}
						</button>
					)}
					<p ref={energy} className={styles.energy} hidden={!played} aria-hidden="true">
						<span />
					</p>
					<Joystick
						onPush={(x, y) => {
							if (x || y) take();
							if (world.current) world.current.S.k = { l: Math.max(0, -x), r: Math.max(0, x), u: Math.max(0, -y), d: Math.max(0, y) };
						}}
					/>
					{used && (
						<p key={used.times} className={styles.caption} role="status">
							<b>{powers[used.skill]!.name}</b> {powers[used.skill]!.stack.join(', ')}
						</p>
					)}
					<ul ref={slots} className={styles.skills} aria-label="Skills">
						{powers.map(({ key, name, does, group, stack }, i) => (
							<li key={key}>
								<button type="button" onClick={() => cast(i)} aria-label={`${name}: ${group}`}>
									<Skill skill={i} />
									<i aria-hidden="true" />
									<kbd aria-hidden="true">{key}</kbd>
								</button>
								<div className={styles.tip} aria-hidden="true">
									<b>{name}</b>
									<p>{does}</p>
									<p>
										{group}: {stack.join(', ')}
									</p>
								</div>
							</li>
						))}
					</ul>
					{/* Under the right thumb. With a mouse and a keyboard they show what to press. */}
					<div className={styles.thumb}>
						<button
							type="button"
							aria-label="Sprint"
							onPointerDown={() => sprint(true)}
							onPointerUp={() => sprint(false)}
							onPointerCancel={() => sprint(false)}
							onPointerLeave={() => sprint(false)}
							onContextMenu={(e) => e.preventDefault()}
						>
							<Icon name="run" />
							<kbd aria-hidden="true">Shift</kbd>
						</button>
						<button type="button" aria-label="Jump, and again to glide" onClick={jump}>
							<Wings />
							<kbd aria-hidden="true">Space</kbd>
						</button>
						<button type="button" className={styles.aim} aria-label="Aim at the next critter" onClick={seek}>
							<Icon name="aim" />
							<kbd aria-hidden="true">Tab</kbd>
						</button>
						<button type="button" aria-label="Attack" onClick={attack}>
							<Shot />
							<kbd aria-hidden="true">
								<Mouse part="left" />
							</kbd>
						</button>
					</div>
				</>
			)}
			{screen === 'menu' && <Menu seen={progress.seen.length} found={progress.found.length} map={ready} sound={settings.on} onOpen={show} onClose={hide} />}
			{screen === 'character' && (
				<Character tab={tab} onTab={setTab} onTurn={(by) => world.current && (world.current.S.turn = (world.current.S.turn ?? 0) + by)} onSpot={visit} onRecord={openRecord} onClose={hide} />
			)}
			{screen === 'quests' && (
				<Quests
					key={job}
					first={job}
					onFly={(stop) => {
						hide();
						fly(stop);
					}}
					onSpot={visit}
					onClose={hide}
				/>
			)}
			{screen === 'feats' && <Feats seen={progress.seen.length} found={progress.found.length} tally={tally} onSpot={visit} onClose={hide} />}
			{screen === 'talk' && <Talk onClose={hide} />}
			{screen === 'map' && engine && <MapView world={engine} progress={progress} onTeleport={teleport} onSpot={visit} onRecord={openRecord} onClose={hide} />}
			{screen === 'controls' && <Controls onClose={hide} />}
			{screen === 'sound' && <Sound settings={settings} onChange={tune} onClose={hide} />}
			{/* Closing a project goes back to the screen it was opened from. */}
			{spot && <SpotPanel spot={spot} onClose={() => (screen ? setSpot(null) : hide())} />}
			<div className={styles.warp} data-on={warping || undefined} aria-hidden="true" />
			<p className={styles.down} data-on={down || undefined} role="status">
				{down && 'Out of energy. Back to the nearest city…'}
			</p>
		</section>
	);
}
