import { Panel } from '../Panel';
import { powers } from '../skills';
import styles from './Controls.module.css';

const GROUPS: [string, [string[], string][]][] = [
	[
		'Move',
		[
			[['←', '↑', '↓', '→'], 'Run'],
			[['Click', 'Right click'], 'Walk to a point on the ground, or to a star and open it'],
			[['Shift'], 'Dash, and sprint while held'],
			[['Space'], 'Jump, and again to glide'],
			[['1', '2', '3', '4'], 'Fly to a city']
		]
	],
	['Fight', [[['Tab'], 'Find the next critter, go up to it and keep it in sight'], [['Click'], 'On a critter: go after it and attack'], [['A', 'Enter'], 'Attack'], ...powers.map(({ key, name }): [string[], string] => [[key], name])]],
	[
		'Look and open',
		[
			[['Drag'], 'Look around'],
			[['Wheel'], 'Closer and farther'],
			[['F'], 'Open or talk to what is close'],
			[['M'], 'Map: choose a place to teleport to'],
			[['C', 'J', 'K', 'L', 'O'], 'Character, quests, talents, achievements, contact'],
			[['P'], 'Pause'],
			[['N'], 'Sound on or off'],
			[['Esc'], 'Menu, or close a screen']
		]
	]
];

/** Every key, for whoever wants to know. */
export function Controls({ onClose }: { onClose: () => void }) {
	return (
		<Panel title="Controls" icon="controls" look="blur" onClose={onClose}>
			<div className={styles.controls}>
				{GROUPS.map(([title, rows]) => (
					<section key={title}>
						<h3>{title}</h3>
						<dl>
							{rows.map(([keys, does]) => (
								<div key={does}>
									<dt>
										{keys.map((key) => (
											<kbd key={key}>{key}</kbd>
										))}
									</dt>
									<dd>{does}</dd>
								</div>
							))}
						</dl>
					</section>
				))}
				<p>Every shot and skill goes to the critter with the mark on it first. When a button is focused, Tab moves the focus as usual, and Shift and Tab always do. On a phone: the stick moves Willy, the round sight finds a critter, a tap walks or attacks, a drag looks around, two fingers zoom.</p>
			</div>
		</Panel>
	);
}
