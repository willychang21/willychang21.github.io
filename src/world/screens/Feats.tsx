import { PLACES } from '../engine/terrain.js';
import { feats, spots, type Spot } from '../game';
import { Landmark } from '../Glyph';
import { Icon } from '../Icons';
import { Panel } from '../Panel';
import styles from './Feats.module.css';

/** Degrees and measured results, as gilded plaques, then what this visitor has done on the island. */
export function Feats({ seen, found, tally, onSpot, onClose }: { seen: number; found: number; tally: number; onSpot: (spot: Spot) => void; onClose: () => void }) {
	const yours = [
		{ title: 'Wayfarer', detail: 'Reach every place', n: seen, of: PLACES.length },
		{ title: 'Stargazer', detail: 'Open every project', n: found, of: spots.length },
		{ title: 'Pop quiz', detail: 'Beat 20 critters', n: Math.min(tally, 20), of: 20 }
	];
	return (
		<Panel title="Achievements" icon="feats" note={`${feats.length} earned by Willy`} look="blur" onClose={onClose}>
			<div className={styles.hall}>
				<ul className={styles.plaques}>
					{feats.map(({ id, icon, code, title, detail, when, spot }, i) => {
						const inside = (
							<>
								<span className={styles.medal}>
									<Icon name={icon} />
									<Landmark code={code} />
								</span>
								<b data-long={title.length > 12 || undefined}>{title}</b>
								<span>{detail}</span>
								<small>{when}</small>
							</>
						);
						return (
							<li key={id} style={{ animationDelay: `${i * 45}ms` }}>
								{spot ? (
									<button type="button" onClick={() => onSpot(spot)}>
										{inside}
									</button>
								) : (
									<div>{inside}</div>
								)}
							</li>
						);
					})}
				</ul>
				<h3>Yours, on this island</h3>
				<ul className={styles.yours}>
					{yours.map(({ title, detail, n, of }) => (
						<li key={title} data-done={n >= of || undefined}>
							<Icon name="star" />
							<p>
								<b>{title}</b>
								{detail}
							</p>
							<meter value={n} max={of} aria-label={title} />
							<span>
								{n}/{of}
							</span>
						</li>
					))}
				</ul>
			</div>
		</Panel>
	);
}
