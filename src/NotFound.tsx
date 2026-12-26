import { profile } from './content/profile';
import styles from './NotFound.module.css';

export function NotFound() {
	return (
		<main className={styles.page}>
			<p className={styles.code}>404</p>
			<h1>This place isn’t on the map.</h1>
			<p>The link may be out of date.</p>
			<div className={styles.links}>
				<a href="/">Back to the island</a>
				<a href={`mailto:${profile.email}`}>Write to {profile.name.split(' ')[0]}</a>
			</div>
		</main>
	);
}
