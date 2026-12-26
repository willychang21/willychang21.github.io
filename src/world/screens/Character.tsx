import { useState } from 'react';
import { profile } from '../../content/profile';
import { attributes, talents, type Spot } from '../game';
import { Icon } from '../Icons';
import { Panel, Pill } from '../Panel';
import { powers } from '../skills';
import styles from './Character.module.css';

export type Tab = 'attributes' | 'talents' | 'story';
const TABS: [Tab, string][] = [
	['attributes', 'Attributes'],
	['talents', 'Talents'],
	['story', 'Story']
];

/** Willy under the night sky. The engine draws him; dragging turns him round. */
export function Character({ tab, onTab, onTurn, onSpot, onClose }: { tab: Tab; onTab: (tab: Tab) => void; onTurn: (by: number) => void; onSpot: (spot: Spot) => void; onClose: () => void }) {
	return (
		<Panel title={`${profile.name} / ${TABS.find(([id]) => id === tab)![1]}`} icon="talents" look="sky" onClose={onClose}>
			<div
				className={styles.turn}
				hidden={tab === 'talents'}
				onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
				onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && onTurn(e.movementX * 0.01)}
			/>
			<nav className={styles.tabs} aria-label="Character">
				{TABS.map(([id, label]) => (
					<button key={id} type="button" aria-current={id === tab ? 'page' : undefined} onClick={() => onTab(id)}>
						{label}
					</button>
				))}
			</nav>
			{tab === 'talents' ? (
				<Talents onSpot={onSpot} />
			) : (
				<div className={styles.sheet} key={tab}>
					<h3>{profile.name}</h3>
					<p className={styles.stars} aria-hidden="true">
						{[0, 1, 2, 3, 4].map((i) => (
							<Icon key={i} name="star" />
						))}
					</p>
					<p className={styles.level}>Software engineer at {profile.employer}</p>
					{tab === 'attributes' ? (
						<>
							<dl>
								{attributes.map(({ label, value }) => (
									<div key={label}>
										<dt>{label}</dt>
										<dd>{value}</dd>
									</div>
								))}
							</dl>
							<p className={styles.words}>{profile.statement}</p>
							<Pill href={profile.resume.href} download={profile.resume.filename} disc="save">
								Download the résumé
							</Pill>
						</>
					) : (
						<>
							<p className={styles.words}>{profile.lede}</p>
							<p className={styles.words}>Lives in {profile.base}.</p>
							<Pill href="#top" disc="book">
								Read the résumé
							</Pill>
						</>
					)}
				</div>
			)}
		</Panel>
	);
}

/** Where each star of a constellation of n stands, in per cent: in three rows, so that no name runs into the next, a little different for each group. */
const place = (i: number, n: number, group: number): [number, number] => {
	const t = n < 2 ? 0.5 : i / (n - 1);
	const row = [16, 74, 45][(i + group) % 3]!;
	return [6 + t * 88, row + Math.sin(i * 2.4 + group) * 4];
};

function Talents({ onSpot }: { onSpot: (spot: Spot) => void }) {
	const [group, setGroup] = useState(1);
	const first = (i: number) => Math.max(0, talents[i]!.items.findIndex((item) => item.spots.length > 0));
	const [star, setStar] = useState(() => first(1));
	const { name, items, power } = talents[group]!;
	const item = items[star]!;
	const skill = powers[power];
	const at = items.map((_, i) => place(i, items.length, group));
	return (
		<div className={styles.talents}>
			<div className={styles.groups} role="group" aria-label="Skill groups">
				{talents.map((t, i) => (
					<button
						key={t.name}
						type="button"
						aria-pressed={i === group}
						onClick={() => {
							setGroup(i);
							setStar(first(i));
						}}
					>
						{t.name}
					</button>
				))}
			</div>
			<div className={styles.chart} key={name}>
				<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
					<polyline points={at.map((p) => p.join()).join(' ')} vectorEffect="non-scaling-stroke" />
				</svg>
				{items.map(({ name: label, spots }, i) => (
					<button
						key={label}
						type="button"
						style={{ left: `${at[i]![0]}%`, top: `${at[i]![1]}%`, animationDelay: `${i * 60}ms` }}
						aria-pressed={i === star}
						data-lit={spots.length > 0 || undefined}
						onClick={() => setStar(i)}
					>
						<Icon name="star" />
						<span>{label}</span>
					</button>
				))}
			</div>
			<div className={styles.talent} aria-live="polite">
				<p className={styles.kind}>{name}</p>
				<h3>{item.name}</h3>
				{item.gloss && <p>{item.gloss}</p>}
				{item.spots.length > 0 && (
					<>
						<h4>Used in</h4>
						<ul>
							{item.spots.map((spot) => (
								<li key={spot.id}>
									<button type="button" onClick={() => onSpot(spot)}>
										<Icon name="star" /> {spot.title}
									</button>
								</li>
							))}
						</ul>
					</>
				)}
				{skill && (
					<p className={styles.skill}>
						On the island, <kbd>{skill.key}</kbd> {skill.name} stands for {name}.
					</p>
				)}
			</div>
		</div>
	);
}
