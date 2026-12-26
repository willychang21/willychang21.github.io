import { Panel } from '../Panel';
import { powers } from '../skills';
import styles from './Controls.module.css';

const GROUPS: [string, [string[], string][]][] = [
	[
		'Move',
		[
			[['W', 'A', 'S', 'D'], 'Run'],
			[['Click'], 'Walk to a point on the ground, or to a star and open it'],
			[['Shift', 'Right click'], 'Dash, and sprint while held'],
			[['Space'], 'Jump, and again to glide'],
			[['1', '2', '3', '4'], 'Fly to a city']
		]
	],
	['Fight', [[['Click'], 'On a critter: go after it and attack'], [['X', 'Enter'], 'Swing the sword'], ...powers.map(({ key, name }): [string[], string] => [[key], name])]],
	[
		'Look and open',
		[
			[['Drag'], 'Look around'],
			[['Wheel'], 'Closer and farther'],
			[['F'], 'Open or talk to what is close'],
			[['M'], 'Map: choose a place to teleport to'],
			[['C', 'J', 'K', 'L', 'O'], 'Character, quests, talents, achievements, contact'],
			[['P'], 'Pause'],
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
				<p>On a phone: the stick moves Willy, a tap walks or attacks, a drag looks around, two fingers zoom.</p>
			</div>
		</Panel>
	);
}
