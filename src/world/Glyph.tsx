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

/** A mouse with one of its buttons, or its wheel, filled in: which one to press. */
export function Mouse({ part }: { part: 'left' | 'right' | 'wheel' | 'none' }) {
	return (
		<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
			<rect x="5" y="2.500" width="14" height="19" rx="7" />
			{part === 'left' && <path fill="currentColor" d="M12 2.500v8H5v-1a7 7 0 0 1 7-7Z" />}
			{part === 'right' && <path fill="currentColor" d="M12 2.500v8h7v-1a7 7 0 0 0-7-7Z" />}
			{part === 'wheel' && <path strokeWidth="3" strokeLinecap="round" d="M12 7v3" />}
			{part === 'none' && <path d="M5 10.500h14M12 2.500v8" />}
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

/** A swallow seen from above, its middle at 0,0. */
const SWALLOW = 'M0-17C3-15 4-11 4-7 13-10 21-7 27 3 19-1 11 0 5 4L4 8 9 24 0 14-9 24-4 8-5 4C-11 0-19-1-27 3-21-7-13-10-4-7-4-11-3-15 0-17Z',
	/** A feather with its quill at 0,0. */
	FEATHER = 'M0 0C-5-8-7-18-4-29-3-34-1-37 1-39 5-33 7-25 6-17 5-9 3-4 0 0Z',
	/** What lies on top of another shape is set off with a dark edge. */
	EDGE = '#171d36',
	line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** The feather that Willy shoots. */
const Feather = (props: { transform: string }) => (
	<g {...props}>
		<path d={FEATHER} />
		<path {...line} stroke={EDGE} strokeWidth="1.6" d="M.3-5C0-14 0-22 1-31M.2-12l4-4M.1-12l-3.4-4M.2-19l4.3-4M.2-19l-3.6-4" />
	</g>
);

/** The four skills: two swallows, the archer and his two doubles, feathers that come back, and wings. */
const skills = [
	<>
		<path transform="translate(42 20) rotate(52) scale(.86)" d={SWALLOW} />
		<path transform="translate(20 45) rotate(232) scale(.86)" d={SWALLOW} />
		<path {...line} strokeWidth="3" opacity=".6" d="M24 7C14 11 8 18 6 27M40 57c10-4 16-11 18-20" />
	</>,
	<g transform="translate(-2)">
		<path {...line} strokeWidth="3" opacity=".35" d="M12 6C28 14 28 50 12 58Z" />
		<path {...line} strokeWidth="3.4" opacity=".6" d="M22 6C38 14 38 50 22 58Z" />
		<path {...line} strokeWidth="5" d="M33 5C52 14 52 50 33 59" />
		<path {...line} strokeWidth="2" d="M33 5 23 32 33 59" />
		<path stroke={EDGE} strokeWidth="1.6" d="M29 29.5H62L58 22.5 76 32 58 41.5 62 34.5H29Z" transform="translate(-10)" />
	</g>,
	<>
		<Feather transform="translate(25 57) rotate(24) scale(1.12)" />
		<path {...line} strokeWidth="4.4" d="M40 57C54 54 61 42 57 30 54 21 46 16 37 17" />
		<path d="M42 8 28 17 42 26Z" />
	</>,
	<>
		{[1, -1].flatMap((side) => [[112, 0.62], [92, 0.74], [73, 0.84], [55, 0.92], [38, 0.98]].map(([turn, size]) => <path key={side * turn!} stroke={EDGE} strokeWidth="1.3" transform={`translate(${32 + side * 2} 47) rotate(${side * turn!}) scale(${size})`} d={FEATHER} />))}
		<path stroke={EDGE} strokeWidth="2" d="M32 6 39 20 34.5 18V52L38 60 32 57 26 60 29.5 52V18L25 20Z" />
	</>
];

export function Skill({ skill }: { skill: number }) {
	return (
		<svg viewBox="0 0 64 64" width="1em" height="1em" fill="currentColor" aria-hidden="true">
			{skills[skill]}
		</svg>
	);
}

/** A feather in the wind: the plain shot. */
export function Shot() {
	return (
		<svg viewBox="0 0 64 64" width="1em" height="1em" fill="currentColor" aria-hidden="true">
			<Feather transform="translate(50 12) rotate(225) scale(1.25)" />
			<path {...line} strokeWidth="3.2" d="M5 20h17c6 0 7-9 1-9-3 0-4 2-4 4" />
			<path {...line} strokeWidth="2.8" opacity=".6" d="M4 30h13M28 58h14c6 0 6-8 1-8-3 0-4 2-4 4" />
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
