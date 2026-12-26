// What Willy, the critters and the camera cannot pass through. Every solid is an upright
// shape: a circle or a convex outline on the ground, from height `lo` to height `hi`.
const CELL = 12,
	/** The most that anything asks to be kept away from a solid. */
	REACH = 2;

export class Solids {
	constructor() {
		this.all = [];
		this.grid = new Map();
	}
	put(s) {
		this.all.push(s);
		const far = s.R + REACH;
		for (let i = Math.floor((s.x - far) / CELL); i <= Math.floor((s.x + far) / CELL); i++)
			for (let j = Math.floor((s.z - far) / CELL); j <= Math.floor((s.z + far) / CELL); j++) {
				const k = i + ',' + j;
				if (!this.grid.has(k)) this.grid.set(k, []);
				this.grid.get(k).push(s);
			}
		return s;
	}
	/** `soft` lets the camera through: leaves, lamps and fence rails. */
	round(x, z, r, lo, hi, soft = false) {
		return this.put({ x, z, R: r, r, lo, hi, soft });
	}
	/** A box w wide and d deep, turned by ry; (ox, oz) moves it in its own directions. */
	box(x, z, ry, w, d, lo, hi, ox = 0, oz = 0, soft = false) {
		return this.outline(
			[
				[-w / 2, -d / 2],
				[w / 2, -d / 2],
				[w / 2, d / 2],
				[-w / 2, d / 2]
			].map(([a, b]) => [a + ox, b + oz]),
			x,
			z,
			ry,
			lo,
			hi,
			soft
		);
	}
	/** A convex outline, its corners in the order +x to +z. */
	outline(corners, x, z, ry, lo, hi, soft = false) {
		const c = Math.cos(ry),
			s = Math.sin(ry),
			P = corners.map(([a, b]) => [x + a * c + b * s, z - a * s + b * c]),
			mx = P.reduce((n, p) => n + p[0], 0) / P.length,
			mz = P.reduce((n, p) => n + p[1], 0) / P.length;
		const E = P.map((p, i) => {
			const q = P[(i + 1) % P.length],
				L = Math.hypot(q[0] - p[0], q[1] - p[1]),
				nx = (q[1] - p[1]) / L,
				nz = -(q[0] - p[0]) / L;
			return [nx, nz, nx * p[0] + nz * p[1]];
		});
		return this.put({ x: mx, z: mz, R: Math.max(...P.map((p) => Math.hypot(p[0] - mx, p[1] - mz))), P, E, lo, hi, soft });
	}
	near(x, z) {
		return this.grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) ?? [];
	}
	/** Trunks, posts and small rocks. They turn see-through when they come between the camera and Willy. */
	static slim(s) {
		return s.r < 1.7 && !s.soft;
	}
	/** How far (x, z) is outside solid s, negative inside, and which way is out. */
	static out(s, x, z) {
		if (s.r !== undefined) {
			const dx = x - s.x,
				dz = z - s.z,
				d = Math.hypot(dx, dz);
			return d > 1e-6 ? [d - s.r, dx / d, dz / d] : [-s.r, 1, 0];
		}
		let best = [-Infinity, 1, 0];
		for (const [nx, nz, k] of s.E) {
			const d = nx * x + nz * z - k;
			if (d > best[0]) best = [d, nx, nz];
		}
		return best;
	}
	/** Moves `p` out of everything a body `pad` wide covers between heights y and y + tall. Returns the last solid touched. */
	clear(p, y, tall, pad) {
		let hit = null;
		for (let n = 0; n < 6; n++) {
			let moved = false;
			for (const s of this.near(p.x, p.z)) {
				if (y >= s.hi || y + tall <= s.lo) continue;
				const [d, nx, nz] = Solids.out(s, p.x, p.z);
				if (d >= pad - 1e-4) continue;
				p.x += nx * (pad - d);
				p.z += nz * (pad - d);
				hit = s;
				moved = true;
			}
			if (!moved) break;
		}
		return hit;
	}
	/** The solid that holds the point (x, y, z), if one does. `hard` leaves out what does not stop the camera: soft and slim ones. */
	at(x, y, z, pad = 0, hard = false) {
		return this.near(x, z).find((s) => !(hard && (s.soft || Solids.slim(s))) && y > s.lo - pad && y < s.hi + pad && Solids.out(s, x, z)[0] < pad) ?? null;
	}
}
