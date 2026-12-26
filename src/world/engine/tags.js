// What floats over the fight, as elements of the page: numbers, life bars and exclamation marks.
import * as T from 'three';

export function makeTags() {
	const at = new T.Vector3(),
		bars = new Map(),
		notes = [];
	/** The mark on the critter he has his eyes on. */
	let ring = null,
		ringed = null;
	const make = (host, className) => {
		const e = document.createElement('div');
		e.className = className;
		host.append(e);
		return e;
	};
	return ({ host, S, critters, cam, w, h, dt }) => {
		const put = (e, x, y, z) => {
			at.set(x, y, z).project(cam);
			const on = at.z < 1 && Math.abs(at.x) < 1.1 && Math.abs(at.y) < 1.2;
			e.style.visibility = on ? '' : 'hidden';
			if (on) e.style.transform = `translate(${((at.x / 2 + 0.5) * w).toFixed(1)}px,${((0.5 - at.y / 2) * h).toFixed(1)}px)`;
		};
		for (const hit of S.hits.splice(0)) {
			if (notes.length > 28) notes.shift().e.remove();
			const e = make(host, 'hit');
			const b = document.createElement('b');
			b.textContent = hit.word ?? String(hit.n);
			if (hit.tone) b.style.color = `color-mix(in srgb, ${hit.tone} 62%, white)`;
			if (hit.crit) b.dataset.crit = '';
			if (hit.mine) b.dataset.mine = '';
			if (hit.word) b.dataset.word = hit.soft ? 'soft' : '';
			e.append(b);
			notes.push({ ...hit, e, t: 0 });
		}
		for (let i = notes.length - 1; i >= 0; i--) {
			const q = notes[i];
			q.t += dt;
			put(q.e, q.x, q.y + q.t * 0.5, q.z);
			if (q.t > 1) {
				q.e.remove();
				notes.splice(i, 1);
			}
		}
		const lock = S.shot ? null : S.lock;
		if (lock !== ringed) {
			ring?.remove();
			ring = lock && make(host, 'lock');
			ringed = lock;
		}
		if (ring) put(ring, lock.p.x, lock.p.y + lock.h + 0.7, lock.p.z);
		for (const c of critters) {
			const on = c.gone <= 0 && !S.shot && (c.shown > 0 || c === S.foe || c === S.lock || c === S.over);
			let e = bars.get(c);
			if (!on) {
				if (e) {
					e.remove();
					bars.delete(c);
				}
				continue;
			}
			if (!e) {
				e = make(host, 'foe');
				const p = document.createElement('p');
				p.textContent = `Lv. ${c.lv} ${c.name}`;
				e.append(p, document.createElement('i'), document.createElement('em'));
				bars.set(c, e);
			}
			e.style.setProperty('--hp', String(Math.max(0, c.hp / c.max)));
			e.dataset.said = c.said > 0 ? '!' : '';
			e.toggleAttribute('data-aim', c === S.foe || c === S.lock);
			put(e, c.p.x, c.p.y + c.h + c.tall, c.p.z);
		}
	};
}
