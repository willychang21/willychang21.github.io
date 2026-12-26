import { Panel } from '../Panel';
import type { SoundSettings } from '../sound';
import styles from './Sound.module.css';

/** Sound on or off, and how loud the music and everything else is. */
export function Sound({ settings, onChange, onClose }: { settings: SoundSettings; onChange: (next: SoundSettings) => void; onClose: () => void }) {
	const slider = (name: 'music' | 'effects', label: string, note: string) => (
		<label className={styles.row}>
			<span>
				<b>{label}</b>
				{note}
			</span>
			<input
				type="range"
				min="0"
				max="100"
				step="5"
				value={Math.round(settings[name] * 100)}
				disabled={!settings.on}
				style={{ '--full': `${settings[name] * 100}%` } as React.CSSProperties}
				onChange={(e) => onChange({ ...settings, [name]: Number(e.target.value) / 100 })}
			/>
			<output>{Math.round(settings[name] * 100)}</output>
		</label>
	);
	return (
		<Panel title="Sound" icon={settings.on ? 'sound' : 'muted'} look="blur" onClose={onClose}>
			<div className={styles.sound}>
				<label className={styles.row}>
					<span>
						<b>Sound</b>
						All of it. N does the same on the island
					</span>
					<input type="checkbox" role="switch" checked={settings.on} onChange={(e) => onChange({ ...settings, on: e.target.checked })} />
				</label>
				{slider('music', 'Music', 'Each city has a piece of its own')}
				{slider('effects', 'Effects', 'Willy, his skills, the critters and the buttons')}
			</div>
		</Panel>
	);
}
