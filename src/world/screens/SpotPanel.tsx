import { cities } from '../cities';
import { PLACES } from '../engine/terrain.js';
import type { Spot } from '../game';
import { Landmark } from '../Glyph';
import { Panel, Pill } from '../Panel';
import styles from './SpotPanel.module.css';

/** A project, opened at its star. */
export function SpotPanel({ spot, onClose }: { spot: Spot; onClose: () => void }) {
	const place = PLACES[spot.place]!;
	return (
		<Panel title={spot.title} look="clear" onClose={onClose}>
			<article className={styles.spot}>
				<header>
					{spot.shot && <img src={`/work/${spot.shot.name}-800.webp`} alt="" />}
					<span aria-hidden="true">
						<Landmark code={place.city} />
					</span>
					<p>
						{place.name}, {cities.find((city) => city.code === place.city)!.name}
					</p>
				</header>
				<div className={styles.body}>
					<h2>{spot.title}</h2>
					{(spot.context || spot.period) && <p className={styles.when}>{[spot.context, spot.period].filter(Boolean).join(', ')}</p>}
					<p className={styles.outcome}>
						{spot.figure && <b>{spot.figure}</b>} {spot.outcome}
					</p>
					<p>{spot.summary}</p>
					<h3>Built with</h3>
					<ul>
						{spot.stack.map((name) => (
							<li key={name}>{name}</li>
						))}
					</ul>
				</div>
				<footer>
					<Pill href={`#project-${spot.id}`} disc="book">
						See how it works
					</Pill>
					{spot.links.map((link) => (
						<Pill key={link.href} href={link.href} disc={link.href.includes('github.com') ? 'code' : 'book'}>
							{link.label}
						</Pill>
					))}
				</footer>
			</article>
		</Panel>
	);
}
