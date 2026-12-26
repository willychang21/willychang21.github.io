import { profile } from '../../content/profile';
import { cities } from '../cities';
import { PLACES } from '../engine/terrain.js';
import { feats, quests, sideQuests, spots } from '../game';
import { Icon, type IconName } from '../Icons';
import { Panel } from '../Panel';
import styles from './Menu.module.css';

export type Screen = 'menu' | 'character' | 'talents' | 'quests' | 'feats' | 'map' | 'talk' | 'controls' | 'sound';

/** The main menu: who this is, and the way to every screen. */
export function Menu({ seen, found, map, sound, onOpen, onClose }: { seen: number; found: number; /** The map is drawn by the engine, so it needs one. */ map: boolean; /** Whether sound is on. */ sound: boolean; onOpen: (screen: Screen) => void; onClose: () => void }) {
	const tiles: { icon: IconName; label: string; note: string; screen?: Screen; href?: string; download?: string }[] = [
		{ icon: 'character', label: 'Character', note: 'About Willy', screen: 'character' },
		{ icon: 'quests', label: 'Quests', note: `${quests.length + sideQuests.length} done or under way`, screen: 'quests' },
		{ icon: 'talents', label: 'Talents', note: 'Skills', screen: 'talents' },
		{ icon: 'feats', label: 'Achievements', note: `${feats.length} earned`, screen: 'feats' },
		{ icon: 'map', label: 'Map', note: `${found} of ${spots.length} projects`, screen: 'map' },
		{ icon: 'chat', label: 'Contact', note: 'Talk to Bit', screen: 'talk' },
		{ icon: 'controls', label: 'Controls', note: 'Keys and mouse', screen: 'controls' },
		{ icon: sound ? 'sound' : 'muted', label: 'Sound', note: sound ? 'On' : 'Off', screen: 'sound' },
		{ icon: 'save', label: 'PDF', note: 'Download', href: profile.resume.href, download: profile.resume.filename },
		{ icon: 'code', label: 'GitHub', note: profile.github.handle, href: profile.github.url }
	];
	return (
		<Panel title="Menu" look="clear" onClose={onClose}>
			<div className={styles.menu}>
				<div className={styles.card}>
					<img src="/avatar-240.webp" alt="" width="96" height="96" />
					<div>
						<h2>{profile.name}</h2>
						<p>
							Software engineer at {profile.employer}
							<br />
							{profile.base}
						</p>
					</div>
					<div className={styles.rank}>
						<p>
							Island explored <b>{Math.round((seen / PLACES.length) * 100)}%</b>
						</p>
						<meter value={seen} max={PLACES.length} aria-label="Island explored" />
						<p>
							Cities lived in <b>{cities.length}</b>
						</p>
					</div>
				</div>
				<ul className={styles.tiles}>
					{tiles.filter(({ screen }) => map || screen !== 'map').map(({ icon, label, note, screen, href, download }) => {
						const inside = (
							<>
								<Icon name={icon} />
								<b>{label}</b>
								<span>{note}</span>
							</>
						);
						return (
							<li key={label}>
								{screen ? (
									<button type="button" onClick={() => onOpen(screen)}>
										{inside}
									</button>
								) : (
									<a href={href} download={download} {...(href!.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
										{inside}
									</a>
								)}
							</li>
						);
					})}
				</ul>
			</div>
		</Panel>
	);
}
