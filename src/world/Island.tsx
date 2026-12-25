import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { profile } from '../content/profile';
import posterTall from './assets/poster-tall.webp';
import posterWide from './assets/poster-wide.webp';
import { cities } from './cities';
import type { World, WorldState } from './engine/world.js';
import styles from './Island.module.css';
import { loadWorld } from './load';
import { detectSupport } from './support';

type Key = keyof WorldState['k'];
const KEYS: Record<string, Key> = {
	KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd'
};
const LABEL =
	'Willy on a grassy hill above an island. Taipei 101, the Space Needle, a round barn and an observatory stand in the distance. Arrow keys run, Space jumps, and Space again opens a paper glider.';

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
	const [played, setPlayed] = useState(false);

	const section = useRef<HTMLElement>(null);
	const stage = useRef<HTMLDivElement>(null);
	const map = useRef<HTMLCanvasElement>(null);
	const labels = useRef<HTMLDivElement>(null);
	const world = useRef<World | null>(null);
	const drag = useRef<[number, number] | null>(null);
	const running = useRef(true);
	/** The stop whose card was shown last, so that a card closed by hand stays closed. */
	const held = useRef(-1);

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
				const made = await loadWorld({ canvas, map: map.current, still, lite: matchMedia('(pointer: coarse)').matches, signal });
				if (signal.aborted) return made.end();
				world.current = made;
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
				if (!w || !visible || (shown && !running.current)) return;
				w.step(dt);
				w.draw(dt, labels.current);
				if (!shown) setPhase('ready');
				shown = true;
				const at = w.standing(held.current);
				if (at !== held.current) setOpen((held.current = at));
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
			canvas.remove();
		}
		return end;
	}, [wanted]);

	useEffect(() => {
		if (world.current) world.current.S.card = open >= 0;
	}, [open]);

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

	// W, A, S and D work without clicking on the island first. Arrows and Space scroll the
	// page as usual until the island has focus.
	const keys = useRef(press);
	useEffect(() => {
		keys.current = press;
	});
	useEffect(() => {
		const free = (e: globalThis.KeyboardEvent) => e.target === document.body && !e.ctrlKey && !e.metaKey && !e.altKey && e.code.startsWith('Key');
		const inView = () => (section.current?.getBoundingClientRect().bottom ?? 0) > innerHeight / 2;
		const down = (e: globalThis.KeyboardEvent) => {
			if (KEYS[e.code] && free(e) && inView()) keys.current(KEYS[e.code]!, true);
		};
		const up = (e: globalThis.KeyboardEvent) => {
			if (KEYS[e.code]) keys.current(KEYS[e.code]!, false);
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

	/** A button that acts for as long as it is held, by pointer or by keyboard. */
	const hold = (key: Key) => ({
		type: 'button' as const,
		className: styles.round,
		onPointerDown: () => press(key, true),
		onPointerUp: () => press(key, false),
		onPointerLeave: () => press(key, false),
		onPointerCancel: () => press(key, false),
		onContextMenu: (e: { preventDefault(): void }) => e.preventDefault(),
		onKeyDown: (e: KeyboardEvent) => (e.code === 'Enter' || e.code === 'Space') && press(key, true),
		onKeyUp: () => press(key, false),
		onBlur: () => press(key, false)
	});

	const ready = phase === 'ready';
	const city = cities[open];
	return (
		<section ref={section} id="island" className={styles.island} aria-label="Willy’s island" data-phase={phase} data-print="hide">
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

			{/* Signs over the landmarks, placed by the engine. The buttons under the name do the
			    same and never move, so these are for the pointer only. */}
			<div ref={labels} className={styles.labels} aria-hidden="true" hidden={!ready}>
				{cities.map(({ code }, i) => (
					<button key={code} type="button" tabIndex={-1} onClick={() => fly(i)}>
						{code}
						<i />
					</button>
				))}
			</div>

			<div className={styles.top}>
				<div className={styles.name}>
					<p className={styles.title}>{profile.name}</p>
					<p className={styles.role}>
						Software engineer at {profile.employer}
					</p>
					{ready && (
						<ul className={styles.cities} aria-label="Fly to a city">
							{cities.map(({ code, name }, i) => (
								<li key={code}>
									<button type="button" onClick={() => fly(i)}>
										{name}
									</button>
								</li>
							))}
						</ul>
					)}
				</div>
				<a href="#top" className={styles.skip}>
					Skip to the résumé <span aria-hidden="true">↓</span>
				</a>
			</div>

			<p className="sr-only" role="status">
				{city ? `Willy is in ${city.name}.` : ''}
			</p>
			{city && (
				<article className={styles.card} aria-labelledby="island-city">
					<div className={styles.cardTop}>
						<div>
							<p id="island-city" className={styles.cardTitle}>
								{city.name}
							</p>
							<p className={styles.years}>{city.years}</p>
						</div>
						<button
							type="button"
							className={styles.close}
							aria-label="Close"
							onClick={() => {
								setOpen(-1);
								if (world.current) world.current.S.wait = Math.min(world.current.S.wait, 1);
							}}
						>
							<svg viewBox="0 0 16 16" width="16" height="16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
								<path d="m3 3 10 10M13 3 3 13" />
							</svg>
						</button>
					</div>
					<ul className={styles.records}>
						{city.records.map((record) => (
							<li key={record.href}>
								<a href={record.href}>
									<span className={styles.recordTitle}>{record.title}</span>
									<span>
										{record.figure && <b>{record.figure} </b>}
										{record.detail}
									</span>
								</a>
							</li>
						))}
					</ul>
					{city.note && <p className={styles.note}>{city.note}</p>}
				</article>
			)}

			{phase === 'loading' && <p className={styles.message}>Building the island…</p>}
			{phase === 'failed' && <p className={styles.message}>The island can’t run in this browser. The résumé is below.</p>}
			{phase === 'poster' && asks && !wanted && (
				<button type="button" className={styles.enter} onClick={() => setWanted(true)}>
					Walk around the island
				</button>
			)}

			<div className={styles.bottom} hidden={!ready}>
				<canvas ref={map} width={320} height={320} className={styles.map} role="img" aria-label="Map of the island around Willy" />
				{!played && (
					<p className={styles.hint}>
						<kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>&ensp;to run. Drag to look around.
					</p>
				)}
				<div className={styles.controls}>
					<button
						type="button"
						className={styles.pause}
						onClick={() => {
							running.current = paused;
							setPaused(!paused);
						}}
					>
						{paused ? 'Play' : 'Pause'}
					</button>
					<button {...hold('l')} aria-label="Turn left">
						<Arrow turn={-90} />
					</button>
					<button {...hold('u')} aria-label="Run forward">
						<Arrow turn={0} />
					</button>
					<button {...hold('r')} aria-label="Turn right">
						<Arrow turn={90} />
					</button>
					<button type="button" className={styles.jump} onClick={jump}>
						Jump
					</button>
				</div>
			</div>
		</section>
	);
}

function Arrow({ turn }: { turn: number }) {
	return (
		<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true" style={{ rotate: `${turn}deg` }}>
			<path d="M8 3.2 13.4 12H2.6Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
		</svg>
	);
}
