import { useState } from 'react';
import { profile } from '../../content/profile';
import { route } from '../../content/route';
import { attributes, talents, type Spot } from '../game';
import { Kind } from '../Glyph';
import { Icon } from '../Icons';
import { Panel, Pill } from '../Panel';
import { powers } from '../skills';
import { figures } from './figures';
import styles from './Character.module.css';

export type Tab = 'attributes' | 'talents' | 'story';
const TABS: [Tab, string][] = [
	['attributes', 'Attributes'],
	['talents', 'Talents'],
	['story', 'Story']
];

/** Willy under the night sky. The engine draws him; dragging turns him round. */
export function Character({ tab, onTab, onTurn, onSpot, onRecord, onClose }: { tab: Tab; onTab: (tab: Tab) => void; onTurn: (by: number) => void; onSpot: (spot: Spot) => void; onRecord: (href: string) => void; onClose: () => void }) {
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
					<p className={styles.level}>
						Software engineer at {profile.employer}
						<br />
						{profile.base}
					</p>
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
							<ol className={styles.story} aria-label="The way so far">
								{route.toReversed().map(({ station, years, note, records }) => (
									<li key={station.id}>
										<h4>
											{station.city} <span>{years}</span>
										</h4>
										{note && <p>{note}</p>}
										{records.map((record) => (
											<button key={record.href} type="button" onClick={() => onRecord(record.href)}>
												<Kind kind={record.kind} />
												{record.title}
											</button>
										))}
									</li>
								))}
							</ol>
						</>
					)}
				</div>
			)}
		</Panel>
	);
}

/** Faint stars that belong to no figure: x, y, size and when they twinkle. */
const DUST = Array.from({ length: 64 }, (_, i) => {
	const spread = (by: number) => (i * by) % 1;
	return [spread(0.618) * 150 - 15, spread(0.7549) * 100 - 8, 0.12 + spread(0.367) * 0.3, spread(0.83) * 4] as const;
});

function Talents({ onSpot }: { onSpot: (spot: Spot) => void }) {
	const [group, setGroup] = useState(1);
	const first = (i: number) => Math.max(0, talents[i]!.items.findIndex((item) => item.spots.length > 0));
	const [star, setStar] = useState(() => first(1));
	const { name, items, power } = talents[group]!;
	const item = items[star]!;
	const skill = powers[power];
	const { name: figure, stars, lines, art, veins, above } = figures[name]!;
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
				<svg viewBox="0 0 120 84" aria-hidden="true">
					<defs>
						<radialGradient id="talent-glow">
							<stop offset="0" stopColor="#5f9bff" stopOpacity="0.42" />
							<stop offset="0.55" stopColor="#4a63d8" stopOpacity="0.16" />
							<stop offset="1" stopColor="#4a63d8" stopOpacity="0" />
						</radialGradient>
						<linearGradient id="talent-fill" x1="0" y1="0" x2="0.4" y2="1">
							<stop offset="0" stopColor="#bfe4ff" stopOpacity="0.5" />
							<stop offset="1" stopColor="#7f86ff" stopOpacity="0.12" />
						</linearGradient>
						<filter id="talent-blur" x="-30%" y="-30%" width="160%" height="160%">
							<feGaussianBlur stdDeviation="1.3" />
						</filter>
					</defs>
					<ellipse cx="60" cy="42" rx="74" ry="56" fill="url(#talent-glow)" />
					{DUST.map(([x, y, r, delay], i) => (
						<circle key={i} className={styles.dust} cx={x} cy={y} r={r} style={{ animationDelay: `${-delay}s` }} />
					))}
					<g className={styles.dial}>
						<circle cx="60" cy="42" r="52" />
						<circle cx="60" cy="42" r="50.2" strokeWidth="1.6" pathLength="360" strokeDasharray="0.45 4.55" />
						<circle cx="60" cy="42" r="48.6" />
						<path d="M60-8 108.5 17 108.5 67 60 92 11.5 67 11.5 17Z" />
					</g>
					<g className={`${styles.dial} ${styles.back}`}>
						<circle cx="60" cy="42" r="39" pathLength="360" strokeDasharray="52 8" />
						<circle cx="60" cy="42" r="37.6" pathLength="360" strokeDasharray="0.4 2.6" strokeWidth="1" />
					</g>
					<path className={styles.shine} d={art} filter="url(#talent-blur)" />
					<path className={styles.art} d={art} pathLength="1" fill="url(#talent-fill)" />
					<path className={styles.veins} d={veins} />
					{lines.map(([from, to]) => {
						const [[x1, y1], [x2, y2]] = [stars[from]!, stars[to]!];
						return (
							<g key={`${from}-${to}`} className={styles.line} data-lit={(items[from]!.spots.length > 0 && items[to]!.spots.length > 0) || undefined}>
								<line x1={x1} y1={y1} x2={x2} y2={y2} />
								<line x1={x1} y1={y1} x2={x2} y2={y2} />
							</g>
						);
					})}
				</svg>
				{items.map(({ name: label, spots }, i) => (
					<button
						key={label}
						type="button"
						style={{ left: `${stars[i]![0] / 1.2}%`, top: `${stars[i]![1] / 0.84}%`, animationDelay: `${300 + i * 70}ms` }}
						aria-pressed={i === star}
						data-lit={spots.length > 0 || undefined}
						onClick={() => setStar(i)}
					>
						<svg viewBox="-24 -24 48 48" aria-hidden="true">
							<circle r="21" className={styles.halo} />
							<circle r="15" className={styles.orb} />
							<path className={styles.rays} d="M0-14 2-2 14 0 2 2 0 14-2 2-14 0-2-2ZM5-5 2.5 0 5 5 0 2.5-5 5-2.5 0-5-5 0-2.5Z" />
							{/* A bead on the ring for each project that uses it */}
							{spots.map((spot, n) => (
								<circle key={spot.id} className={styles.bead} r="2.6" transform={`rotate(${(n - (spots.length - 1) / 2) * 24}) translate(0 -21)`} />
							))}
						</svg>
						<span data-above={above?.includes(i) || undefined}>{label}</span>
					</button>
				))}
			</div>
			<p className={styles.figure}>{figure}</p>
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
