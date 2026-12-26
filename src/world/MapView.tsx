import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { profile } from '../content/profile';
import { cities } from './cities';
import { CX, CZ, HALF, PLACES, STOPS } from './engine/terrain.js';
import type { World } from './engine/world.js';
import { spots, type Spot } from './game';
import { Icon } from './Icons';
import { Kind, Landmark } from './Glyph';
import styles from './MapView.module.css';
import { Panel, Pill } from './Panel';
import type { Progress } from './useProgress';

const share = (x: number, z: number) => ({ left: `${((x - CX + HALF) / (2 * HALF)) * 100}%`, top: `${((z - CZ + HALF) / (2 * HALF)) * 100}%` });
/** Where each city's name is written, clear of its landmarks: metres from the landmark. */
const NAMES: Record<string, [number, number]> = { TPE: [150, 4], SEA: [-140, -8], CMI: [20, -158], SJC: [-160, 16] };
/** The map's size, as a share of what fills the window: from all of it in sight to a single town. */
const LEAST = 0.54,
	MOST = 3.2;

/** The buttons are larger than the marks and overlap, so a click counts for the mark nearest to it. */
const nearest = (e: MouseEvent, own: number) => {
	// A press of Enter has no position.
	if (!e.detail) return own;
	const from = [...e.currentTarget.closest('ul')!.children].map((li) => {
		const { left, top } = li.getBoundingClientRect();
		return Math.hypot(left - e.clientX, top - e.clientY);
	});
	return from.indexOf(Math.min(...from));
};

/** The whole island from above. Choose a place to read about it, then teleport there. */
export function MapView({
	world,
	progress,
	onTeleport,
	onSpot,
	onRecord,
	onClose
}: {
	world: World;
	progress: Progress;
	onTeleport: (place: number) => void;
	onSpot: (spot: Spot) => void;
	/** Opens a job or a degree, by its record's href. */
	onRecord: (href: string) => void;
	onClose: () => void;
}) {
	const sea = useRef<HTMLDivElement>(null);
	const land = useRef<HTMLDivElement>(null);
	const paper = useRef<HTMLDivElement>(null);
	const drag = useRef<[number, number] | null>(null);
	const [chosen, setChosen] = useState(-1);
	const [zoom, setZoom] = useState(() => (innerWidth < 768 ? 0.8 : 0.56));
	/** What must stay where it is while the map grows: a point of the land (0 to 1), and where it is on the screen. */
	const pin = useRef<{ u: number; v: number; x: number; y: number } | null>(null);
	const [here] = useState(() => ({ ...share(world.S.p.x, world.S.p.z), rotate: `${Math.PI - world.S.yaw}rad` }));

	useEffect(() => {
		const { chart } = world;
		paper.current!.append(chart);
		return () => chart.remove();
	}, [world]);

	const hold = (x: number, y: number) => {
		const view = sea.current!;
		const size = land.current!.offsetWidth;
		pin.current = { u: (view.scrollLeft + x) / size, v: (view.scrollTop + y) / size, x, y };
	};
	useLayoutEffect(() => {
		const view = sea.current!;
		const size = land.current!.offsetWidth;
		// At first, the four cities where they fit, and Willy where they do not.
		const wide = view.clientWidth > 767;
		const p = pin.current ?? {
			u: ((wide ? CX : world.S.p.x) - CX + HALF) / (2 * HALF),
			v: ((wide ? CZ : world.S.p.z - 20) - CZ + HALF) / (2 * HALF),
			x: view.clientWidth / 2,
			y: view.clientHeight / 2
		};
		view.scrollLeft = p.u * size - p.x;
		view.scrollTop = p.v * size - p.y;
	}, [zoom, world]);
	const zoomTo = (to: number, x = sea.current!.clientWidth / 2, y = sea.current!.clientHeight / 2) => {
		hold(x, y);
		setZoom(Math.max(LEAST, Math.min(MOST, to)));
	};
	const wheel = useRef(zoomTo);
	useEffect(() => {
		wheel.current = zoomTo;
	});
	const now = useRef(zoom);
	useEffect(() => {
		now.current = zoom;
	}, [zoom]);
	useEffect(() => {
		const view = sea.current!;
		// The page's own wheel events are passive; this one has to stop the scroll.
		const onWheel = (e: WheelEvent) => {
			e.preventDefault();
			now.current = Math.max(LEAST, Math.min(MOST, now.current * Math.exp(-e.deltaY * 0.0016)));
			wheel.current(now.current, e.clientX, e.clientY);
		};
		view.addEventListener('wheel', onWheel, { passive: false });
		return () => view.removeEventListener('wheel', onWheel);
	}, []);

	// The names are smaller on a phone, so they stand closer.
	const [closer] = useState(() => (innerWidth < 768 ? 0.74 : 1));
	const place = PLACES[chosen];
	const city = place && cities.find((c) => c.code === place.city)!;
	const told = spots.filter((spot) => spot.place === chosen);
	const records = city?.records.filter((record) => !told.some((spot) => record.href === `#project-${spot.id}`)) ?? [];
	const explored = (code: string) => {
		const all = PLACES.filter((p) => p.city === code);
		return Math.round((all.filter((p) => progress.seen.includes(p.name)).length / all.length) * 100);
	};
	return (
		<Panel title="Map of the island" look="blur" onClose={onClose}>
			<div
				ref={sea}
				className={styles.sea}
				onKeyDown={(e) => {
					if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey && !e.altKey) onClose();
				}}
				onPointerDown={(e) => {
					if (e.pointerType === 'mouse' && !(e.target as Element).closest('button')) drag.current = [e.clientX, e.clientY];
				}}
				onPointerMove={(e) => {
					if (!drag.current) return;
					e.currentTarget.scrollBy(drag.current[0] - e.clientX, drag.current[1] - e.clientY);
					drag.current = [e.clientX, e.clientY];
				}}
				onPointerUp={() => (drag.current = null)}
				onPointerLeave={() => (drag.current = null)}
			>
				<div ref={land} className={styles.land} style={{ width: `calc(var(--size) * ${zoom})` }} data-near={zoom > 1.6 || undefined}>
					<div ref={paper} className={styles.paper} aria-hidden="true" />
					{cities.map(({ code, name }, i) => (
						<p key={code} className={styles.region} style={share(STOPS[i]!.x + NAMES[code]![0] * closer, STOPS[i]!.z + NAMES[code]![1])}>
							{name}
							<span>Explored: {explored(code)}%</span>
						</p>
					))}
					<ul>
						{PLACES.map(({ name, city: code, at }, i) => {
							const spot = spots.find((s) => s.place === i);
							return (
								<li key={name} style={share(...at)}>
									<button
										type="button"
										className={i < 4 ? styles.city : styles.spot}
										data-seen={progress.seen.includes(name) || undefined}
										aria-pressed={i === chosen}
										onClick={(e) => setChosen(nearest(e, i))}
										onDoubleClick={(e) => onTeleport(nearest(e, i))}
									>
										<span className={styles.mark}>{i < 4 && <Landmark code={code} />}</span>
										{spot && (
											<span className={styles.star} data-found={progress.found.includes(spot.id) || undefined}>
												<Icon name="star" />
											</span>
										)}
										<span className={styles.label}>{name}</span>
									</button>
								</li>
							);
						})}
					</ul>
					<span className={styles.here} style={here} role="img" aria-label={`${profile.name} is here`}>
						<svg viewBox="0 0 24 24" width="38" height="38">
							<path d="m12 2 7.5 19L12 17l-7.5 4Z" fill="#5fe0f2" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
						</svg>
					</span>
				</div>
			</div>
			<div className={styles.zoom}>
				<button type="button" aria-label="Closer" onClick={() => zoomTo(zoom * 1.35)}>
					+
				</button>
				<input type="range" aria-label="Zoom" min={LEAST} max={MOST} step={0.05} value={zoom} onChange={(e) => zoomTo(Number(e.target.value))} />
				<button type="button" aria-label="Farther" onClick={() => zoomTo(zoom / 1.35)}>
					−
				</button>
			</div>
			<p className={styles.legend}>
				<span className={styles.star}>
					<Icon name="star" />
				</span>
				Projects found {progress.found.length}/{spots.length}
			</p>
			{city && (
				<aside className={styles.side} key={chosen} aria-live="polite">
					<div className={styles.head}>
						<Landmark code={city.code} />
						<h3>{place.name}</h3>
						<p>
							{city.name}, {city.years}
						</p>
					</div>
					{told.map((spot) => (
						<button key={spot.id} type="button" className={styles.project} onClick={() => onSpot(spot)}>
							<span className={styles.star} data-found={progress.found.includes(spot.id) || undefined}>
								<Icon name="star" />
							</span>
							<span>
								<b>{spot.title}</b>
								{spot.figure} {spot.outcome}
							</span>
						</button>
					))}
					{records.length > 0 && <h4>Also in {city.name}</h4>}
					<ul className={styles.records}>
						{records.map((record) => (
							<li key={record.href}>
								<button type="button" onClick={() => onRecord(record.href)}>
									<Kind kind={record.kind} />
									{record.title}
								</button>
							</li>
						))}
					</ul>
					<Pill onClick={() => onTeleport(chosen)}>Teleport</Pill>
				</aside>
			)}
		</Panel>
	);
}
