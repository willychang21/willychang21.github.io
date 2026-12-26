import { RichText } from '../../components/RichText';
import { SystemDiagram } from '../../components/SystemDiagram';
import type { SkillGroup } from '../../content/types';
import { cities } from '../cities';
import { PLACES } from '../engine/terrain.js';
import type { Spot } from '../game';
import { Landmark } from '../Glyph';
import { Panel, Pill } from '../Panel';
import styles from './SpotPanel.module.css';

/** A project, opened at its star: everything there is to tell about it. */
export function SpotPanel({ spot, onClose }: { spot: Spot; onClose: () => void }) {
	const place = PLACES[spot.place]!;
	const { shot, layers = [{ label: '', items: spot.stack.map((name) => ({ name })) }] as SkillGroup[] } = spot;
	return (
		<Panel title={spot.title} look="clear" onClose={onClose}>
			<article className={styles.spot}>
				<header>
					{shot && <img src={`/work/${shot.name}-800.webp`} alt="" />}
					<span aria-hidden="true">
						<Landmark code={place.city} />
					</span>
					<p>
						{place.name}, {cities.find((city) => city.code === place.city)!.name}
					</p>
				</header>
				<div className={styles.body} tabIndex={0} role="group" aria-label={`About ${spot.title}`}>
					<h2>{spot.title}</h2>
					{(spot.context || spot.period) && <p className={styles.when}>{[spot.context, spot.period].filter(Boolean).join(', ')}</p>}
					<p className={styles.outcome}>
						{spot.figure && <b>{spot.figure}</b>} {spot.outcome}
					</p>
					<p>{spot.summary}</p>
					{spot.before && <p>{spot.before}</p>}

					<h3>How it works</h3>
					{spot.flow.length > 0 && (
						<ol className={styles.flow}>
							{spot.flow.map((step, i) => (
								<li key={step.node}>
									<span className="mark" aria-hidden="true">
										{i + 1}
									</span>
									<p>
										<RichText>{step.text}</RichText>
									</p>
								</li>
							))}
						</ol>
					)}
					<SystemDiagram diagram={spot.diagram} legend={!spot.flow.length} marks={Object.fromEntries(spot.flow.map((step, i) => [step.node, String(i + 1)]))} />

					<h3>What Willy did</h3>
					{spot.details.map(({ label, points }) => (
						<section key={label ?? ''}>
							{label && <h4>{label}</h4>}
							<ul className={styles.points}>
								{points.map((point) => (
									<li key={point}>
										<RichText>{point}</RichText>
									</li>
								))}
							</ul>
						</section>
					))}

					<h3>Built with</h3>
					{layers.map(({ label, items }) => (
						<div key={label} className={styles.stack}>
							{label && <h4>{label}</h4>}
							<ul>
								{items.map(({ name, gloss }) => (
									<li key={name}>
										{name}
										{gloss && ` (${gloss})`}
									</li>
								))}
							</ul>
						</div>
					))}

					{shot && (
						<figure className={styles.shot}>
							<img src={`/work/${shot.name}-1600.webp`} width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" />
							<figcaption>{shot.caption}</figcaption>
						</figure>
					)}
				</div>
				<footer hidden={!spot.links.length}>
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
