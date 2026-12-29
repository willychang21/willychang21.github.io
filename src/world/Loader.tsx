import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Icon } from './Icons';
import styles from './Loader.module.css';

/** What the island is made of, one symbol each. They fill from left to right as it is built. `cut` parts take the colour of the ground. */
const SYMBOLS: ReactNode[] = [
	// Taipei: a sky lantern
	<>
		<path d="M22 11c6-6 14-6 20 0l8 19c1 7-2 13-8 18H22c-6-5-9-11-8-18ZM24 52h16l-2 5H26Z" />
		<path data-cut="" d="M32 23c5 6 7 9 7 12a7 7 0 0 1-14 0c0-3 2-6 7-12Z" />
	</>,
	// Seattle: an orca
	<>
		<path d="M5 41C10 24 24 13 40 15c11 1 18 8 19 20-3 4-9 5-14 4-9-1-16 1-21 6-3 2-5 5-6 9-3-2-4-5-4-9-3 0-6 1-9 3 0-3 0-5 0-7ZM30 14c-1-5-3-8-6-11 8 0 13 4 15 11ZM37 41c1 7 5 10 11 12 0-6-1-10-5-13Z" />
		<path data-cut="" d="M43 22c4-1 8 0 10 3-4 3-8 1-10-3Z" />
	</>,
	// Champaign: an ear of corn
	<>
		<path d="M32 5c8 4 12 14 12 25 0 11-4 19-9 21-1-8 0-14 9-21 0 0-5 0-12 12-7-12-12-12-12-12 9 7 10 13 9 21-5-2-9-10-9-21C20 19 24 9 32 5Z" />
		<path d="M30 59C16 58 8 46 9 28c11 4 19 14 21 31ZM34 59c14-1 22-13 21-31-11 4-19 14-21 31Z" />
		<path data-cut="" d="M26 16h3v3h-3ZM35 16h3v3h-3ZM30.500 22h3v3h-3ZM24 24h3v3h-3ZM37 24h3v3h-3ZM30.500 30h3v3h-3Z" />
	</>,
	// San Jose: a chip
	<>
		<path d="M18 14h28a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V18a4 4 0 0 1 4-4ZM20 5h4v7h-4ZM30 5h4v7h-4ZM40 5h4v7h-4ZM20 52h4v7h-4ZM30 52h4v7h-4ZM40 52h4v7h-4ZM5 20h7v4H5ZM5 30h7v4H5ZM5 40h7v4H5ZM52 20h7v4h-7ZM52 30h7v4h-7ZM52 40h7v4h-7Z" />
		<path data-cut="" d="M35 19 23 34h8l-3 11 13-16h-8l5-10Z" />
	</>,
	// the paper glider
	<path d="M3 27 60 8 43 53 30 41l19-23-26 19Zm20 14 11 10-11 8Z" />,
	// a gold star
	<path d="M32 3c3 18 11 26 29 29-18 3-26 11-29 29-3-18-11-26-29-29C21 29 29 21 32 3Z" />,
	// Bit, the guide
	<>
		<path d="M30 6a3 3 0 1 1 4 0v6c14 1 25 10 25 22S47 57 32 57 5 46 5 34s11-21 25-22Z" />
		<path data-cut="" d="M21 25h22c6 0 9 4 9 9s-3 9-9 9H21c-6 0-9-4-9-9s3-9 9-9Z" />
		<path d="M23 29c2 0 4 2 4 5s-2 5-4 5-4-2-4-5 2-5 4-5ZM41 29c2 0 4 2 4 5s-2 5-4 5-4-2-4-5 2-5 4-5Z" />
	</>
];

/** Title, text, and the text for a touch screen where the first speaks of keys. */
const TIPS: [string, string, string?][] = [
	['Gold stars', 'Each gold star on the island is something Willy has built. Stand beside one and press F to open it.', 'Each gold star on the island is something Willy has built. Tap one to walk there and open it.'],
	['Four cities', 'Taipei, Champaign, Seattle and San Jose: study and work happened there. Keys 1 to 4 fly straight to them.', 'Taipei, Champaign, Seattle and San Jose: study and work happened there. Tap one at the right edge to fly to it.'],
	['Sky lanterns', 'In Pingxi, near Taipei, people write a wish on a paper lantern and let it rise.'],
	['The mouse', 'Click the island and the mouse looks around. Hold Alt for the cursor.', 'Drag to look around, and use two fingers to come closer.'],
	['Skills', 'E, R and T are skills and Q is the great one. Each stands for a part of Willy’s work.', 'The round buttons are skills, the golden one the great one. Each stands for a part of Willy’s work.'],
	['Take aim', 'Tab finds the nearest critter and keeps it in sight; Tab again finds the next. The left mouse button shoots.', 'The round sight finds the nearest critter and keeps it in view. Tap it again for the next.'],
	['Music', 'Each city has music of its own. N turns the sound off and on.', 'Each city has music of its own. The sound can be turned off in the menu.'],
	['Critters', 'No critter starts a fight. Some doze: come close slowly, press F, and you have made a friend.', 'No critter starts a fight. Some doze: come close slowly, say hello, and you have made a friend.'],
	['The paper glider', 'Press Space to jump, and Space again in the air to open the glider. High places take you far.', 'Tap the wings to jump, and again in the air to open the glider. High places take you far.'],
	['The map', 'M opens the map of the whole island. Choose a place on it to teleport there.', 'Tap the round map to see the whole island. Choose a place on it to teleport there.'],
	['In a hurry?', 'The menu holds everything on the island: work, skills, projects and contact. Esc opens it at any time.', 'The menu holds everything on the island: work, skills, projects and contact.']
];

/** By the visitor's own clock: a white screen by day and a dark one by night. */
const dark = () => {
	const hour = new Date().getHours();
	return hour < 6 || hour >= 18;
};

/** The screen before the island: an emblem, a tip, and symbols that fill as the island is built (`done`, 0 to 1). `over` lets it fade out. */
export function Loader({ done, over, onMenu }: { done: number; over: boolean; onMenu: () => void }) {
	const [night] = useState(dark);
	const [tip, setTip] = useState(() => Math.floor(Math.random() * TIPS.length));
	const [gone, setGone] = useState(false);
	useEffect(() => {
		if (!over) return;
		const wait = setTimeout(() => setGone(true), 900);
		return () => clearTimeout(wait);
	}, [over]);
	if (gone) return null;
	const [title, keys, touch] = TIPS[tip % TIPS.length]!;
	return (
		<div className={styles.loader} data-night={night || undefined} data-over={over || undefined} onClick={() => setTip(tip + 1)}>
			<svg className={styles.emblem} viewBox="0 0 120 120" aria-hidden="true">
				<g fill="none" stroke="currentColor" strokeWidth="1.4">
					<path d="M60 8 112 60 60 112 8 60Z" />
					<path d="M60 17 103 60 60 103 17 60Z" opacity=".55" />
					<circle cx="60" cy="60" r="30" strokeWidth="2.2" />
					<circle cx="60" cy="60" r="34.500" opacity=".55" />
				</g>
				<path
					fill="currentColor"
					d="M60 0l3 8-3 8-3-8ZM60 104l3 8-3 8-3-8ZM0 60l8-3 8 3-8 3ZM104 60l8-3 8 3-8 3ZM60 35c2 15 8 22 23 25-15 3-21 10-23 25-2-15-8-22-23-25 15-3 21-10 23-25ZM43 43l8 5-3 3ZM77 43l-8 5 3 3ZM43 77l8-5-3-3ZM77 77l-8-5 3-3Z"
				/>
			</svg>
			<div className={styles.tip} aria-live="off">
				<p>{title}</p>
				<p>{matchMedia('(pointer: coarse)').matches ? (touch ?? keys) : keys}</p>
			</div>
			<div className={styles.row} role="progressbar" aria-label="Building the island" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(done * 100)}>
				{SYMBOLS.map((symbol, i) => (
					<span key={i} style={{ '--fill': Math.max(0, Math.min(1, done * SYMBOLS.length - i)) } as CSSProperties}>
						<svg viewBox="0 0 64 64" aria-hidden="true">
							{symbol}
						</svg>
						<svg viewBox="0 0 64 64" aria-hidden="true">
							{symbol}
						</svg>
					</span>
				))}
			</div>
			<button
				type="button"
				onClick={(e) => {
					e.stopPropagation();
					onMenu();
				}}
			>
				<Icon name="bit" /> Menu
			</button>
		</div>
	);
}
