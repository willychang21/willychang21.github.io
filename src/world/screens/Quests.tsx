import { useState } from 'react';
import { RichText } from '../../components/RichText';
import { cities } from '../cities';
import { quests, sideQuests, type Quest, type Spot } from '../game';
import { Landmark } from '../Glyph';
import { Panel, Pill } from '../Panel';
import styles from './Quests.module.css';

const BOOKS: [string, Quest[]][] = [
	['Main quests', quests],
	['Side quests', sideQuests]
];

/** An open book: jobs are the main quests, other projects the side quests. */
export function Quests({ first, onFly, onSpot, onClose }: { /** The job to open at, by id. */ first?: string; onFly: (city: number) => void; onSpot: (spot: Spot) => void; onClose: () => void }) {
	const [book, setBook] = useState(0);
	const [page, setPage] = useState(() => Math.max(0, quests.findIndex((q) => q.id === first)));
	const list = BOOKS[book]![1];
	const quest = list[page]!;
	const city = cities[quest.city]!;
	return (
		<Panel title="Quests" icon="quests" look="blur" onClose={onClose}>
			<div className={styles.book}>
				<div className={styles.marks} role="group" aria-label="Kind of quest">
					{BOOKS.map(([name], i) => (
						<button
							key={name}
							type="button"
							aria-pressed={i === book}
							onClick={() => {
								setBook(i);
								setPage(0);
							}}
						>
							{name}
						</button>
					))}
				</div>
				<ol className={styles.list}>
					{list.map((q, i) => (
						<li key={q.id}>
							<button type="button" aria-current={i === page ? 'true' : undefined} onClick={() => setPage(i)}>
								<span className={styles.badge}>
									<Landmark code={cities[q.city]!.code} />
								</span>
								<span>
									<b>{q.title}</b>
									{q.role}
								</span>
								{q.current ? <em>Now</em> : <Tick />}
							</button>
						</li>
					))}
				</ol>
				<article key={quest.id} className={styles.page}>
					<h3>{quest.title}</h3>
					<p className={styles.when}>{[quest.role, city.name, quest.dates].filter(Boolean).join(', ')}</p>
					<ul className={styles.done}>
						{quest.done.map((line) => (
							<li key={line}>
								<Tick />
								<p>
									<RichText>{line}</RichText>
								</p>
							</li>
						))}
					</ul>
					<h4>{quest.current ? 'Results so far' : 'Results'}</h4>
					<ul className={styles.loot}>
						{quest.spots.map((spot) => (
							<li key={spot.id}>
								<button type="button" onClick={() => onSpot(spot)}>
									<b>{spot.figure ?? <Landmark code={city.code} />}</b>
									<span>
										<strong>{spot.title}</strong>
										{spot.outcome}
									</span>
								</button>
							</li>
						))}
					</ul>
					<div className={styles.go}>
						<Pill onClick={() => onFly(quest.city)} disc="map">
							Fly to {city.name}
						</Pill>
					</div>
				</article>
			</div>
		</Panel>
	);
}

const Tick = () => (
	<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3.6" role="img" aria-label="Done">
		<path d="m4 12.5 5.5 5.5L20 6.5" />
	</svg>
);
