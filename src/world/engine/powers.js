// What happens to Willy and to whoever he meets: blows given and taken, falls, greetings, getting his
// breath back. How he shoots, and his four skills, are in archer.js; which part of the résumé each
// skill stands for is content: src/world/skills.ts, in the same order.
import { makeArcher } from './archer.js';
import { KINDS } from './beasts.js';
import { rgb } from './fx.js';
import { hex } from './kit.js';
import { makeSeek } from './seek.js';

/** Seconds before each skill can be used again. */
export const COOLDOWN = [8, 10, 12, 20];
const WHITE = [1, 1, 1],
	GOLD = '#ff9d1f',
	CREAM = '#ffedb8',
	STEEL = '#3fd6cf';
const mix = (a, b, t) => a + (b - a) * t;

export function makePowers({ SM, at, solids, scene, S, critters, fx, hero, still, lite, ground }) {
	const { R, spark, burst, circle, ribbon, pillar, ripple, orb, flare } = fx;
	S.ready = [0, 0, 0, 0];
	S.tally = 0;
	S.max = 1200;
	S.hp = S.max;
	/** Numbers for the page to show where a blow lands. */
	S.hits = [];
	const plan = [];
	/** A sound, by its name, from a place on the island. The page sets S.sound; without it the island is silent. */
	const cry = (name, x, y, z, loud) => S.sound?.(name, x, y, z, loud);
	const mine = (name, loud) => cry(name, S.p.x, S.p.y + 1, S.p.z, loud);
	const after = (secs, f) => plan.push([secs, f]);
	const shake = (n) => (S.shake = Math.max(S.shake ?? 0, still ? 0 : n));

	/** One blow on one critter: damage, sparks, a number, and the end of it if that was the last. */
	const hit = (c, much, tone, dx, dz, up = 0) => {
		const crit = R() > 0.55,
			n = Math.round(much * (crit ? 2.1 : 1) * (0.92 + R() * 0.16)),
			y = c.p.y + c.h + 0.55;
		S.hits.push({ x: c.p.x + (R() - 0.5) * 0.5, y: y + 0.5, z: c.p.z + (R() - 0.5) * 0.5, n, crit, tone });
		flare(c.p.x, y, c.p.z, crit ? 1.5 : 1, 0.22, tone, '#ffffff', 0.7);
		burst(c.p.x, y, c.p.z, 8, [rgb(tone), WHITE], 4.5, 0.2, 0.4, 1);
		if (!critters.hurt(c, n, dx, dz, up)) return;
		S.tally++;
		S.won = 2.5;
		S.hold = still ? 0 : 0.07;
		// it is thrown clear, and bursts where it gets to
		c.burst = () => shed(c, tone);
	};
	const shed = (c, tone) => {
		const y = c.p.y + c.h + 0.7;
		cry('burst', c.p.x, y, c.p.z);
		after(0.55, () => mine('gain'));
		burst(c.p.x, y, c.p.z, 30, KINDS[c.code].bits.map(hex), 4.6, 0.18, 1, 2, 11);
		burst(c.p.x, y, c.p.z, 12, [rgb(GOLD), WHITE], 2.8, 0.42, 0.8, 1);
		orb(c.p.x, y, c.p.z, 1.8, 0.4, tone, '#ffffff');
		flare(c.p.x, y, c.p.z, 2.2, 0.3, GOLD, '#ffffff', 0.9);
		// what it leaves behind flies to him
		for (let i = 0; i < 5; i++) {
			const from = [c.p.x, y, c.p.z],
				a = R() * 6.28,
				w = 0.35 + i * 0.07;
			after(0.25, () =>
				ribbon(0.05, GOLD, CREAM, (t) => {
					const k = t / w;
					if (k > 1) return null;
					return [mix(from[0] + Math.sin(a) * k * 1.6, S.p.x, k * k), mix(from[1] + Math.sin(k * 3.1) * 1.2, S.p.y + 1, k * k), mix(from[2] + Math.cos(a) * k * 1.6, S.p.z, k * k)];
				}, w + 0.25, 0.25)
			);
		}
	};
	const area = (x, z, r, much, tone, push = 4, up = 0) => {
		const all = critters.within(x, z, r);
		all.forEach((c) => {
			const dx = c.p.x - x,
				dz = c.p.z - z,
				d = Math.hypot(dx, dz) || 1;
			hit(c, much, tone, (dx / d) * push, (dz / d) * push, up);
		});
		return all.length;
	};

	/** Starts one of his acts (acts.js) for `secs`; `still` of those his feet stay put, and in `stun` he can do nothing else. */
	const play = (name, secs, feet = 0, stun = 0) => {
		S.act = name;
		S.actT = 0;
		S.cast = secs;
		S.busy = Math.max(S.busy ?? 0, feet);
		S.stun = Math.max(S.stun, stun);
	};
	const archer = makeArcher({ cry, SM, scene, at, solids, S, critters, fx, hero, still, lite, hit, area, after, shake, play });
	const { skills } = archer,
		seek = makeSeek({ S, list: critters.list, clear: (c) => archer.clear([S.p.x, S.p.y + 1.4, S.p.z], [c.p.x, c.p.y + 0.62, c.p.z]) });
	/** One shot. If the critter he has his eyes on is out of range, he goes after it first. */
	const attack = () => {
		if (S.lock && !S.foe && S.goal == null && !S.air && !seek.ready(S.lock)) {
			seek.chase(S.lock, 'shot');
			return true;
		}
		// shooting while he walks up to it: he goes on walking
		if (S.foe && S.only === 'look' && !seek.ready(S.foe)) S.only = 'shot';
		return archer.attack();
	};
	/** Tab: the next critter. False if nobody is about. */
	const next = () => {
		if (S.out > 0 || S.lift) return false;
		const c = seek.seek();
		if (c) mine('lock', 0.8);
		else S.hits.push({ x: S.p.x, y: S.p.y + 2, z: S.p.z, word: 'No critters nearby', soft: true });
		return Boolean(c);
	};
	/** Whether his hands are free for something that does not matter. */
	const idle = () => !archer.busy() && !S.busy && !S.stun && S.cast <= 0.1 && !S.air && !S.lift;
	/** A ghost of light where he was, for what is too quick to see. */
	const ghost = (a, b) => {
		const { x, y, z } = S.p;
		for (let i = 0; i < 12; i++) spark(x + (R() - 0.5) * 0.5, y + 0.15 + i * 0.13, z + (R() - 0.5) * 0.5, 0, 0.2, 0, 0.42, 0.4, rgb(i % 3 ? a : b));
	};
	/** Beaten: he sinks to his knees and the critters lose interest. The page takes him to a waypoint, where he gets up again. */
	const faint = () => {
		play('down', 3, 3, 3);
		S.safe = 6;
		S.out = 3.2;
		S.to = S.foe = null;
		mine('faint');
		S.hits.push({ x: S.p.x, y: S.p.y + 2, z: S.p.z, word: 'Out of energy' });
	};
	/** Somebody's attack, from (x, z), has reached him. A `heavy` one takes him off his feet. */
	S.struck = (much, x, z, heavy = false) => {
		if (S.safe > 0 || S.auto) return;
		const dx = S.p.x - x,
			dz = S.p.z - z,
			d = Math.hypot(dx, dz) || 1,
			ax = dx / d,
			az = dz / d;
		if (S.dash > 0) {
			// at the last moment: a turn on one foot, and time slows for the others
			S.hits.push({ x: S.p.x, y: S.p.y + 1.9, z: S.p.z, word: 'Dodged' });
			S.safe = 0.7;
			mine('dodge');
			ghost(STEEL, '#ffffff');
			play('evade', 0.5, 0.2);
			S.freeze = still ? 0 : 0.35;
			ripple(S.p.x, S.p.z, 2.4, 0.5, 0.5, STEEL, '#ffffff');
			return;
		}
		if (archer.ward(ax, az)) {
			S.hits.push({ x: S.p.x, y: S.p.y + 1.9, z: S.p.z, word: 'Blocked' });
			S.safe = 0.25;
			if (idle()) {
				S.yaw = Math.atan2(-ax, -az);
				play('guard', 0.45, 0.2);
			}
			S.px += ax * 2;
			S.pz += az * 2;
			return;
		}
		const n = Math.round(much * (0.9 + R() * 0.2)),
			y = S.p.y + 1.05;
		S.hp = Math.max(0, S.hp - n);
		S.hurt = heavy ? 0.9 : 0.65;
		mine(heavy ? 'struck-hard' : 'struck');
		S.pain = 1;
		S.calm = 0;
		S.hits.push({ x: S.p.x, y: S.p.y + 1.9, z: S.p.z, n, mine: true });
		// where it caught him
		flare(S.p.x - ax * 0.35, y, S.p.z - az * 0.35, heavy ? 1 : 0.65, 0.2, '#ff6a4a', '#ffffff', 0.9);
		burst(S.p.x - ax * 0.3, y, S.p.z - az * 0.3, heavy ? 18 : 9, [[1, 0.5, 0.36], [1, 0.86, 0.6], WHITE], heavy ? 6 : 4, 0.2, 0.42, 1);
		S.hold = still ? 0 : heavy ? 0.09 : 0.05;
		if (!S.hp) return faint();
		// room behind him to fall, or he only staggers
		let room = !S.air || !S.fly;
		for (let q = 0.4; q < 3.6; q += 0.4) {
			const X = S.p.x + ax * q,
				Z = S.p.z + az * q;
			if (Math.abs(at(X, Z) - S.p.y) > 0.35 + q * 0.6 || solids.at(X, S.p.y + 0.5, Z, 0.35)) room = false;
		}
		if (heavy && room) {
			S.yaw = Math.atan2(-ax, -az);
			archer.drop();
			play('knock', 2, 2, 1.75);
			S.safe = 2.6;
			S.px += ax * 7;
			S.pz += az * 7;
			S.to = null;
			shake(0.42);
			after(0.46, () => {
				mine('fall');
				ripple(S.p.x + ax * 0.8, S.p.z + az * 0.8, 1.9, 0.45, 0.45, '#d8c8a0', CREAM);
				burst(S.p.x + ax * 0.8, S.p.y + 0.15, S.p.z + az * 0.8, 14, [[0.6, 0.56, 0.44], [0.75, 0.7, 0.55]], 2.6, 0.3, 0.6, 0, 3);
				shake(0.16);
			});
			return;
		}
		// which side it came from decides how he takes it
		const side = Math.atan2(Math.sin(Math.atan2(-ax, -az) - S.yaw), Math.cos(Math.atan2(-ax, -az) - S.yaw)),
			way = Math.abs(side) < 0.8 ? 'F' : Math.abs(side) > 2.35 ? 'B' : side > 0 ? 'L' : 'R';
		S.safe = 0.7;
		// a blow does not stop a skill, only a shot
		if (S.busy < 0.05) {
			archer.drop();
			play(`flinch${way}`, 0.48, heavy ? 0.42 : 0.24, heavy ? 0.42 : 0.2);
		}
		S.px += ax * (heavy ? 7 : 4.5);
		S.pz += az * (heavy ? 7 : 4.5);
		shake(heavy ? 0.34 : 0.2);
	};
	/** What his legs and the wing report. */
	S.on = (what, hard = 0) => {
		const { x, y, z } = S.p;
		if (what === 'jump') {
			// a push off the ground, and no more
			mine('jump', 0.7);
			for (let i = 0; i < 8; i++) spark(x, y + 0.08, z, Math.sin(i * 0.785) * 1.5, 0.4, Math.cos(i * 0.785) * 1.5, 0.34, 0.35, [0.55, 0.53, 0.42]);
		} else if (what === 'open') {
			play('open', 0.55);
			mine('open');
			ghost('#ffffff', '#9fdcff');
			circle(x, z, 1.5, 0.7, '#7fd0ff', '#ffffff', { n: 5, y: y + 0.1, spin: 5 });
			[-1, 1].forEach((e) =>
				ribbon(0.06, '#9fdcff', '#ffffff', (t) => (t > 1 || !S.fly ? null : [S.p.x + Math.cos(S.yaw) * e * 1.6, S.p.y + 2.15, S.p.z - Math.sin(S.yaw) * e * 1.6]), 1.5, 0.4)
			);
		} else if (what === 'launch') {
			play('launch', 1.25);
			mine('launch');
			circle(x, z, 3, 1.5, STEEL, '#ffffff', { n: 8, spin: 4 });
			// the wind comes in to him from all round
			for (let i = 0; i < 5; i++) {
				const a = i * 1.257;
				after(i * 0.12, () => ribbon(0.07, STEEL, '#ffffff', (t) => (t > 0.8 ? null : [S.p.x + Math.sin(a + t * 6) * (3.2 - t * 3.6), S.p.y + 0.2 + t * 1.2, S.p.z + Math.cos(a + t * 6) * (3.2 - t * 3.6)]), 1.1, 0.3));
			}
		} else if (what === 'soar') {
			play('soar', 1.05);
			mine('soar');
			pillar(x, y, z, 1.3, 12, 0.8, STEEL, '#ffffff');
			ripple(x, z, 5.5, 1.8, 0.8, '#bfe6ff', '#ffffff');
			burst(x, y + 0.2, z, 26, [[0.6, 0.57, 0.45], [0.8, 0.9, 1]], 5, 0.42, 0.8, 0, 3);
			shake(0.3);
			[0, 2.09, 4.19].forEach((a) => ribbon(0.09, '#bfe6ff', '#ffffff', (t) => (t > 1.2 ? null : [S.p.x + Math.sin(a + t * 9) * 0.8, S.p.y + 0.3, S.p.z + Math.cos(a + t * 9) * 0.8]), 1.7, 0.5));
		} else if (what === 'land') {
			if (hard > 13) {
				play('landHard', 0.75, 0.5);
				mine('fall');
				ripple(x, z, 3.2, 0.7, 0.55, '#e6d9b0', '#ffffff');
				shake(0.22);
			} else {
				if (hard > 4) play('land', 0.28);
				mine('land', Math.min(1, 0.4 + hard * 0.06));
			}
		} else if (what === 'touch') {
			play('touch', 0.45);
			mine('land', 0.6);
		}		else if (what === 'dash') {
			archer.drop();
			play('dash', 0.4);
			mine('dash');
			ghost(STEEL, '#ffffff');
			ripple(x, z, 1.7, 0.35, 0.3, STEEL, '#ffffff');
		}
	};
	/** To somebody he meets: Bit, a star, or a critter that has not minded him. */
	const meet = (x, z, how) => {
		if (!idle()) return;
		S.yaw = Math.atan2(x - S.p.x, z - S.p.z);
		play(how, { greet: 1.2, reach: 1.7, pat: 1.8 }[how], how === 'pat' ? 1.5 : 0.4);
	};
	/** Makes a friend of a dozing critter close by: it wakes, and follows him for a while. */
	const pat = () => {
		const c = critters.tame(S);
		if (!c || !idle()) return false;
		S.to = S.foe = null;
		// down to its height, an arm's length away
		const a = Math.atan2(S.p.x - c.p.x, S.p.z - c.p.z);
		S.px += Math.sin(a) * Math.max(0, c.r + 0.75 - Math.hypot(S.p.x - c.p.x, S.p.z - c.p.z)) * 3;
		S.pz += Math.cos(a) * Math.max(0, c.r + 0.75 - Math.hypot(S.p.x - c.p.x, S.p.z - c.p.z)) * 3;
		meet(c.p.x, c.p.z, 'pat');
		after(0.8, () => critters.befriend(c));
		return true;
	};

	/** Uses a skill, by its place in the list. False while it is still recharging. */
	const cast = (i) => {
		if (S.ready[i] > 0 || archer.busy() || S.stun > 0 || S.out > 0 || S.busy > 0.35 || (S.air && S.fly)) return false;
		S.ready[i] = COOLDOWN[i];
		skills[i]();
		// the camera stands back for a moment to take it in
		S.wideFor = [2.2, 1.4, 1.8, 0][i];
		return true;
	};
	const arrive = () => {
		const { x, y, z } = S.p;
		mine('arrive');
		circle(x, z, 3.2, 1.6, STEEL, '#ffffff', { n: 8, spin: 2 });
		pillar(x, y, z, 1.1, 9, 0.9, STEEL, '#ffffff');
		ripple(x, z, 4, 2.2, 0.9, STEEL, '#ffffff');
		for (let i = 0; i < 34; i++) {
			const a = R() * 6.28,
				r = 0.4 + R() * 0.7;
			spark(x + Math.sin(a) * r, y + R() * 1.6, z + Math.cos(a) * r, 0, 1.6 + R() * 2.4, 0, 0.32, 0.9, i % 2 ? rgb(STEEL) : WHITE, 1);
		}
	};

	let dust = 0,
		aloft = 0,
		bored = 0,
		fought = false,
		foot = 0,
		mark = null;
	const step = (dt) => {
		for (let i = 0; i < 4; i++) S.ready[i] = Math.max(0, S.ready[i] - dt);
		for (let i = plan.length - 1; i >= 0; i--) if ((plan[i][0] -= dt) <= 0) plan.splice(i, 1)[0][1]();
		S.wideFor = Math.max(0, (S.wideFor ?? 0) - dt);
		S.busy = Math.max(0, (S.busy ?? 0) - dt);
		S.actT = (S.actT ?? 0) + dt;
		S.safe = Math.max(0, (S.safe ?? 0) - dt);
		S.shake = (S.shake ?? 0) * Math.exp(-dt * 6);
		S.flash = Math.max(0, (S.flash ?? 0) - dt * 2.2);
		S.hurt = Math.max(0, (S.hurt ?? 0) - dt * 1.6);
		S.pain = Math.max(0, (S.pain ?? 0) - dt * 2.4);
		S.out = Math.max(0, (S.out ?? 0) - dt);
		// the last of them is beaten: a fist in the air
		if (S.fight) fought = true;
		else if (fought && idle() && S.sp < 1 && S.goal == null) {
			if (S.won > 0) {
				play('cheer', 1.5);
				mine('won');
			}
			fought = false;
		}
		S.won = Math.max(0, (S.won ?? 0) - dt);
		// left to himself he looks round, stretches, or sees to his glasses
		bored = idle() && S.sp < 0.3 && !S.fight && !S.auto && S.see == null && !still ? bored + dt : 0;
		if (bored > 7) {
			bored = -5;
			const act = ['scan', 'stretch', 'glasses'][Math.floor(R() * 3)];
			play(act, { scan: 3.1, stretch: 2.6, glasses: 1.4 }[act]);
		}
		if ((S.act === 'scan' || S.act === 'stretch') && S.sp > 0.5) S.cast = Math.min(S.cast, 0.1);
		// he gets his breath back once things are quiet
		S.calm = S.fight || S.out ? 0 : (S.calm ?? 0) + dt;
		if (S.calm > 3) S.hp = Math.min(S.max, S.hp + S.max * 0.22 * dt);
		// one click on a critter, and he sees it through
		if (S.foe) {
			if (S.foe.gone > 0) S.foe = S.only = null;
			else {
				const c = S.foe,
					sees = Math.hypot(c.p.x - S.p.x, c.p.z - S.p.z) < 13 && archer.clear([S.p.x, S.p.y + 1.4, S.p.z], [c.p.x, c.p.y + 0.62, c.p.z]);
				// near enough to shoot from; or, with something between them, he goes on
				S.reach = sees ? 11 : 2.2;
				if (sees && S.only === 'look') S.foe = S.only = null;
				else if (sees && !S.busy && !S.load && archer.attack() && S.only) S.foe = S.only = null;
			}
		}
		seek.step(dt);
		// where he was sent
		if (S.to && !S.foe && mark?.to !== S.to) {
			mark = circle(S.to.x, S.to.z, 0.75, 60, GOLD, CREAM, { n: 4, spin: 2.4 });
			mark.to = S.to;
			ripple(S.to.x, S.to.z, 1.1, 0.35, 0.4, GOLD, CREAM);
		} else if (mark && mark.to !== S.to) {
			mark.secs = Math.min(mark.secs, mark.t + 0.25);
			mark = null;
		}
		// a sound for each foot, twice round of his legs
		const pace = Math.floor(S.ph * 2 + 0.25);
		if (pace !== foot && !S.air && S.sp > 1.2) mine(`step-${ground(S.p.x, S.p.z)}`, 0.45 + Math.min(1, S.sp / 10) * 0.4);
		foot = pace;
		// dust from running feet, and from a landing
		dust += S.air ? 0 : S.sp * dt;
		if (dust > 1.7) {
			dust = 0;
			for (let i = 0; i < 2; i++) spark(S.p.x + (R() - 0.5) * 0.4, S.p.y + 0.1, S.p.z + (R() - 0.5) * 0.4, (R() - 0.5) * 0.6, 0.7, (R() - 0.5) * 0.6, 0.34, 0.45, [0.5, 0.48, 0.38]);
		}
		if (aloft && !S.air) for (let i = 0; i < 14; i++) spark(S.p.x, S.p.y + 0.1, S.p.z, Math.sin(i * 0.45) * 2.6, 0.5, Math.cos(i * 0.45) * 2.6, 0.5, 0.45, [0.55, 0.53, 0.42]);
		aloft = S.air;
		if (S.dash) for (let i = 0; i < 3; i++) spark(S.p.x, S.p.y + 0.3 + R() * 1.4, S.p.z, 0, 0, 0, i > 1 ? 0.14 : 0.4, 0.35, rgb(STEEL), i > 1 ? 3 : i);
		archer.step(dt, S.sp > 1 && !S.air);
		fx.step(dt);
	};
	const draw = (px) => {
		fx.draw(px);
		archer.draw();
	};
	return { cast, attack, seek: next, chase: seek.chase, step, draw, arrive, meet, pat };
}
