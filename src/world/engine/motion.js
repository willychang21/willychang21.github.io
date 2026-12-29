// How Willy moves: running, jumping, gliding, flying to a city, and staying out of things.
// Nothing here draws, so the tests can fly him around the whole island.
import { CX, CZ, HALF, STOPS } from './terrain.js';
import { Solids } from './solids.js';

export const WIDE = 0.42,
	TALL = 1.8;
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function makeMotion({ at, solids, still = false }) {
	const S = {
		p: { x: 0, y: at(0, 0), z: 0 },
		vy: 0,
		yaw: Math.PI - 0.12,
		sp: 0,
		ph: 0,
		cy: 0.06,
		cp: 0.1,
		air: 0,
		fly: 0,
		bank: 0,
		k: {},
		t: 0,
		goal: null,
		auto: !still,
		wait: 3.2,
		next: 0,
		lk: null,
		d: 4.8,
		// a shove that dies away: off a roof, or from a critter
		px: 0,
		pz: 0,
		// seconds spent getting nowhere on the way to a city
		stuck: 0,
		// how long ago he ran into a cliff, and its direction
		wall: 9,
		dash: 0,
		cast: 0,
		lift: 0,
		// where a click sent him, the critter he is after, and whether he is sprinting
		to: null,
		foe: null,
		run: false,
		// seconds left of a skill in which his feet stay put
		busy: 0,
		// ids of the projects whose star has been opened
		found: [],
		// 1 after teleporting, while he takes in the view
		gaze: 0,
		// how much of its distance the camera keeps, when a wall is behind it
		zoom: 1,
		// seconds in which he is knocked about and can do nothing
		stun: 0,
		// told of a jump, the wing opening or folding, the start of a long flight, and a landing (and how hard)
		on: null
	};
	/** The top of whatever is right under a body at height y, or -Infinity. */
	const under = (x, z, y) => {
		let top = -Infinity,
			on = null;
		for (const s of solids.near(x, z))
			if (s.hi <= y + 0.02 && s.hi > top && Solids.out(s, x, z)[0] < WIDE) {
				top = s.hi;
				on = s;
			}
		return [top, on];
	};
	const jump = () => {
		if (S.stun > 0) return;
		if (S.air) {
			S.fly = S.fly ? 0 : 1;
			// opening it lifts him a little: this is flying, no longer a jump
			if (S.fly) S.vy = Math.max(S.vy, 4.2);
			S.on?.(S.fly ? 'open' : 'fold');
			return;
		}
		S.vy = 7.4;
		S.air = 1;
		S.on?.('jump');
		// against a cliff, a jump carries him to the top
		if (S.wall < 0.4) {
			let top = S.p.y;
			for (let d = 1; d < 14; d++) top = Math.max(top, at(S.p.x + Math.sin(S.yaw) * d, S.p.z + Math.cos(S.yaw) * d));
			S.vy = Math.sqrt(34 * (Math.min(top - S.p.y, 24) + 2));
		}
	};
	/** Sends him to a point on the ground, `near` metres short of it. */
	const walk = (x, z, near = 0.4) => {
		const p = { x, z };
		solids.clear(p, at(x, z), TALL, WIDE + 0.1);
		Object.assign(S, { to: { ...p, near }, foe: null, see: null, gaze: 0, stuck: 0, far: Infinity });
	};
	/** A quick step to the side or ahead, in which nothing can touch him. */
	const dash = () => {
		if (S.dash || S.busy > 0.2 || S.stun > 0 || S.tired) return;
		S.dash = 0.26;
		S.tired = 0.55;
		S.on?.('dash');
	};
	const go = (i) => {
		S.to = S.foe = null;
		S.goal = i;
		S.stuck = 0;
		S.far = Math.hypot(STOPS[i].x + STOPS[i].ox - S.p.x, STOPS[i].z + STOPS[i].oz - S.p.z);
		if (S.far > 40) {
			S.launch = 1.1;
			if (!S.air) S.on?.('launch');
		}
	};
	const teleport = (x, z, toX, toZ, up = 0) => {
		Object.assign(S, { goal: null, see: null, to: null, foe: null, launch: 0, sink: 0, auto: false, vy: 0, air: 0, fly: 0, sp: 0, px: 0, pz: 0, lk: null, bank: 0, k: {} });
		S.p.x = x;
		S.p.z = z;
		solids.clear(S.p, at(x, z), TALL, WIDE);
		S.p.y = at(S.p.x, S.p.z);
		S.yaw = Math.atan2(toX - S.p.x, toZ - S.p.z);
		S.cy = S.yaw + Math.PI + 0.1;
		S.cp = 0.02;
		S.gaze = 1;
		if (up) {
			S.p.y += up;
			S.air = S.fly = 1;
			S.cp = 0.42;
		}
	};
	/** Bends a flight path around what stands in it. */
	const around = (want, far, reach = 16) => {
		const fx = Math.sin(want),
			fz = Math.cos(want);
		let bend = 0;
		for (const s of solids.all) {
			if (S.p.y > s.hi + 1 || S.p.y + TALL < s.lo - 1) continue;
			const dx = s.x - S.p.x,
				dz = s.z - S.p.z,
				room = s.R + (reach > 9 ? 1.8 : 0.7),
				ahead = dx * fx + dz * fz;
			if (ahead < 0 || ahead > room + reach || ahead - s.R > far) continue;
			const side = dx * fz - dz * fx;
			if (Math.abs(side) >= room) continue;
			const b = Math.atan2(room - Math.abs(side), Math.max(2, ahead - s.R * 0.5));
			if (b > Math.abs(bend)) bend = side > 0 ? -b : b;
		}
		return want + clamp(bend, -1.3, 1.3);
	};
	const step = (dt) => {
		S.t += dt;
		S.wall += dt;
		S.stun = Math.max(0, S.stun - dt);
		S.dash = Math.max(0, S.dash - dt);
		S.tired = Math.max(0, (S.tired ?? 0) - dt);
		S.cast = Math.max(0, S.cast - dt);
		const k = S.k;
		let want = null,
			sp = 0;
		const ix = (k.r || 0) - (k.l || 0),
			iz = (k.u || 0) - (k.d || 0);
		if (S.auto && S.goal == null) {
			S.wait -= dt;
			if (S.wait < 0) {
				go(S.next);
				S.next = (S.next + 1) % 4;
			}
		}
		if (S.goal != null) {
			const g = STOPS[S.goal],
				dx = g.x + g.ox - S.p.x,
				dz = g.z + g.oz - S.p.z,
				d = Math.hypot(dx, dz);
			want = around(Math.atan2(dx, dz), d);
			sp = S.launch && !S.air ? 0 : S.air ? Math.min(26, 5 + d * 0.45) : 6.4;
			if (S.launch) {
				S.launch -= dt;
				if (S.launch <= 0) {
					S.launch = 0;
					S.vy = 23;
					S.air = 1;
					S.on?.('soar');
				}
			}
			if (d < 44 && S.fly) S.sink = clamp((S.p.y - at(S.p.x, S.p.z)) / (d / 13), 3, 13);
			// getting nowhere: up and over
			S.stuck = d < S.far - 0.5 ? 0 : S.stuck + dt;
			S.far = Math.min(S.far, d);
			if (S.stuck > 2.5) {
				S.stuck = 0;
				S.far = d;
				S.vy = 17;
				S.air = 1;
				S.sink = 0;
			}
			S.see = null;
			if (d < 3) {
				S.see = S.goal;
				S.gaze = 0;
				S.goal = null;
				S.wait = 11;
				sp = 0;
				want = null;
			}
		} else if ((ix || iz) && S.busy > 0) {
			// his feet stay where they are while he uses a skill
			S.see = null;
		} else if (ix || iz) {
			S.to = S.foe = S.only = null;
			S.see = null;
			S.gaze = 0;
			want = S.cy + Math.atan2(ix, -iz);
			sp = S.air ? 14 : (S.run ? 10.5 : 6.4) * Math.min(1, Math.hypot(ix, iz));
			// without a mouse to look with, the camera comes round by itself
			if (iz >= 0 && !S.mouse) S.cy -= ix * dt * 0.75;
		}
		if (S.goal == null && (S.foe || S.to) && !(S.busy > 0)) {
			const g = S.foe ? S.foe.p : S.to,
				dx = g.x - S.p.x,
				dz = g.z - S.p.z,
				d = Math.hypot(dx, dz);
			S.see = null;
			if (d <= (S.foe ? (S.reach ?? 2.2) : S.to.near)) {
				if (!S.foe) S.to = null;
			} else {
				want = around(Math.atan2(dx, dz), d, 5);
				sp = Math.min(S.air ? 14 : d > 14 || S.run ? 10 : 6.4, 2 + d * 3);
				// the camera swings round behind him on a long way, not on a short one
				if (d > 9) S.cy += turn(want + Math.PI + 0.16 - S.cy) * Math.min(1, dt * 0.7);
				S.stuck = d < S.far - 0.25 ? 0 : S.stuck + dt;
				S.far = Math.min(S.far, d);
				if (S.stuck > 0.45 && S.wall < 0.3 && !S.air) jump();
				else if (S.stuck > 3) S.to = S.foe = null;
			}
		}
		if (S.dash) {
			sp = 19;
			want ??= S.yaw;
			S.sp = Math.max(S.sp, 15);
		}
		if (S.lift) {
			S.lift = Math.max(0, S.lift - dt);
			sp = 0;
		}
		if (S.see != null) {
			const g = STOPS[S.see],
				a = Math.atan2(g.ox, g.oz) + 0.1;
			S.cy += turn(a - S.cy) * Math.min(1, dt * 1.8);
			if (!S.cast) want = a + 0.5;
			S.cp += (-0.03 - S.cp) * Math.min(1, dt * 1.5);
		} else if (S.goal != null) S.cp += (0.12 - S.cp) * Math.min(1, dt);
		if (want != null) {
			const q = turn(want - S.yaw);
			S.yaw += q * Math.min(1, dt * (S.goal != null && S.air ? 4.5 : S.fly ? 2.6 : 9));
			S.bank += (clamp(q, -0.5, 0.5) - S.bank) * dt * 4;
			if (S.goal != null) S.cy += turn(S.yaw + Math.PI + 0.16 - S.cy) * Math.min(1, dt * 1.3);
		} else S.bank *= 1 - Math.min(1, dt * 4);
		S.sp += (sp - S.sp) * Math.min(1, dt * (S.air ? 2.2 : 7));

		// Sideways. A cliff face stops him, and so does anything solid; he slides along both.
		const fade = Math.exp(-dt * 3.5);
		let mx = Math.sin(S.yaw) * S.sp * dt + S.px * dt,
			mz = Math.cos(S.yaw) * S.sp * dt + S.pz * dt;
		S.px *= fade;
		S.pz *= fade;
		const L = Math.hypot(mx, mz);
		if (L > 1e-5) {
			const e = Math.max(L, 0.45),
				rise = at(S.p.x + (mx / L) * e, S.p.z + (mz / L) * e) - S.p.y;
			if (rise > (S.air ? 0.35 : e * 1.7)) {
				S.wall = 0;
				let gx = at(S.p.x + 0.5, S.p.z) - at(S.p.x - 0.5, S.p.z),
					gz = at(S.p.x, S.p.z + 0.5) - at(S.p.x, S.p.z - 0.5);
				const g = Math.hypot(gx, gz) || 1;
				gx /= g;
				gz /= g;
				const into = Math.max(0, mx * gx + mz * gz);
				mx -= gx * into;
				mz -= gz * into;
				if (at(S.p.x + mx, S.p.z + mz) - S.p.y > (S.air ? 0.35 : Math.hypot(mx, mz) * 1.7 + 0.02)) mx = mz = 0;
				if (S.goal != null) {
					S.vy = Math.max(S.vy, 10);
					S.air = 1;
					S.sink = 0;
				}
			}
		}
		const was = { x: S.p.x, z: S.p.z };
		S.p.x = clamp(S.p.x + mx, CX - HALF + 20, CX + HALF - 20);
		S.p.z = clamp(S.p.z + mz, CZ - HALF + 20, CZ + HALF - 20);
		solids.clear(S.p, S.p.y, TALL, WIDE);
		// wedged between two things: stay where there was room
		if (solids.at(S.p.x, S.p.y + 0.9, S.p.z, WIDE - 0.05) || at(S.p.x, S.p.z) > S.p.y + 1.2) Object.assign(S.p, was);

		const g = at(S.p.x, S.p.z),
			fl = Math.max(g, 0);
		if (g < 0.15 && S.p.y < 2.2) {
			S.vy = 11;
			S.air = 1;
			S.fly = 1;
		}
		if (S.air) {
			S.vy -= (S.lift ? 5 : 17) * dt;
			const hi = S.p.y - fl;
			if (S.vy < 0 && hi > 3 && !S.sink && !S.lift) {
				if (!S.fly) S.on?.('open');
				S.fly = 1;
			}
			if (S.fly && S.vy < -1.7) S.vy += (-(S.sink ? S.sink : g < 1 && hi < 6 ? 0 : 1.7) - S.vy) * Math.min(1, dt * 9);
			const [top, on] = under(S.p.x, S.p.z, S.p.y);
			let y = S.p.y + S.vy * dt;
			if (S.vy > 0)
				for (const s of solids.near(S.p.x, S.p.z))
					if (S.p.y + TALL <= s.lo + 0.02 && y + TALL > s.lo && Solids.out(s, S.p.x, S.p.z)[0] < WIDE) {
						y = s.lo - TALL;
						S.vy = 0;
						// under a tree against a cliff: back out from beneath it
						if (S.goal != null) {
							const [, nx, nz] = Solids.out(s, S.p.x, S.p.z);
							S.px += nx * 9 - Math.sin(S.yaw) * 5;
							S.pz += nz * 9 - Math.cos(S.yaw) * 5;
						}
					}
			S.p.y = y;
			if (S.goal != null && S.fly && hi < 5 && !S.sink) S.vy = Math.max(S.vy, 5);
			if (S.p.y <= g) {
				S.p.y = g;
				S.on?.(S.fly ? 'touch' : 'land', -S.vy);
				S.air = 0;
				S.vy = 0;
				S.fly = 0;
				S.sink = 0;
			} else if (S.p.y < top) {
				// The wind over a roof throws him back up and off the nearest side.
				const [, nx, nz] = Solids.out(on, S.p.x, S.p.z),
					big = top - g > 3;
				S.p.y = top;
				S.vy = big ? 7 : 4.5;
				S.fly = big ? 1 : 0;
				S.sink = 0;
				S.px += nx * (big ? 7 : 4);
				S.pz += nz * (big ? 7 : 4);
			}
		} else {
			if (S.p.y - g > 0.9) S.air = 1;
			else {
				const down = g < S.p.y;
				S.p.y = g;
				// a step downhill can bring him beside something whose top he was above
				if (down && solids.clear(S.p, g, TALL, WIDE)) {
					S.p.y = at(S.p.x, S.p.z);
					if (solids.at(S.p.x, S.p.y + 0.9, S.p.z, WIDE - 0.05)) {
						Object.assign(S.p, was);
						S.p.y = at(was.x, was.z);
					}
				}
			}
		}
		S.ph += ((dt * S.sp) / 3.7) * (S.back ? -1 : 1);
	};
	return { S, step, jump, go, walk, dash, teleport };
}
