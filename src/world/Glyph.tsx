import type { ReactNode } from 'react';

/** Each city's landmark as a small solid shape: on its waypoint, its slot and its records. */
const landmarks: Record<string, ReactNode> = {
	// Taipei 101
	TPE: <path d="M11.4 1.5h1.2v3h1.6l.6 2.6h-5.6l.6-2.6h1.6ZM8.6 8h6.8l-.8 3h-5.2ZM8.2 11.9h7.6l-.9 3H9.1ZM7.8 15.8h8.4L18 22H6Z" />,
	// The Space Needle
	SEA: <path d="M11.5 1.5h1v4c3.2.3 5.8 1.3 7.5 2.7-1.5 1.1-3.6 1.8-6 2.1.2 4.5 1.1 8.3 3 11.7h-2.7L12 16.5 9.7 22H7c1.9-3.4 2.8-7.2 3-11.7-2.4-.3-4.5-1-6-2.1 1.7-1.4 4.3-2.4 7.5-2.7Z" />,
	// The University of Illinois’ block I
	CMI: <path d="M5 2.5h14v6h-3.5v7H19v6H5v-6h3.5v-7H5Z" />,
	// TikTok: a note, for its music
	SJC: <path d="M11.5 2h4c.3 2.6 1.9 4.3 4.5 4.6v3.9c-1.7 0-3.2-.5-4.5-1.4v6.6a6.3 6.3 0 1 1-7.2-6.2v4a2.4 2.4 0 1 0 3.2 2.2Z" />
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

/** The four skills: agents, a stream of packets, a shield, and a ship going up. */
const skills = [
	<path d="M24 6v5M13 13h22a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4V17a4 4 0 0 1 4-4ZM17.5 21v5M30.5 21v5M5 21v6M43 21v6M18 34v5M30 34v5" />,
	<path d="M6 14h10M22 14h20M6 24h22M34 24h8M6 34h6M18 34h16M37 9l5 5-5 5M37 29l5 5-5 5" />,
	<path d="M24 5 40 12v12c0 9-6.5 15.5-16 19C14.5 39.5 8 33 8 24V12ZM24 15l8 4.5v9L24 33l-8-4.5v-9ZM16 19.5l8 4.5 8-4.5M24 24v9" />,
	<path d="M24 4c6.5 5 9 11.5 9 18.5V31H15v-8.5C15 15.5 17.5 9 24 4ZM15 23l-7 7v8l7-5M33 23l7 7v8l-7-5M20 37v6M24 36v9M28 37v6M24 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
];

export function Skill({ skill }: { skill: number }) {
	return (
		<svg viewBox="0 0 48 48" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			{skills[skill]}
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
