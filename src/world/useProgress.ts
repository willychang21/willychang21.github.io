import { useState } from 'react';

export interface Progress {
	/** Projects opened, by id. */
	found: string[];
	/** Places reached, by name. */
	seen: string[];
}
const KEY = 'island-progress';

function read(): Progress {
	try {
		const { found, seen } = JSON.parse(localStorage.getItem(KEY) ?? '{}');
		const words = (list: unknown) => (Array.isArray(list) ? list.filter((item) => typeof item === 'string') : []);
		return { found: words(found), seen: words(seen) };
	} catch {
		return { found: [], seen: [] };
	}
}

/** What this visitor has found so far. It lasts between visits, where the browser allows that. */
export function useProgress() {
	const [progress, setProgress] = useState(read);
	const add = (kind: keyof Progress, item: string) =>
		setProgress((last) => {
			if (last[kind].includes(item)) return last;
			const next = { ...last, [kind]: [...last[kind], item] };
			try {
				localStorage.setItem(KEY, JSON.stringify(next));
			} catch {
				// Private windows may refuse; the visit goes on without a record.
			}
			return next;
		});
	return [progress, add] as const;
}
