import { useState } from 'react';
import { profile } from '../../content/profile';
import { guide } from '../game';
import { Icon, type IconName } from '../Icons';
import { Panel } from '../Panel';
import styles from './Talk.module.css';

/** A talk with Bit, the guide: every way to reach Willy is something to say. */
export function Talk({ onClose }: { onClose: () => void }) {
	const [line, setLine] = useState(guide.hello);
	const copy = () =>
		navigator.clipboard.writeText(profile.email).then(
			() => setLine(guide.copied),
			() => setLine(`Willy’s address is ${profile.email}`)
		);
	const options: { icon: IconName; say: string; href?: string; download?: string; act?: () => void }[] = [
		{ icon: 'mail', say: 'I’d like to write to Willy.', href: `mailto:${profile.email}` },
		{ icon: 'copy', say: 'What’s his email address?', act: () => void copy() },
		{ icon: 'save', say: 'Give me his résumé.', href: profile.resume.href, download: profile.resume.filename },
		{ icon: 'code', say: 'Show me his GitHub.', href: profile.github.url },
		{ icon: 'chat', say: 'Who is Willy?', act: () => setLine(guide.about) },
		{ icon: 'map', say: 'Where should I go?', act: () => setLine(guide.where) },
		{ icon: 'leave', say: 'Goodbye.', act: onClose }
	];
	return (
		<Panel title={`Talk to ${guide.name}`} look="clear" onClose={onClose}>
			<div className={styles.talk}>
				<ul className={styles.options}>
					{options.map(({ icon, say, href, download, act }) => (
						<li key={say}>
							{href ? (
								<a href={href} download={download} {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}>
									<Icon name={icon} />
									{say}
								</a>
							) : (
								<button type="button" onClick={act}>
									<Icon name={icon} />
									{say}
								</button>
							)}
						</li>
					))}
				</ul>
				<div className={styles.speech} aria-live="polite">
					<h2>{guide.name}</h2>
					<p key={line}>{line}</p>
				</div>
			</div>
		</Panel>
	);
}
