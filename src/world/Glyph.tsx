import type { ReactNode } from 'react';

/** Each city's landmark as a small solid shape: on its waypoint, its slot and its records. */
const landmarks: Record<string, ReactNode> = {
	// Taipei 101
	TPE: <path d="M11.4 1.5h1.2v3h1.6l.6 2.6h-5.6l.6-2.6h1.6ZM8.6 8h6.8l-.8 3h-5.2ZM8.2 11.9h7.6l-.9 3H9.1ZM7.8 15.8h8.4L18 22H6Z" />,
	// The Space Needle
	SEA: <path d="M11.5 1.5h1v4c3.2.3 5.8 1.3 7.5 2.7-1.5 1.1-3.6 1.8-6 2.1.2 4.5 1.1 8.3 3 11.7h-2.7L12 16.5 9.7 22H7c1.9-3.4 2.8-7.2 3-11.7-2.4-.3-4.5-1-6-2.1 1.7-1.4 4.3-2.4 7.5-2.7Z" />,
	// The round barn
	CMI: <path d="M12 2.5 14 5v1.6c3.7.9 6.3 3.2 7 6.4H3c.7-3.2 3.3-5.5 7-6.4V5ZM4.5 14.5h15V22H15v-5H9v5H4.5Z" />,
	// The observatory
	SJC: <path d="M13.3 4.1 17.9 1.5l1.5 2.6-3 1.8c2.3 1.5 3.8 4 4.1 7.1h-17c.4-4.7 4-8.3 8.5-8.3.5 0 .9 0 1.3.1ZM5 14.5h14V22H5Z" />
};

export function Landmark({ code }: { code: string }) {
	return (
		<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true">
			{landmarks[code]}
		</svg>
	);
}

/** Line icons for what happened at a stop. */
const kinds = {
	Role: <path d="M4 8h16v11H4ZM9 8V5h6v3M4 13h16" />,
	Degree: <path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5ZM6.5 11.8v4.7c3 2.3 8 2.3 11 0v-4.7" />,
	Project: <path d="M12 3.5 14.3 9.7 20.5 12l-6.2 2.3L12 20.5l-2.3-6.2L3.5 12l6.2-2.3Z" />
};

export function Kind({ kind }: { kind: keyof typeof kinds }) {
	return (
		<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
			{kinds[kind]}
		</svg>
	);
}

/** The wings on the jump button: Space once to jump, again to glide. */
export function Wings() {
	return (
		<svg viewBox="0 0 48 48" width="1em" height="1em" fill="currentColor" aria-hidden="true">
			<path d="M24 12c1.7 3 2.5 6.3 2.5 10L45 9.5c-.6 8.6-4 14.9-10.2 18.5-2.6 1.5-5.4 2.2-8.5 2.3L24 38l-2.3-7.7c-3.1-.1-5.9-.8-8.5-2.3C7 24.4 3.6 18.1 3 9.5L21.5 22c0-3.7.8-7 2.5-10Z" />
		</svg>
	);
}
