import { profile } from './content/profile';
import { site } from './content/site';
import { Island } from './world/Island';

/** The whole site is the island. Everything about Willy is told in the game's own screens. */
export function App() {
	return (
		<main>
			<Island />
			<p className="on-paper">
				{profile.name}, {profile.role} at {profile.employer}.<br />
				This page is a game. To print the résumé, open {site.url}
				{profile.resume.href}
				<br />
				{profile.email}
			</p>
		</main>
	);
}
