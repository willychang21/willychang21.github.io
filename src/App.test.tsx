import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { profile } from './content/profile';
import { route } from './content/route';
import { quests, spots, talents } from './world/game';

// jsdom cannot draw the island, so these also cover the site without 3D: the same screens
// over a still picture.
const records = route.flatMap((stop) => stop.records);
const go = (hash: string) =>
	act(() => {
		location.hash = hash;
		window.dispatchEvent(new HashChangeEvent('hashchange'));
	});
afterEach(() => history.replaceState(null, '', '/'));

describe('App', () => {
	it('opens on a heading that says who Willy is', () => {
		render(<App />);
		expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Willy Chang, software engineer at TikTok');
	});

	it('is the game and nothing else', () => {
		const { container } = render(<App />);
		expect([...container.querySelectorAll('section')].map((s) => s.id)).toEqual(['island']);
	});

	it('opens every job, degree and project from its own link', () => {
		for (const { href, title } of records) {
			history.replaceState(null, '', href);
			const { unmount } = render(<App />);
			expect(within(screen.getByRole('dialog')).getAllByText(title, { exact: false }).length, href).toBeGreaterThan(0);
			unmount();
		}
	});

	it('follows a link that changes while it is open, and ignores one that leads nowhere', () => {
		render(<App />);
		go('#nowhere');
		go('#project-%');
		expect(screen.queryByRole('dialog')).toBeNull();
		go(`#project-${spots[0]!.id}`);
		expect(screen.getByRole('dialog', { name: spots[0]!.title })).toBeInTheDocument();
	});

	it('tells every job, project result and skill in its screens', async () => {
		const user = userEvent.setup();
		render(<App />);
		await user.click(screen.getByRole('button', { name: 'Quests' }));
		for (const { title } of quests) {
			await user.click(screen.getByRole('button', { name: new RegExp(`^${title}`) }));
			expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
		}
		await user.click(screen.getByRole('button', { name: 'Close' }));

		await user.click(screen.getByRole('button', { name: 'Talents' }));
		for (const { name, items } of talents) {
			await user.click(screen.getByRole('button', { name }));
			for (const item of items) expect(screen.getAllByText(item.name).length).toBeGreaterThan(0);
		}
	});

	it('offers email, GitHub and the résumé', async () => {
		const user = userEvent.setup();
		render(<App />);
		await user.click(screen.getByRole('button', { name: 'Contact' }));
		expect(screen.getByRole('link', { name: /write to Willy/ })).toHaveAttribute('href', `mailto:${profile.email}`);
		expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/willychang21');
		const resume = screen.getByRole('link', { name: /résumé/ });
		expect(resume).toHaveAttribute('href', '/resume.pdf');
		expect(resume).toHaveAttribute('download', 'Willy-Chang-Resume.pdf');
	});
});
