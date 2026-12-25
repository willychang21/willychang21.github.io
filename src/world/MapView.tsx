import { useEffect, useRef, useState } from 'react';
import { cities } from './cities';
import { CZ, HALF, PLACES } from './engine/terrain.js';
import type { World } from './engine/world.js';
import { Landmark } from './Glyph';
import styles from './MapView.module.css';

const share = (x: number, z: number) => ({ left: `${((x + HALF) / (2 * HALF)) * 100}%`, top: `${((z - CZ + HALF) / (2 * HALF)) * 100}%` });

/** The whole island from above. Choose a place, then teleport there. */
export function MapView({ world, onTeleport, onClose }: { world: World; onTeleport: (place: number) => void; onClose: () => void }) {
	const dialog = useRef<HTMLDialogElement>(null);
	const sea = useRef<HTMLDivElement>(null);
	const land = useRef<HTMLDivElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	const drag = useRef<[number, number] | null>(null);
	const [chosen, setChosen] = useState(-1);
	const [here] = useState(() => ({ ...share(world.S.p.x, world.S.p.z), rotate: `${Math.PI - world.S.yaw}rad` }));

	useEffect(() => {
		const box = dialog.current!;
		box.showModal();
		canvas.current!.getContext('2d')!.drawImage(world.chart, 0, 0);
		// Open on the middle of the four cities where they fit, and on Willy where they do not.
		const view = sea.current!;
		const all = land.current!.offsetWidth;
		const fits = view.clientWidth > 700;
		view.scrollLeft = (((fits ? 14 : world.S.p.x) + HALF) / (2 * HALF)) * all - view.clientWidth / 2;
		view.scrollTop = (((fits ? -160 : world.S.p.z - 20) - CZ + HALF) / (2 * HALF)) * all - view.clientHeight / 2;
		return () => box.close();
	}, [world]);

	const place = PLACES[chosen];
	const city = place && cities.find((c) => c.code === place.city)!;
	return (
		<dialog
			ref={dialog}
			className={styles.map}
			aria-label="Map of the island"
			onCancel={(e) => {
				e.preventDefault();
				onClose();
			}}
			onKeyDown={(e) => {
				if (e.code === 'KeyM' && !e.ctrlKey && !e.metaKey && !e.altKey) onClose();
			}}
		>
			<div
				ref={sea}
				className={styles.sea}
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
				<div ref={land} className={styles.land}>
					<canvas ref={canvas} width={world.chart.width} height={world.chart.height} aria-hidden="true" />
					<ul>
						{PLACES.map(({ name, city: code, at }, i) => (
							<li key={name} style={share(...at)}>
								<button
									type="button"
									className={i < 4 ? styles.city : styles.spot}
									data-side={/^Fu/.test(name) ? 'bottom' : /^(Pike|Alt|Alma|NVIDIA|Lick)/.test(name) ? 'left' : /^(TikTok|Foe)/.test(name) ? 'top' : 'right'}
									aria-pressed={i === chosen}
									onClick={() => setChosen(i)}
									onDoubleClick={() => onTeleport(i)}
								>
									<span className={styles.pin}>{i < 4 && <Landmark code={code} />}</span>
									<span className={styles.label}>{name}</span>
								</button>
							</li>
						))}
					</ul>
					<span className={styles.here} style={here} aria-hidden="true">
						<svg viewBox="0 0 24 24" width="34" height="34">
							<path d="m12 2 7.5 19L12 17l-7.5 4Z" fill="#fff" stroke="#24566e" strokeWidth="1.75" strokeLinejoin="round" />
						</svg>
					</span>
				</div>
			</div>
			<button type="button" className={styles.close} aria-label="Close the map" onClick={onClose}>
				<svg viewBox="0 0 16 16" width="20" height="20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
					<path d="m3 3 10 10M13 3 3 13" />
				</svg>
			</button>
			<div className={styles.panel} aria-live="polite">
				{city ? (
					<>
						<p className={styles.title}>{place.name}</p>
						<p>
							{city.name}, {city.years}
						</p>
						<button type="button" className={styles.go} onClick={() => onTeleport(chosen)}>
							<span aria-hidden="true">
								<i />
							</span>
							Teleport
						</button>
					</>
				) : (
					<p>Choose a place to teleport to.</p>
				)}
			</div>
		</dialog>
	);
}
