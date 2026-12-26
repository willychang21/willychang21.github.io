import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { profile } from '../content/profile';
import posterTall from './assets/poster-tall.webp';
import posterWide from './assets/poster-wide.webp';
import { cities } from './cities';
import { Kind, Landmark, Skill, Wings } from './Glyph';
import { PLACES } from './engine/terrain.js';
import type { World, WorldState } from './engine/world.js';
import { guide, spotOf, spots, type Spot } from './game';
import { Icon, type IconName } from './Icons';
import styles from './Island.module.css';
import { Joystick } from './Joystick';
import { loadWorld } from './load';
import { MapView } from './MapView';
import { Character, type Tab } from './screens/Character';
import { Feats } from './screens/Feats';
import { Menu, type Screen } from './screens/Menu';
import { Quests } from './screens/Quests';
import { SpotPanel } from './screens/SpotPanel';
import { Talk } from './screens/Talk';
import { powers } from './skills';
import { detectSupport } from './support';
import { useProgress } from './useProgress';

/** Seconds each skill takes to recharge, as in engine/powers.js, which is only downloaded with the island. */
const COOLDOWN = [8, 5, 10, 15];
type Key = keyof WorldState['k'];
const KEYS: Record<string, Key> = {
	KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd'
};
const LABEL =
	'Willy on a grassy hill above an island. Taipei 101, the Space Needle, Foellinger Auditorium and the TikTok office stand in the distance. Arrow keys run, Space jumps, Space again opens a paper glider, E, R, T and Q use his skills, F talks to what is close, M opens the map and Escape the menu.';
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

/**
 * The first screen: an island with a landmark for each city Willy has lived in. He tours it
 * by himself until a visitor takes the controls. Reaching a city shows what happened there,
 * with links into the résumé, which is the rest of the page. Nothing is said only here.
 */
export function Island() {
	const [support] = useState(detectSupport);
	return support === 'none' ? null : <Stage asks={support === 'ask'} />;
}

function Stage({ asks }: { asks: boolean }) {
	const [wanted, setWanted] = useState(!asks);
	const [phase, setPhase] = useState<'poster' | 'loading' | 'ready' | 'failed'>('poster');
	const [paused, setPaused] = useState(false);
	const [open, setOpen] = useState(-1);
	/** Where Willy is, or is heading: the lit slot. And whether he is still on the way there. */
	const [target, setTarget] = useState(-1);
	const [flying, setFlying] = useState(false);
	const [played, setPlayed] = useState(false);
	/** The screen over the island, which stands still meanwhile, and a project opened on top of it. */
	const [screen, setScreen] = useState<Screen | null>(null);
	const [spot, setSpot] = useState<Spot | null>(null);
	const [tab, setTab] = useState<Tab>('attributes');
	const [engine, setEngine] = useState<World | null>(null);
	/** What Willy could open here: a project's id, the guide, or nothing. */
	const [near, setNear] = useState<string | null>(null);
	const [progress, add] = useProgress();
	/** Between two places: the screen is covered while Willy moves. */
	const [warping, setWarping] = useState(false);
	/** The skill used last, and a count that makes its caption new each time. */
	const [used, setUsed] = useState<{ skill: number; times: number } | null>(null);
	const [tally, setTally] = useState(0);

	const section = useRef<HTMLElement>(null);
	const stage = useRef<HTMLDivElement>(null);
	const minimap = useRef<HTMLCanvasElement>(null);
	const slots = useRef<HTMLUListElement>(null);
	const labels = useRef<HTMLDivElement>(null);
	const distance = useRef<HTMLElement>(null);
	const world = useRef<World | null>(null);
	const drag = useRef<[number, number] | null>(null);
	const running = useRef(true);
	/** The stop whose card was shown last, so that a card closed by hand stays closed. */
	const held = useRef(-1);
	const seen = useRef(add);
	useEffect(() => {
		seen.current = add;
	});

	// Load when the island is first on screen: a link straight to a project never pays for it.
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
		let started = false;
		let visible = false;
		let frame = 0;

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
				const made = await loadWorld({ canvas, map: minimap.current, still, lite: matchMedia('(pointer: coarse)').matches, signal });
				if (signal.aborted) return made.end();
				world.current = made;
				setEngine(made);
			} catch (error) {
				return fail(error);
			}
			let last = performance.now();
			let shown = false;
			const loop = (now: number) => {
				frame = requestAnimationFrame(loop);
				const dt = Math.min(0.05, (now - last) / 1000);
				last = now;
				const w = world.current;
				if (!w || !visible) return;
				// The character screen is drawn while the island stands still.
				if (shown && w.S.show) return w.draw(dt);
				if (shown && !running.current) return;
				w.step(dt);
				w.draw(dt, labels.current);
				if (!shown) setPhase('ready');
				shown = true;
				const at = w.standing(held.current);
				if (at !== held.current) setOpen((held.current = at));
				setTally(w.S.tally);
				const { p } = w.S;
				const close = w.S.air ? undefined : w.spots.find((s) => Math.hypot(s.x - p.x, s.z - p.z) < REACH);
				setNear(close ? (close.id ?? 'guide') : null);
				PLACES.forEach(({ name, at, to }) => {
					if (Math.hypot(at[0] - p.x, at[1] - p.z) < ARRIVED || Math.hypot(to[0] - p.x, to[1] - p.z) < ARRIVED / 2) seen.current('seen', name);
				});
				// The dark part of each skill's button shrinks as it recharges.
				w.S.ready.forEach((secs, i) => {
					const slot = slots.current?.children[i]?.firstElementChild as HTMLElement | undefined;
					if (!slot) return;
					slot.style.setProperty('--wait', String(secs / COOLDOWN[i]!));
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
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry!.isIntersecting;
			if (!visible && world.current) world.current.S.k = {};
			if (visible && !started) {
				started = true;
				void start();
			}
		});
		observer.observe(host);

		function end() {
			stop.abort();
			observer.disconnect();
			cancelAnimationFrame(frame);
			world.current?.end();
			world.current = null;
			setEngine(null);
			canvas.remove();
		}
		return end;
	}, [wanted]);

	useEffect(() => {
		if (world.current) world.current.S.card = open >= 0;
	}, [open]);

	useEffect(() => {
		if (world.current) world.current.S.found = progress.found;
	}, [phase, progress.found]);
	useEffect(() => {
		if (world.current) world.current.S.show = spot ? null : screen === 'character' ? (tab === 'talents' ? 'stars' : 'hero') : null;
	}, [phase, screen, tab, spot]);

	/** The visitor takes over: the tour ends, and a paused island moves again. */
	const take = () => {
		const w = world.current;
		if (!w) return null;
		Object.assign(w.S, { auto: false, goal: null, see: null, launch: 0 });
		running.current = true;
		setPaused(false);
		setPlayed(true);
		return w;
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
		if (!w) return;
		if (held.current === stop) held.current = -1;
		setOpen(-1);
		w.go(stop);
	};

	const cast = (skill: number) => {
		if (!world.current) return;
		const { goal, see, auto } = world.current.S;
		const w = take()!;
		if (w.cast(skill)) setUsed((last) => ({ skill, times: (last?.times ?? 0) + 1 }));
		// Agents and the shield work on the way to a city too, and a card stays open.
		else Object.assign(w.S, { goal, see, auto });
		if (skill < 3) Object.assign(w.S, { goal, see });
	};
	const show = (next: Screen) => {
		if (!world.current) return;
		Object.assign(world.current.S, { k: {}, turn: 0 });
		running.current = false;
		setTab(next === 'talents' ? 'talents' : 'attributes');
		setScreen(next === 'talents' ? 'character' : next);
	};
	const hide = () => {
		running.current = !paused;
		setScreen(null);
		setSpot(null);
	};
	const visit = (to: Spot) => {
		if (!world.current) return;
		world.current.S.k = {};
		running.current = false;
		add('found', to.id);
		setSpot(to);
	};
	/** Opens what Willy stands beside. */
	const meet = () => {
		if (near === 'guide') show('talk');
		else if (near) visit(spotOf(near));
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

	const toggle = () => {
		running.current = paused;
		setPaused(!paused);
	};

	// W, A, S, D, P and the numbers work without clicking on the island first. Arrows and Space scroll the
	// page as usual until the island has focus.
	const act = (code: string) => {
		if (code === 'KeyP') toggle();
		else if (code === 'KeyM') show('map');
		else if (code === 'Escape') show('menu');
		else if (code === 'KeyF') meet();
		else if (/^Digit[1-4]$/.test(code)) fly(Number(code.at(-1)) - 1);
		else if (/^Key[ERTQ]$/.test(code)) cast(powers.findIndex(({ key }) => code === `Key${key}`));
		else if (ROW.some(([, , , key]) => code === `Key${key}`)) show(ROW.find(([, , , key]) => code === `Key${key}`)![0]);
		else if (KEYS[code]) press(KEYS[code], true);
	};
	const keys = useRef({ act, press });
	useEffect(() => {
		keys.current = { act, press };
	});
	useEffect(() => {
		/** Nothing has the focus, or a control that was clicked last. The stage and the screens handle their own keys. */
		const idle = (on: Element) => on === document.body || (section.current?.contains(on) && !stage.current?.contains(on) && !on.closest('dialog'));
		const free = (e: globalThis.KeyboardEvent) => idle(e.target as Element) && !e.ctrlKey && !e.metaKey && !e.altKey && /^(Key|Digit|Escape)/.test(e.code);
		const inView = () => (section.current?.getBoundingClientRect().bottom ?? 0) > innerHeight / 2;
		const down = (e: globalThis.KeyboardEvent) => {
			if (!free(e) || (e.repeat && !KEYS[e.code]) || !inView()) return;
			// Escape would close the menu it has just opened.
			if (e.code === 'Escape') e.preventDefault();
			keys.current.act(e.code);
		};
		const up = (e: globalThis.KeyboardEvent) => {
			if (KEYS[e.code]) keys.current.press(KEYS[e.code]!, false);
		};
		// A key let go in another window never reports it.
		const release = () => {
			if (world.current) world.current.S.k = {};
		};
		addEventListener('keydown', down);
		addEventListener('keyup', up);
		addEventListener('blur', release);
		return () => {
			removeEventListener('keydown', down);
			removeEventListener('keyup', up);
			removeEventListener('blur', release);
		};
	}, []);

	const onKeyDown = (e: KeyboardEvent) => {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (KEYS[e.code]) {
			e.preventDefault();
			press(KEYS[e.code]!, true);
		} else if (e.code === 'Space') {
			e.preventDefault();
			if (!e.repeat) jump();
		} else if (!e.repeat) {
			if (e.code === 'Escape') e.preventDefault();
			act(e.code);
		}
	};
	const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
		const w = world.current;
		if (!w) return;
		drag.current = [e.clientX, e.clientY];
		w.S.auto = false;
		w.S.see = null;
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const onPointerMove = (e: PointerEvent) => {
		const w = world.current;
		if (!w || !drag.current) return;
		w.S.cy -= (e.clientX - drag.current[0]) * 0.005;
		w.S.cp = Math.max(-0.12, Math.min(1.1, w.S.cp + (e.clientY - drag.current[1]) * 0.004));
		drag.current = [e.clientX, e.clientY];
	};
	const onPointerEnd = () => {
		drag.current = null;
	};

	const ready = phase === 'ready';
	const busy = screen !== null || spot !== null;
	const explored = (code?: string) => {
		const all = PLACES.filter((place) => !code || place.city === code);
		return all.filter((place) => progress.seen.includes(place.name)).length / all.length;
	};
	const city = cities[open];
	return (
		<section ref={section} id="island" className={styles.island} aria-label="Willy’s island" data-phase={phase} data-busy={busy || undefined} data-print="hide">
			<picture>
				<source media="(max-aspect-ratio: 1/1)" srcSet={posterTall} />
				<img src={posterWide} alt="" className={styles.poster} fetchPriority="high" />
			</picture>
			<div
				ref={stage}
				className={styles.stage}
				onKeyDown={onKeyDown}
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerEnd}
				onPointerCancel={onPointerEnd}
			/>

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
				<button type="button" className={styles.bit} aria-label="Open the menu" title="Menu (Esc)" onClick={() => show('menu')} hidden={!ready}>
					<Icon name="bit" />
				</button>
				<button type="button" className={styles.map} aria-label="Open the map" title="Map (M)" onClick={() => show('map')} hidden={!ready}>
					<canvas ref={minimap} width={320} height={320} aria-hidden="true" />
					<b aria-hidden="true">N</b>
				</button>
				<div className={styles.quest}>
					<p className={styles.name}>{profile.name}</p>
					<p>Software engineer at {profile.employer}</p>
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
							Critters popped <b>{tally}</b>
						</p>
					)}
				</div>
			</div>

			<div className={styles.menu}>
				{ready && (
					<>
						{ROW.map(([name, icon, label, key]) => (
							<button key={name} type="button" className={`${styles.icon} ${styles.more}`} onClick={() => show(name)} aria-label={label} title={`${label} (${key})`}>
								<Icon name={icon} />
							</button>
						))}
						<button type="button" className={styles.icon} onClick={toggle} aria-label={paused ? 'Play' : 'Pause'} title={paused ? 'Play (P)' : 'Pause (P)'}>
							<Icon name={paused ? 'play' : 'pause'} />
						</button>
					</>
				)}
				<a href="#top" className={styles.pill} aria-label="Skip to the résumé">
					<span className={styles.disc} aria-hidden="true">
						<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
							<path d="M8 3v9.5M3.8 8.5 8 12.7l4.2-4.2" />
						</svg>
					</span>
					<span>
						<span className={styles.long}>Skip to the </span>résumé
					</span>
				</a>
			</div>

			{ready && (
				<ul className={styles.party} aria-label="Fly to a city">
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
									<a href={record.href}>
										<Kind kind={record.kind} />
										<span>
											<span className={styles.recordTitle}>{record.title}</span>
											{record.figure && <b>{record.figure} </b>}
											{record.detail}
										</span>
									</a>
								</li>
							))}
						</ul>
						{city.note && <p className={styles.note}>{city.note}</p>}
					</article>
				</>
			)}

			{phase === 'loading' && (
				<div className={styles.message} role="status">
					<span className={styles.loading} aria-hidden="true">
						{cities.map(({ code }) => (
							<Landmark key={code} code={code} />
						))}
					</span>
					Building the island…
				</div>
			)}
			{phase === 'failed' && <p className={styles.message}>The island can’t run in this browser. The résumé is below.</p>}
			{phase === 'poster' && asks && !wanted && (
				<button type="button" className={`${styles.pill} ${styles.enter}`} onClick={() => setWanted(true)}>
					<span className={styles.disc} aria-hidden="true">
						<i />
					</span>
					Walk around the island
				</button>
			)}

			{ready && (
				<>
					{!played && (
						<p className={styles.keys}>
							<span>
								<kbd>W</kbd>
								<kbd>A</kbd>
								<kbd>S</kbd>
								<kbd>D</kbd> Move
							</span>
							<span>
								<kbd>Drag</kbd> Look
							</span>
							<span>
								<kbd>1</kbd>–<kbd>4</kbd> Fly to a city
							</span>
							<span>
								<kbd>M</kbd> Map
							</span>
						</p>
					)}
					{near && !busy && (
						<button type="button" className={styles.prompt} data-card={open >= 0 || undefined} onClick={meet}>
							<kbd aria-hidden="true">F</kbd>
							<Icon name={near === 'guide' ? 'chat' : 'star'} />
							{near === 'guide' ? `Talk to ${guide.name}` : spotOf(near).title}
						</button>
					)}
					{played && (
						<p className={styles.level} style={{ '--full': explored() } as CSSProperties} aria-hidden="true">
							<b>Explored</b>
							<span>{Math.round(explored() * 100)}%</span>
						</p>
					)}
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
					<button type="button" className={styles.jump} onClick={jump}>
						<Wings />
						<span className="sr-only">Jump, and again to glide</span>
						<kbd aria-hidden="true">Space</kbd>
					</button>
				</>
			)}
			{screen === 'menu' && <Menu seen={progress.seen.length} found={progress.found.length} onOpen={show} onClose={hide} />}
			{screen === 'character' && (
				<Character tab={tab} onTab={setTab} onTurn={(by) => world.current && (world.current.S.turn = (world.current.S.turn ?? 0) + by)} onSpot={visit} onClose={hide} />
			)}
			{screen === 'quests' && (
				<Quests
					onFly={(stop) => {
						hide();
						fly(stop);
					}}
					onSpot={visit}
					onClose={hide}
				/>
			)}
			{screen === 'feats' && <Feats seen={progress.seen.length} found={progress.found.length} tally={tally} onClose={hide} />}
			{screen === 'talk' && <Talk onClose={hide} />}
			{screen === 'map' && engine && <MapView world={engine} progress={progress} onTeleport={teleport} onSpot={visit} onClose={hide} />}
			{/* Closing a project goes back to the screen it was opened from. */}
			{spot && <SpotPanel spot={spot} onClose={() => (screen ? setSpot(null) : hide())} />}
			<div className={styles.warp} data-on={warping || undefined} aria-hidden="true" />
		</section>
	);
}
