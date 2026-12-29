import type { ReactNode } from 'react';
import { Mouse } from '../Glyph';
import { Panel } from '../Panel';
import { powers } from '../skills';
import styles from './Controls.module.css';

/** A key's cap, or a mouse with the button to press. */
const CAPS: Record<string, ReactNode> = {
	Mouse: <Mouse part="none" />,
	'Left button': <Mouse part="left" />,
	'Right button': <Mouse part="right" />,
	Wheel: <Mouse part="wheel" />
};

const GROUPS: [string, [string[], string][]][] = [
	[
		'Move',
		[
			[['W', 'A', 'S', 'D'], 'Run (the arrow keys do too)'],
			[['Mouse'], 'Look around. A click on the island takes the mouse'],
			[['Shift', 'Right button'], 'Dash, and sprint while held'],
			[['Space'], 'Jump, and again to glide'],
			[['Wheel'], 'Closer and farther'],
			[['Alt'], 'Hold for the cursor: press buttons, or click a place to walk there'],
			[['1', '2', '3', '4'], 'Fly to a city']
		]
	],
	['Fight', [[['Left button'], 'Attack; hold to go on shooting (Enter does too)'], ...powers.map(({ key, name }): [string[], string] => [[key], name]), [['Tab'], 'Aim at the next critter. A press of the wheel does the same']]],
	[
		'Open',
		[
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
											<kbd key={key} aria-label={CAPS[key] ? key : undefined}>
												{CAPS[key] ?? key}
											</kbd>
										))}
									</dt>
									<dd>{does}</dd>
								</div>
							))}
						</dl>
					</section>
				))}
				<p>Critters leave Willy alone until he strikes one. Every shot and skill goes to the critter with the mark on it first. When a button is focused, Tab moves the focus as usual, and Shift and Tab always do. On a phone: the stick moves Willy, the round sight finds a critter, a tap walks or attacks, a drag looks around, two fingers zoom.</p>
			</div>
		</Panel>
	);
}
