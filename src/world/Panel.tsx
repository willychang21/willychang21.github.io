import { useEffect, useRef, type ReactNode } from 'react';
import { Icon, type IconName } from './Icons';
import styles from './Panel.module.css';

/**
 * A full screen of the game, over the island. `look` is what lies behind it: the island
 * blurred, the night sky that the engine draws, or the island as it is.
 */
export function Panel({
	title,
	icon,
	note,
	look,
	onClose,
	children
}: {
	title: string;
	icon?: IconName;
	note?: ReactNode;
	look: 'blur' | 'sky' | 'clear';
	onClose: () => void;
	children: ReactNode;
}) {
	const box = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		const dialog = box.current!;
		const opener = document.activeElement as HTMLElement;
		dialog.showModal();
		dialog.focus();
		// Back to what opened it, or to the screen underneath.
		return () => {
			const back = opener.isConnected ? opener : [...document.querySelectorAll<HTMLElement>('dialog[open]')].findLast((other) => other !== dialog);
			back?.focus({ preventScroll: true });
		};
	}, []);
	return (
		<dialog
			ref={box}
			className={styles.panel}
			tabIndex={-1}
			data-look={look}
			aria-label={title}
			onCancel={(e) => {
				e.preventDefault();
				onClose();
			}}
			// A second Escape in a row closes a dialog without asking first.
			onClose={(e) => e.currentTarget.isConnected && onClose()}
			// A link into the résumé leaves the game.
			onClick={(e) => {
				if ((e.target as Element).closest('a[href^="#"]')) onClose();
			}}
		>
			{icon && (
				<header className={styles.top}>
					<span className={styles.crest}>
						<Icon name={icon} />
					</span>
					<h2>{title}</h2>
					{note && <p>{note}</p>}
				</header>
			)}
			{children}
			<button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
				<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
					<path d="M5 5l14 14M19 5 5 19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="square" />
				</svg>
			</button>
		</dialog>
	);
}

/** A cream button with a dark disc at its left end. */
export function Pill({ href, download, onClick, disc = 'ring', children }: { href?: string; download?: string; onClick?: () => void; disc?: IconName | 'ring'; children: ReactNode }) {
	const inside = (
		<>
			<span aria-hidden="true">{disc === 'ring' ? <i /> : <Icon name={disc} />}</span>
			{children}
		</>
	);
	if (!href)
		return (
			<button type="button" className={styles.pill} onClick={onClick}>
				{inside}
			</button>
		);
	const out = href.startsWith('http');
	return (
		<a className={styles.pill} href={href} download={download} onClick={onClick} {...(out && { target: '_blank', rel: 'noreferrer' })}>
			{inside}
		</a>
	);
}
