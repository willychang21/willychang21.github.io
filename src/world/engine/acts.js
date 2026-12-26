// Everything Willy does with his body besides standing, walking and running. An act is a list of poses,
// [seconds, bones, { hip, turn, pitch, up }], taken one after the other. A bone's angles are x (forward
// and back), y and z; `hip` drops his hips over planted feet, and the rest move all of him: round,
// over backwards (below 0) and off the ground. For the bow there are `pull` (how far it is drawn) and
// `aim` (1: it follows his string hand). `e` is how he gets there: nothing for quick and then soft,
// 1 for soft at both ends, 2 for an even pace, 3 for ever faster.
const S = (x, y, z) => [x, y, z];
/** A long stride, for whatever needs weight behind it. */
const deep = { leftUpperLeg: S(-0.75, 0, 0.12), leftLowerLeg: S(0.75, 0, 0), rightUpperLeg: S(0.55, 0, -0.1), rightLowerLeg: S(0.4, 0, 0), rightFoot: S(0.3, 0, 0) },
	/** Arms down at his sides: where every reaction begins and ends. */
	stand = { rightUpperArm: S(0, 0.05, 1.18), rightLowerArm: S(0, 0.2, 0), leftUpperArm: S(0, -0.05, -1.18), leftLowerArm: S(0, -0.2, 0), chest: S(0, 0, 0), spine: S(0, 0, 0), leftUpperLeg: S(0, 0, 0.04), leftLowerLeg: S(0, 0, 0), rightUpperLeg: S(0, 0, -0.04), rightLowerLeg: S(0, 0, 0) },
	crouch = { leftUpperLeg: S(-1, 0, 0.12), leftLowerLeg: S(1.75, 0, 0), leftFoot: S(-0.6, 0, 0), rightUpperLeg: S(-0.8, 0, -0.12), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(-0.6, 0, 0) },
	kneel = { chest: S(0.6, 0.2, 0), spine: S(0.4, 0.1, 0), head: S(-0.55, 0, 0), rightUpperArm: S(0, 0.95, 1), rightLowerArm: S(0, 0, 0), leftUpperArm: S(0, 0.7, -0.1), leftLowerArm: S(0, -0.2, 0), leftUpperLeg: S(-1.55, 0, 0.15), leftLowerLeg: S(1.75, 0, 0), rightUpperLeg: S(0.1, 0, -0.1), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(0.5, 0, 0) },
	knees = { leftUpperLeg: S(-0.12, 0, 0.12), leftLowerLeg: S(1.7, 0, 0), leftFoot: S(0.75, 0, 0), rightUpperLeg: S(-0.12, 0, -0.12), rightLowerLeg: S(1.7, 0, 0), rightFoot: S(0.75, 0, 0) },
	flung = { rightUpperArm: S(0, 0.9, -0.25), rightLowerArm: S(0, 0.35, 0), leftUpperArm: S(0, -0.9, 0.25), leftLowerArm: S(0, -0.35, 0) },
	tucked = { rightUpperArm: S(0, 0.9, 0.85), rightLowerArm: S(0, 1.6, 0), leftUpperArm: S(0, -0.9, -0.85), leftLowerArm: S(0, -1.6, 0) },
	arrow = { chest: S(-0.12, 0, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, 0.15, -1.42), rightLowerArm: S(0, 0, 0), leftUpperArm: S(0, 0.5, -0.95), leftLowerArm: S(0, -0.1, 0), leftUpperLeg: S(0.1, 0, 0.02), leftLowerLeg: S(0.1, 0, 0), rightUpperLeg: S(-0.45, 0, -0.02), rightLowerLeg: S(1.15, 0, 0), leftFoot: S(0.7, 0, 0), rightFoot: S(0.6, 0, 0) },
	slide = { chest: S(0.3, 0.25, 0), spine: S(0.2, 0, 0), head: S(-0.4, 0, 0), rightUpperArm: S(0, -0.75, 0.55), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -0.8, -0.75), leftLowerArm: S(0, -1.3, 0), leftUpperLeg: S(-1.1, 0, 0.06), leftLowerLeg: S(1, 0, 0), rightUpperLeg: S(0.6, 0, -0.06), rightLowerLeg: S(0.55, 0, 0), rightFoot: S(0.4, 0, 0) },
	/** From the side (1 his left, -1 his right): knocked off his line, arms after him. */
	side = (k) => [
		[0, { ...stand }],
		[0.07, { chest: S(0.1, k * 0.45, k * -0.28), spine: S(0.05, k * 0.2, k * -0.16), head: S(0, k * -0.35, k * 0.2), rightUpperArm: S(0, 0.5, 0.35), rightLowerArm: S(0, 0.9, 0), leftUpperArm: S(0, -0.5, -0.35), leftLowerArm: S(0, -0.9, 0), leftUpperLeg: S(-0.3, 0, k > 0 ? 0.05 : 0.32), leftLowerLeg: S(0.45, 0, 0), rightUpperLeg: S(0.2, 0, k > 0 ? -0.32 : -0.05), rightLowerLeg: S(0.35, 0, 0) }, { hip: -0.08 }],
		[0.24, { chest: S(0.18, k * 0.2, k * -0.12), spine: S(0.1, k * 0.1, k * -0.06), rightUpperArm: S(0, 0.45, 0.7), rightLowerArm: S(0, 0.9, 0), leftUpperArm: S(0, -0.45, -0.7), leftLowerArm: S(0, -0.9, 0), leftUpperLeg: S(-0.3, 0, k > 0 ? 0.05 : 0.25), leftLowerLeg: S(0.5, 0, 0), rightUpperLeg: S(0.2, 0, k > 0 ? -0.25 : -0.05), rightLowerLeg: S(0.4, 0, 0) }, { hip: -0.09 }],
		[0.5, { ...stand }]
	];

// ——— the bow ———
// He stands side on, his left arm to the target. How far round that is, is up to whoever draws him:
// on the move his legs run one way while he shoots another.
/** Side on, looking along the arrow; `e` leans the shot up or down, `open` turns his chest into the draw. */
const torso = (e, open = 0.32) => ({ spine: S(0, 0, e * 0.35), chest: S(0, -open, e * 0.65), neck: S(0, 0.5, 0), head: S(0, 0.72, 0) }),
	bowArm = { leftShoulder: S(0, 0, 0), leftUpperArm: S(-0.35, 0, 0.02), leftLowerArm: S(-0.6, -0.05, 0), leftHand: S(-0.55, 0, 0) },
	stringArm = {
		/** fingers to the string */
		nock: { rightUpperArm: S(0, 1.25, -0.05), rightLowerArm: S(0, 0.75, 0) },
		/** to the corner of his mouth */
		full: { rightUpperArm: S(0, 0.12, -0.12), rightLowerArm: S(0, 2.52, 0) },
		/** thrown open behind him */
		loosed: { rightUpperArm: S(0, -0.42, -0.02), rightLowerArm: S(0, 0.62, 0), rightHand: S(0, 0, -0.35) },
		after: { rightUpperArm: S(0, -0.1, 0.34), rightLowerArm: S(0, 1.15, 0), rightHand: S(0, 0, 0.1) },
		ready: { rightUpperArm: S(0, 1.02, 0.5), rightLowerArm: S(0, 0.95, 0) }
	},
	wide = { leftUpperLeg: S(-0.1, -0.3, 0.3), leftLowerLeg: S(0.12, 0, 0), leftFoot: S(0, 0, 0), rightUpperLeg: S(0.05, 0.2, -0.32), rightLowerLeg: S(0.15, 0, 0), rightFoot: S(0, 0, 0) },
	low = { leftUpperLeg: S(-0.75, 0, 0.55), leftLowerLeg: S(1, 0, 0), leftFoot: S(-0.2, 0, 0), rightUpperLeg: S(-0.1, 0, -0.6), rightLowerLeg: S(0.5, 0, 0), rightFoot: S(0, 0, 0) },
	air = { leftUpperLeg: S(-0.9, 0, 0.2), leftLowerLeg: S(1.4, 0, 0), rightUpperLeg: S(0.25, 0, -0.15), rightLowerLeg: S(0.9, 0, 0), leftFoot: S(0.5, 0, 0), rightFoot: S(0.6, 0, 0) },
	trail = { leftUpperLeg: S(-0.15, 0, 0.06), leftLowerLeg: S(0.45, 0, 0), rightUpperLeg: S(0.3, 0, -0.05), rightLowerLeg: S(0.75, 0, 0), leftFoot: S(0.75, 0, 0), rightFoot: S(0.8, 0, 0) };
/** The seconds from the start of each shot until the arrow leaves. */
export const LOOSE = { shoot1: 0.27, shoot2: 0.25, shoot3: 0.3, shoot4: 0.62, twin: 0.62 };
/** One shot, reach to follow-through: the string goes at `at` seconds. `legs` go from one stance to another. */
const shot = (at, { lean = 0, from = wide, to = from, hip = -0.05, start = hip, pre = null } = {}) => {
	const t = (k) => +(at * k).toFixed(3);
	return [
		[0, { ...bowArm, ...torso(lean, 0.05), ...stringArm.nock, ...from, leftUpperArm: S(-0.35, -0.06, -0.12) }, { hip: start, aim: 0.8, pull: 0 }],
		...(pre ?? []),
		[t(pre ? 0.62 : 0.32), { ...bowArm, ...torso(lean, 0.14), ...stringArm.nock, ...to }, { hip: hip * 0.7 + start * 0.3, aim: 1, pull: 0, e: 1 }],
		[t(0.88), { ...bowArm, ...torso(lean, 0.36), ...stringArm.full, ...to }, { hip, aim: 1, pull: 1, e: 1 }],
		[at, { ...bowArm, ...torso(lean + 0.015, 0.42), ...stringArm.full, ...to }, { hip: hip - 0.015, aim: 1, pull: 1, e: 2 }],
		[at + 0.018, { ...bowArm, ...torso(lean, 0.42), ...stringArm.full, ...to }, { hip: hip - 0.015, aim: 1, pull: 0, e: 2 }],
		// his arm flies back, the bow kicks up and his chest opens
		[at + 0.09, { ...bowArm, ...torso(lean + 0.05, 0.56), ...stringArm.loosed, ...to, leftUpperArm: S(-0.35, 0.04, 0.13), leftHand: S(-0.42, 0, 0.12) }, { hip: hip + 0.02, aim: 0.75, pull: 0 }],
		[at + 0.27, { ...bowArm, ...torso(lean * 0.6, 0.4), ...stringArm.after, ...to, leftUpperArm: S(-0.35, 0, -0.1), leftHand: S(-0.6, 0, -0.1) }, { hip: hip - 0.01, aim: 0.7, pull: 0, e: 1 }],
		// and he waits, the next one already in his fingers
		[at + 0.6, { ...bowArm, ...torso(0, 0.12), ...stringArm.ready, ...to, leftUpperArm: S(-0.35, -0.1, -0.42), leftLowerArm: S(-0.6, -0.25, 0) }, { hip, aim: 0.7, pull: 0, e: 1 }],
		[at + 1.3, { ...bowArm, ...torso(-0.02, 0.1), ...stringArm.ready, ...to, leftUpperArm: S(-0.35, -0.1, -0.45), leftLowerArm: S(-0.6, -0.27, 0) }, { hip: hip - 0.012, aim: 0.7, pull: 0, e: 1 }]
	];
};
/** Acts in which the bow is in his hand, and those of them that follow the target whichever way he runs. */
export const aimed = new Set(['shoot1', 'shoot2', 'shoot3', 'shoot4', 'twin']),
	bowed = new Set([...aimed, 'recall', 'sky']);

export const acts = {
	shoot1: shot(LOOSE.shoot1),
	// a step into it, low
	shoot2: shot(LOOSE.shoot2, { from: wide, to: low, start: -0.06, hip: -0.19, lean: 0.03 }),
	shoot3: shot(LOOSE.shoot3, { from: low, to: wide, start: -0.19, hip: -0.03, lean: 0.06 }),
	// a turn in the air, bow gathered in, and three at once as he comes down
	shoot4: shot(LOOSE.shoot4, {
		from: low, to: low, start: -0.2, hip: -0.24, lean: 0.02,
		pre: [
			[0.09, { ...bowArm, ...torso(0, -0.35), ...stringArm.ready, ...low, leftUpperArm: S(-0.35, -0.5, -0.5) }, { hip: -0.27, aim: 0.6, pull: 0, turn: 0.5, e: 1 }],
			[0.25, { ...bowArm, chest: S(-0.05, -0.2, 0.05), spine: S(0, -0.1, 0), neck: S(0, 0.4, 0), head: S(0, 0.4, 0), rightUpperArm: S(0, 0.95, 0.35), rightLowerArm: S(0, 1.4, 0), ...air, leftUpperArm: S(-0.35, -0.3, -0.05), leftLowerArm: S(-0.6, -0.5, 0) }, { hip: 0, aim: 0.5, pull: 0, turn: -3.4, up: 0.5, e: 2 }]
		]
	}).map((k, i) => (i > 2 ? [k[0], k[1], { ...k[2], turn: -6.28319 }] : k)),
	// drawn long and slow; two birds leave at once
	twin: shot(LOOSE.twin, { from: wide, to: low, start: -0.04, hip: -0.21, lean: 0.07 }),
	// his hand goes out to them, takes hold, and brings them home
	recall: [
		[0, { ...stand, ...low, leftUpperArm: S(-0.35, 0, -0.5), leftLowerArm: S(-0.6, -0.1, 0), leftHand: S(-0.4, 0, 0), chest: S(0.05, -0.2, 0) }, { hip: -0.08, aim: 0, pull: 0 }],
		[0.2, { ...low, spine: S(0.06, 0.15, 0), chest: S(0.12, 0.42, 0), head: S(-0.08, -0.35, 0), rightUpperArm: S(0, 1.42, -0.08), rightLowerArm: S(0, 0.08, 0), rightHand: S(0, 0, -0.5), leftUpperArm: S(-0.35, 0.25, -0.42), leftLowerArm: S(-0.6, -0.1, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.16, aim: 0, pull: 0, e: 1 }],
		[0.42, { ...low, spine: S(0.08, 0.18, 0), chest: S(0.14, 0.48, 0), head: S(-0.08, -0.4, 0), rightUpperArm: S(0, 1.46, -0.12), rightLowerArm: S(0, 0.05, 0), rightHand: S(0, 0, 0.35), leftUpperArm: S(-0.35, 0.3, -0.4), leftLowerArm: S(-0.6, -0.1, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.19, aim: 0, pull: 0, e: 1 }],
		[0.66, { ...low, spine: S(0, -0.35, 0), chest: S(0.02, -0.72, 0), head: S(-0.02, 0.62, 0), rightUpperArm: S(0, -0.18, 0.28), rightLowerArm: S(0, 1.85, 0), rightHand: S(0, 0, 0.3), leftUpperArm: S(-0.35, 0.1, -0.2), leftLowerArm: S(-0.6, -0.1, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.25, aim: 0, pull: 0 }],
		[0.98, { ...low, spine: S(0, -0.38, 0), chest: S(0.03, -0.8, 0), head: S(-0.02, 0.68, 0), rightUpperArm: S(0, -0.22, 0.3), rightLowerArm: S(0, 1.95, 0), rightHand: S(0, 0, 0.3), leftUpperArm: S(-0.35, 0.12, -0.18), leftLowerArm: S(-0.6, -0.1, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.27, aim: 0, pull: 0, e: 1 }],
		// they have come: up, and his hand opens over his head
		[1.24, { ...wide, spine: S(-0.06, 0, 0), chest: S(-0.16, 0.12, 0), head: S(-0.24, 0, 0), rightUpperArm: S(0, 0.45, -1.12), rightLowerArm: S(0, 0.28, -0.1), rightHand: S(0, 0, -0.45), leftUpperArm: S(-0.35, 0.2, -0.26), leftLowerArm: S(-0.6, -0.15, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.03, aim: 0, pull: 0, e: 1 }],
		[1.7, { ...wide, spine: S(-0.06, 0, 0), chest: S(-0.14, 0.1, 0), head: S(-0.18, 0, 0), rightUpperArm: S(0, 0.45, -1.06), rightLowerArm: S(0, 0.34, -0.1), rightHand: S(0, 0, -0.3), leftUpperArm: S(-0.35, 0.2, -0.28), leftLowerArm: S(-0.6, -0.15, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.03, aim: 0, pull: 0, e: 1 }],
		[2.1, { ...stand, leftUpperArm: S(-0.35, 0.15, -0.36), leftLowerArm: S(-0.6, -0.15, 0), leftHand: S(-0.4, 0, 0) }, { aim: 0, pull: 0, e: 1 }]
	],
	// the great one: he gathers the wind, rises on it, opens his wings, and shoots the sky down
	sky: [
		[0, { ...stand, leftUpperArm: S(-0.35, 0, -0.7), leftLowerArm: S(-0.6, -0.3, 0), leftHand: S(-0.4, 0, 0) }, { aim: 0, pull: 0 }],
		[0.42, { ...crouch, chest: S(0.3, 0, 0), spine: S(0.18, 0, 0), head: S(0.12, 0, 0), rightUpperArm: S(0, 0.95, 0.75), rightLowerArm: S(0, 1.55, 0), leftUpperArm: S(-0.35, -0.55, -0.62), leftLowerArm: S(-0.6, -0.75, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.26, aim: 0, pull: 0, e: 1 }],
		// he looks up
		[0.98, { ...crouch, chest: S(0.22, 0, 0), spine: S(0.16, 0, 0), head: S(-0.42, 0, 0), rightUpperArm: S(0, 0.98, 0.72), rightLowerArm: S(0, 1.6, 0), leftUpperArm: S(-0.35, -0.55, -0.6), leftLowerArm: S(-0.6, -0.8, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.31, aim: 0, pull: 0, e: 1 }],
		[1.2, { ...trail, chest: S(-0.05, 0, 0), spine: S(0, 0, 0), head: S(-0.3, 0, 0), rightUpperArm: S(0, 0.75, 0.75), rightLowerArm: S(0, 1.3, 0), leftUpperArm: S(-0.35, -0.5, -0.65), leftLowerArm: S(-0.6, -0.6, 0), leftHand: S(-0.4, 0, 0) }, { up: 1.5, turn: -2.4, aim: 0, pull: 0, e: 3 }],
		[1.62, { ...trail, chest: S(-0.38, 0, 0), spine: S(-0.16, 0, 0), head: S(0.06, 0, 0), rightUpperArm: S(0, -0.28, -0.42), rightLowerArm: S(0, 0.16, 0), rightHand: S(0, 0, -0.2), leftUpperArm: S(-0.35, 0.28, 0.36), leftLowerArm: S(-0.6, -0.12, 0), leftHand: S(-0.4, 0, 0) }, { up: 4.7, turn: -6.28319, aim: 0, pull: 0 }],
		[2.3, { ...trail, chest: S(-0.3, 0, 0), spine: S(-0.13, 0, 0), head: S(0.12, 0, 0), rightUpperArm: S(0, -0.2, -0.3), rightLowerArm: S(0, 0.2, 0), rightHand: S(0, 0, 0.1), leftUpperArm: S(-0.35, 0.22, 0.26), leftLowerArm: S(-0.6, -0.12, 0), leftHand: S(-0.4, 0, 0) }, { up: 5, turn: -6.28319, aim: 0, pull: 0, e: 1 }],
		// round to the target, and down along the arrow
		[2.6, { ...air, ...bowArm, ...torso(-0.42, 0.14), ...stringArm.nock }, { up: 5.08, turn: -7.50319, aim: 1, pull: 0, e: 1 }],
		[2.98, { ...air, ...bowArm, ...torso(-0.46, 0.38), ...stringArm.full }, { up: 5.12, turn: -7.50319, aim: 1, pull: 1, e: 1 }],
		[3.3, { ...air, ...bowArm, ...torso(-0.46, 0.46), ...stringArm.full }, { up: 5.16, turn: -7.50319, aim: 1, pull: 1, e: 2 }],
		[3.32, { ...air, ...bowArm, ...torso(-0.46, 0.46), ...stringArm.full }, { up: 5.16, turn: -7.50319, aim: 1, pull: 0, e: 2 }],
		[3.44, { ...air, ...bowArm, ...torso(-0.36, 0.62), ...stringArm.loosed, leftUpperArm: S(-0.35, 0.05, 0.18) }, { up: 5.4, turn: -7.50319, pitch: 0, aim: 0.8, pull: 0 }],
		[4, { ...trail, chest: S(-0.2, -0.1, 0), head: S(0.25, 0.1, 0), rightUpperArm: S(0, -0.1, -0.1), rightLowerArm: S(0, 0.45, 0), leftUpperArm: S(-0.35, 0.1, 0.1), leftLowerArm: S(-0.6, -0.15, 0), leftHand: S(-0.4, 0, 0) }, { up: 4.4, turn: -6.28319, aim: 0, pull: 0, e: 1 }],
		[4.72, { ...trail, chest: S(-0.12, 0, 0), head: S(0.22, 0, 0), rightUpperArm: S(0, 0, 0.1), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(-0.35, 0, -0.1), leftLowerArm: S(-0.6, -0.2, 0), leftHand: S(-0.4, 0, 0) }, { up: 0.12, turn: -6.28319, aim: 0, pull: 0, e: 1 }],
		[4.86, { ...crouch, chest: S(0.18, 0, 0), head: S(-0.1, 0, 0), rightUpperArm: S(0, 0.1, 0.45), rightLowerArm: S(0, 0.55, 0), leftUpperArm: S(-0.35, 0, -0.55), leftLowerArm: S(-0.6, -0.3, 0), leftHand: S(-0.4, 0, 0) }, { hip: -0.26, turn: -6.28319, aim: 0, pull: 0 }],
		[5.3, { ...stand, leftUpperArm: S(-0.35, 0.1, -0.5), leftLowerArm: S(-0.6, -0.15, 0), leftHand: S(-0.4, 0, 0) }, { turn: -6.28319, aim: 0, pull: 0, e: 1 }]
	],
	// a finger to the bridge of his glasses
	glasses: [
		[0, { chest: S(0.06, 0.1, 0), head: S(0.22, 0, 0), rightUpperArm: S(0, 0.9, 0.75), rightLowerArm: S(0, 1.9, 0), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
		[0.35, { chest: S(0.06, 0.1, 0), head: S(0.18, 0, 0), rightUpperArm: S(0, 0.62, 0.42), rightLowerArm: S(0, 2.33, -0.38), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
		[0.6, { chest: S(-0.02, 0.1, 0), head: S(-0.04, 0, 0), rightUpperArm: S(0, 0.62, 0.34), rightLowerArm: S(0, 2.36, -0.5), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
		[1.4, { chest: S(-0.04, 0.05, 0), head: S(-0.06, 0, 0), rightUpperArm: S(0, 0.62, 0.34), rightLowerArm: S(0, 2.36, -0.5), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }]
	],
	// ——— struck ———
	// from the front: folds round it and rocks back onto his heel
	flinchF: [
		[0, { ...stand }],
		[0.07, { chest: S(0.42, 0.12, 0), spine: S(0.22, 0, 0), head: S(-0.42, 0.2, 0), rightUpperArm: S(0, 0.75, 0.55), rightLowerArm: S(0, 1.7, 0), leftUpperArm: S(0, -0.75, -0.45), leftLowerArm: S(0, -1.8, 0), leftUpperLeg: S(-0.45, 0, 0.1), leftLowerLeg: S(0.35, 0, 0), rightUpperLeg: S(0.45, 0, -0.1), rightLowerLeg: S(0.3, 0, 0) }, { hip: -0.08, pitch: -0.16 }],
		[0.24, { chest: S(0.3, 0.1, 0), spine: S(0.15, 0, 0), head: S(-0.2, 0.1, 0), rightUpperArm: S(0, 0.6, 0.7), rightLowerArm: S(0, 1.5, 0), leftUpperArm: S(0, -0.6, -0.6), leftLowerArm: S(0, -1.6, 0), leftUpperLeg: S(-0.4, 0, 0.1), leftLowerLeg: S(0.5, 0, 0), rightUpperLeg: S(0.35, 0, -0.1), rightLowerLeg: S(0.5, 0, 0) }, { hip: -0.1, pitch: -0.05 }],
		[0.5, { ...stand }]
	],
	// from behind: chest out, arms flung wide, a stumble forward
	flinchB: [
		[0, { ...stand }],
		[0.07, { chest: S(-0.42, 0, 0), spine: S(-0.2, 0, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, -0.5, -0.2), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, 0.5, 0.2), leftLowerArm: S(0, -0.5, 0), leftUpperLeg: S(-0.7, 0, 0.05), leftLowerLeg: S(0.6, 0, 0), rightUpperLeg: S(0.5, 0, -0.05), rightLowerLeg: S(0.35, 0, 0) }, { hip: -0.1, pitch: 0.16 }],
		[0.28, { chest: S(0.2, 0, 0), spine: S(0.16, 0, 0), head: S(0.1, 0, 0), rightUpperArm: S(0, 0.4, 0.4), rightLowerArm: S(0, 0.7, 0), leftUpperArm: S(0, -0.4, -0.4), leftLowerArm: S(0, -0.7, 0), leftUpperLeg: S(-0.5, 0, 0.05), leftLowerLeg: S(0.7, 0, 0), rightUpperLeg: S(0.35, 0, -0.05), rightLowerLeg: S(0.5, 0, 0) }, { hip: -0.11, pitch: 0.05 }],
		[0.55, { ...stand }]
	],
	flinchL: side(1),
	flinchR: side(-1),
	// off his feet, onto his back, over onto a knee, and up
	knock: [
		[0, { ...stand }],
		[0.09, { chest: S(0.6, 0, 0), spine: S(0.35, 0, 0), head: S(0.3, 0, 0), ...flung, leftUpperLeg: S(-0.9, 0, 0.12), leftLowerLeg: S(0.5, 0, 0), rightUpperLeg: S(-0.75, 0, -0.12), rightLowerLeg: S(0.4, 0, 0) }, { up: 0.32, pitch: -0.35 }],
		[0.34, { chest: S(0.25, 0, 0), head: S(0.4, 0, 0), ...flung, leftUpperLeg: S(-0.75, 0, 0.15), leftLowerLeg: S(0.8, 0, 0), rightUpperLeg: S(-0.4, 0, -0.15), rightLowerLeg: S(0.6, 0, 0) }, { up: 0.62, pitch: -1.2 }],
		[0.5, { chest: S(0.05, 0, 0), head: S(0.35, 0, 0), rightUpperArm: S(0, 0, -0.1), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0, 0.1), leftLowerArm: S(0, -0.1, 0), leftUpperLeg: S(-0.55, 0, 0.14), leftLowerLeg: S(0.9, 0, 0), rightUpperLeg: S(-0.2, 0, -0.14), rightLowerLeg: S(0.35, 0, 0) }, { up: 0.32, pitch: -1.45 }],
		[0.62, { chest: S(0.18, 0, 0), head: S(0.45, 0, 0), rightUpperArm: S(0, 0.25, 0), rightLowerArm: S(0, 0.3, 0), leftUpperArm: S(0, -0.25, 0), leftLowerArm: S(0, -0.3, 0), leftUpperLeg: S(-0.85, 0, 0.14), leftLowerLeg: S(1.2, 0, 0), rightUpperLeg: S(-0.45, 0, -0.14), rightLowerLeg: S(0.6, 0, 0) }, { up: 0.4, pitch: -1.4 }],
		[1.1, { chest: S(0.1, 0, 0), head: S(0.35, 0.2, 0), rightUpperArm: S(0, 0.05, 0.1), rightLowerArm: S(0, 0.2, 0), leftUpperArm: S(0, 0, 0), leftLowerArm: S(0, -0.3, 0), leftUpperLeg: S(-0.8, 0, 0.14), leftLowerLeg: S(1.35, 0, 0), rightUpperLeg: S(-0.2, 0, -0.14), rightLowerLeg: S(0.35, 0, 0) }, { up: 0.32, pitch: -1.45 }],
		[1.42, { chest: S(0.6, 0.2, 0), spine: S(0.4, 0, 0), head: S(0.1, 0, 0), rightUpperArm: S(0, -0.7, 0.75), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -1, -0.4), leftLowerArm: S(0, -0.8, 0), leftUpperLeg: S(-1.5, 0, 0.12), leftLowerLeg: S(1.9, 0, 0), rightUpperLeg: S(-1.1, 0, -0.12), rightLowerLeg: S(1.7, 0, 0) }, { up: 0.02, pitch: -0.5, hip: -0.46 }],
		[1.72, { chest: S(0.42, 0, 0), spine: S(0.25, 0, 0), head: S(-0.3, 0, 0), rightUpperArm: S(0, 0.8, 0.9), rightLowerArm: S(0, 0.7, 0), leftUpperArm: S(0, -0.7, -0.75), leftLowerArm: S(0, -1, 0), leftUpperLeg: S(-1.55, 0, 0.12), leftLowerLeg: S(1.75, 0, 0), rightUpperLeg: S(0.1, 0, -0.1), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(0.5, 0, 0) }, { hip: -0.5 }],
		[2.1, { ...stand }]
	],
	// out of strength: one knee, both knees, his head sinks; then the light lifts him
	down: [
		[0, { ...stand }],
		[0.3, { chest: S(0.4, 0.1, 0), spine: S(0.2, 0, 0), head: S(0.3, 0, 0), rightUpperArm: S(0, 0.7, 0.8), rightLowerArm: S(0, 1.2, 0), leftUpperArm: S(0, -0.5, -0.9), leftLowerArm: S(0, -0.8, 0), leftUpperLeg: S(-1.5, 0, 0.12), leftLowerLeg: S(1.7, 0, 0), rightUpperLeg: S(0.1, 0, -0.1), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(0.5, 0, 0) }, { hip: -0.5 }],
		[0.75, { ...knees, chest: S(0.35, 0, 0), spine: S(0.25, 0, 0), head: S(0.5, 0, 0), rightUpperArm: S(0, 0.35, 1.25), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, -0.35, -1.25), leftLowerArm: S(0, -0.5, 0) }, { hip: -0.47 }],
		[2.1, { ...knees, chest: S(0.42, 0, 0), spine: S(0.3, 0, 0), head: S(0.55, 0, 0), rightUpperArm: S(0, 0.3, 1.3), rightLowerArm: S(0, 0.45, 0), leftUpperArm: S(0, -0.3, -1.3), leftLowerArm: S(0, -0.45, 0) }, { hip: -0.47 }],
		[2.6, { chest: S(-0.25, 0, 0), spine: S(-0.12, 0, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, 0.2, 0.55), rightLowerArm: S(0, 0.2, 0), leftUpperArm: S(0, -0.2, -0.55), leftLowerArm: S(0, -0.2, 0), leftUpperLeg: S(0.05, 0, 0.05), leftLowerLeg: S(0.2, 0, 0), rightUpperLeg: S(-0.15, 0, -0.05), rightLowerLeg: S(0.35, 0, 0), leftFoot: S(0.5, 0, 0), rightFoot: S(0.5, 0, 0) }, { up: 0.35 }],
		[3, { ...stand }]
	],
	// something stops a blow for him: both arms up, weight low
	guard: [
		[0, { ...stand }],
		[0.06, { chest: S(0.22, 0, 0), head: S(0.15, 0, 0), rightUpperArm: S(0, 1.15, 0.1), rightLowerArm: S(0, 1.55, -0.5), leftUpperArm: S(0, -1.15, -0.1), leftLowerArm: S(0, -1.55, 0.5), ...deep }, { hip: -0.16, pitch: -0.05 }],
		[0.28, { chest: S(0.2, 0, 0), head: S(0.1, 0, 0), rightUpperArm: S(0, 1.1, 0.12), rightLowerArm: S(0, 1.5, -0.45), leftUpperArm: S(0, -1.1, -0.12), leftLowerArm: S(0, -1.5, 0.45), ...deep }, { hip: -0.14 }],
		[0.5, { ...stand }]
	],
	// ——— out of the way ———
	// low and long, one hand trailing
	dash: [
		[0, { ...slide }, { hip: -0.2, pitch: 0.2 }],
		[0.26, { ...slide }, { hip: -0.24, pitch: 0.24 }],
		[0.42, { ...stand, chest: S(-0.12, 0, 0) }, { hip: -0.05 }]
	],
	// at the very last moment: round on one foot
	evade: [
		[0, { chest: S(0, -0.5, 0), ...tucked, ...deep }, { hip: -0.12 }],
		[0.2, { chest: S(0.1, 0.4, 0), ...tucked, leftUpperLeg: S(-0.6, 0, 0.1), leftLowerLeg: S(1.1, 0, 0), rightUpperLeg: S(-0.15, 0, -0.05), rightLowerLeg: S(0.35, 0, 0) }, { hip: -0.05, turn: 4.4 }],
		[0.36, { chest: S(0.1, 0.1, 0), rightUpperArm: S(0, 0.3, 0.2), rightLowerArm: S(0, 0.4, 0), leftUpperArm: S(0, -0.3, -0.2), leftLowerArm: S(0, -0.4, 0), ...deep }, { hip: -0.16, turn: 6.28319 }],
		[0.55, { ...stand }, { turn: 6.28319 }]
	],
	// ——— up and down ———
	// a hop into the air throws the paper plane open: a turn, both arms up to catch the bar
	open: [
		[0, { chest: S(0.35, -0.3, 0), spine: S(0.2, 0, 0), head: S(0.1, 0, 0), rightUpperArm: S(0, 0.8, 0.9), rightLowerArm: S(0, 1.4, 0), leftUpperArm: S(0, -0.8, -0.9), leftLowerArm: S(0, -1.4, 0), leftUpperLeg: S(-1.6, 0, 0.08), leftLowerLeg: S(2, 0, 0), rightUpperLeg: S(-1.35, 0, -0.08), rightLowerLeg: S(1.9, 0, 0) }, { turn: 0 }],
		[0.24, { chest: S(-0.1, 0.2, 0), rightUpperArm: S(0, 0.6, -0.4), rightLowerArm: S(0, 0.7, 0), leftUpperArm: S(0, -0.6, 0.4), leftLowerArm: S(0, -0.7, 0), leftUpperLeg: S(-0.7, 0, 0.08), leftLowerLeg: S(1.1, 0, 0), rightUpperLeg: S(-0.4, 0, -0.08), rightLowerLeg: S(1.2, 0, 0) }, { turn: 5.2 }],
		[0.42, { chest: S(-0.3, 0, 0), spine: S(-0.12, 0, 0), head: S(-0.3, 0, 0), rightUpperArm: S(0, 0.35, -1.12), rightLowerArm: S(0, 0.1, -0.32), leftUpperArm: S(0, -0.35, 1.12), leftLowerArm: S(0, -0.1, 0.32), leftUpperLeg: S(0.35, 0, 0.05), leftLowerLeg: S(0.4, 0, 0), rightUpperLeg: S(0.15, 0, -0.05), rightLowerLeg: S(0.8, 0, 0) }, { turn: 6.28319 }],
		[0.6, { rightUpperArm: S(0, 0.35, -1.12), rightLowerArm: S(0, 0.1, -0.32), leftUpperArm: S(0, -0.35, 1.12), leftLowerArm: S(0, -0.1, 0.32) }, { turn: 6.28319 }]
	],
	// the long flight: down on his haunches while the wind gathers
	launch: [
		[0, { ...stand }],
		[0.35, { ...crouch, chest: S(0.3, 0, 0), spine: S(0.2, 0, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, -0.6, 0.75), rightLowerArm: S(0, 0.2, 0), leftUpperArm: S(0, 0.6, -0.75), leftLowerArm: S(0, -0.2, 0) }, { hip: -0.36 }],
		[1.0, { ...crouch, chest: S(0.42, 0, 0), spine: S(0.25, 0, 0), head: S(-0.55, 0, 0), rightUpperArm: S(0, -0.85, 0.6), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.85, -0.6), leftLowerArm: S(0, -0.1, 0) }, { hip: -0.4 }],
		[1.3, { ...crouch, chest: S(0.42, 0, 0), spine: S(0.25, 0, 0), head: S(-0.55, 0, 0), rightUpperArm: S(0, -0.85, 0.6), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.85, -0.6), leftLowerArm: S(0, -0.1, 0) }, { hip: -0.4 }]
	],
	// and then straight as an arrow, turning as he climbs
	soar: [
		[0, { ...crouch, chest: S(0.3, 0, 0), rightUpperArm: S(0, 0.3, 0.6), leftUpperArm: S(0, -0.3, -0.6) }, { hip: -0.3 }],
		[0.14, { ...arrow }, { turn: 0.4 }],
		[0.85, { ...arrow }, { turn: 6.28319 }],
		[1.1, { rightUpperArm: S(0, 0.35, -1.12), rightLowerArm: S(0, 0.1, -0.32), leftUpperArm: S(0, -0.35, 1.12), leftLowerArm: S(0, -0.1, 0.32) }, { turn: 6.28319 }]
	],
	land: [
		[0, { ...crouch, chest: S(0.2, 0, 0), rightUpperArm: S(0, 0.2, 0.45), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, -0.2, -0.45), leftLowerArm: S(0, -0.5, 0) }, { hip: -0.2 }],
		[0.08, { ...crouch, chest: S(0.3, 0, 0), rightUpperArm: S(0, -0.1, 0.55), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, 0.1, -0.55), leftLowerArm: S(0, -0.5, 0) }, { hip: -0.36 }],
		[0.3, { ...stand }]
	],
	// from high up: a knee and a fist to the ground
	landHard: [
		[0, { ...crouch, chest: S(0.3, 0, 0), rightUpperArm: S(0, 0.3, -0.2), rightLowerArm: S(0, 0.6, 0), leftUpperArm: S(0, -0.2, 0.2), leftLowerArm: S(0, -0.4, 0) }, { hip: -0.3 }],
		[0.08, { ...kneel }, { hip: -0.52 }],
		[0.42, { ...kneel }, { hip: -0.52 }],
		[0.8, { ...stand }]
	],
	// folds the wing and runs it out
	touch: [
		[0, { chest: S(-0.28, 0, 0), spine: S(-0.1, 0, 0), rightUpperArm: S(0, 0.35, -0.9), rightLowerArm: S(0, 0.1, -0.3), leftUpperArm: S(0, -0.35, 0.9), leftLowerArm: S(0, -0.1, 0.3), leftUpperLeg: S(-0.75, 0, 0.05), leftLowerLeg: S(0.35, 0, 0), rightUpperLeg: S(-0.2, 0, -0.05), rightLowerLeg: S(0.5, 0, 0) }, { hip: -0.08, pitch: -0.1 }],
		[0.2, { ...crouch, chest: S(0.1, 0, 0), rightUpperArm: S(0, 0.2, 0.1), rightLowerArm: S(0, 0.6, 0), leftUpperArm: S(0, -0.2, -0.1), leftLowerArm: S(0, -0.6, 0) }, { hip: -0.3 }],
		[0.48, { ...stand }]
	],
	// ——— with others ———
	// a star: reaches up to it with both hands
	reach: [
		[0, { ...stand }],
		[0.3, { chest: S(-0.16, 0, 0), head: S(-0.25, 0, 0), rightUpperArm: S(0, 1.15, -0.25), rightLowerArm: S(0, 0.45, -0.1), leftUpperArm: S(0, -1.15, 0.25), leftLowerArm: S(0, -0.45, 0.1), leftFoot: S(0.25, 0, 0), rightFoot: S(0.25, 0, 0) }, { up: 0.05 }],
		[1.2, { chest: S(-0.1, 0, 0), head: S(-0.1, 0, 0), rightUpperArm: S(0, 1.2, 0.1), rightLowerArm: S(0, 0.75, -0.1), leftUpperArm: S(0, -1.2, -0.1), leftLowerArm: S(0, -0.75, 0.1) }],
		[1.7, { ...stand }]
	],
	// to Bit: a hand to his chest, a small bow
	greet: [
		[0, { ...stand }],
		[0.32, { chest: S(0.3, 0, 0), spine: S(0.22, 0, 0), head: S(0.18, 0, 0), rightUpperArm: S(0, 0.75, 0.95), rightLowerArm: S(0, 2, -0.1), leftUpperArm: S(0, 0.25, -1.1), leftLowerArm: S(0, -0.3, 0) }],
		[0.75, { chest: S(0.3, 0, 0), spine: S(0.22, 0, 0), head: S(0.18, 0, 0), rightUpperArm: S(0, 0.75, 0.95), rightLowerArm: S(0, 2, -0.1), leftUpperArm: S(0, 0.25, -1.1), leftLowerArm: S(0, -0.3, 0) }],
		[1.2, { ...stand }]
	],
	// a hand held out to a critter that has not minded him
	pat: [
		[0, { ...stand }],
		[0.4, { ...crouch, chest: S(0.35, 0.15, 0), spine: S(0.2, 0, 0), head: S(-0.15, 0, 0), rightUpperArm: S(0, 1.35, 0.35), rightLowerArm: S(0, 0.3, 0), leftUpperArm: S(0, -0.75, -0.95), leftLowerArm: S(0, -0.9, 0) }, { hip: -0.34 }],
		[0.7, { ...crouch, chest: S(0.35, 0.2, 0), spine: S(0.2, 0, 0), head: S(-0.12, 0.1, 0), rightUpperArm: S(0, 1.35, 0.5), rightLowerArm: S(0, 0.3, 0), leftUpperArm: S(0, -0.75, -0.95), leftLowerArm: S(0, -0.9, 0) }, { hip: -0.34 }],
		[1.0, { ...crouch, chest: S(0.35, 0.15, 0), spine: S(0.2, 0, 0), head: S(-0.15, -0.05, 0), rightUpperArm: S(0, 1.35, 0.32), rightLowerArm: S(0, 0.3, 0), leftUpperArm: S(0, -0.75, -0.95), leftLowerArm: S(0, -0.9, 0) }, { hip: -0.34 }],
		[1.3, { ...crouch, chest: S(0.35, 0.2, 0), spine: S(0.2, 0, 0), head: S(-0.12, 0.1, 0), rightUpperArm: S(0, 1.35, 0.5), rightLowerArm: S(0, 0.3, 0), leftUpperArm: S(0, -0.75, -0.95), leftLowerArm: S(0, -0.9, 0) }, { hip: -0.34 }],
		[1.8, { ...stand }]
	],
	// the last one is beaten
	cheer: [
		[0, { ...stand }],
		[0.16, { ...crouch, chest: S(0.2, 0, 0), rightUpperArm: S(0, 0.5, 0.8), rightLowerArm: S(0, 1.7, 0), leftUpperArm: S(0, -0.3, -0.95), leftLowerArm: S(0, -0.9, 0) }, { hip: -0.2 }],
		[0.4, { chest: S(-0.2, 0.15, 0), head: S(-0.2, 0, 0), rightUpperArm: S(0, 0.35, -1.25), rightLowerArm: S(0, 0.2, -0.1), leftUpperArm: S(0, -0.4, -0.7), leftLowerArm: S(0, -1.7, 0), leftUpperLeg: S(-0.9, 0, 0.08), leftLowerLeg: S(1.3, 0, 0), rightFoot: S(0.4, 0, 0) }, { up: 0.24 }],
		[0.62, { chest: S(-0.1, 0.1, 0), rightUpperArm: S(0, 0.35, -1.2), rightLowerArm: S(0, 0.35, -0.1), leftUpperArm: S(0, -0.4, -0.75), leftLowerArm: S(0, -1.6, 0), ...crouch }, { hip: -0.14 }],
		[1.05, { chest: S(-0.12, 0.1, 0), rightUpperArm: S(0, 0.35, -1.2), rightLowerArm: S(0, 0.35, -0.1), leftUpperArm: S(0, -0.4, -0.75), leftLowerArm: S(0, -1.6, 0) }],
		[1.5, { ...stand }]
	],
	// ——— left alone for a while ———
	stretch: [
		[0, { ...stand }],
		[0.6, { chest: S(-0.25, 0, 0), spine: S(-0.1, 0, 0), head: S(-0.3, 0, 0), rightUpperArm: S(0, 0.2, -1.35), rightLowerArm: S(0, 0.2, -0.2), leftUpperArm: S(0, -0.2, 1.35), leftLowerArm: S(0, -0.2, 0.2), leftFoot: S(0.3, 0, 0), rightFoot: S(0.3, 0, 0) }, { up: 0.05 }],
		[1.4, { chest: S(-0.2, 0, 0.22), spine: S(-0.08, 0, 0.12), head: S(-0.2, 0, 0.1), rightUpperArm: S(0, 0.2, -1.35), rightLowerArm: S(0, 0.2, -0.2), leftUpperArm: S(0, -0.2, 1.35), leftLowerArm: S(0, -0.2, 0.2) }],
		[2, { chest: S(-0.2, 0, -0.22), spine: S(-0.08, 0, -0.12), head: S(-0.2, 0, -0.1), rightUpperArm: S(0, 0.2, -1.35), rightLowerArm: S(0, 0.2, -0.2), leftUpperArm: S(0, -0.2, 1.35), leftLowerArm: S(0, -0.2, 0.2) }],
		[2.6, { ...stand }]
	],
	// a hand over his eyes, one side and then the other
	scan: [
		[0, { ...stand }],
		[0.4, { chest: S(0.05, 0.3, 0), head: S(-0.05, 0.35, 0), rightUpperArm: S(0, 0.75, 0.05), rightLowerArm: S(0, 2.1, -0.75), leftUpperArm: S(0, -0.35, -0.95), leftLowerArm: S(0, -1.3, 0) }],
		[1.2, { chest: S(0.05, 0.3, 0), head: S(-0.05, 0.4, 0), rightUpperArm: S(0, 0.75, 0.05), rightLowerArm: S(0, 2.1, -0.75), leftUpperArm: S(0, -0.35, -0.95), leftLowerArm: S(0, -1.3, 0) }],
		[1.8, { chest: S(0.05, -0.3, 0), head: S(-0.05, -0.4, 0), rightUpperArm: S(0, 0.75, 0.05), rightLowerArm: S(0, 2.1, -0.75), leftUpperArm: S(0, -0.35, -0.95), leftLowerArm: S(0, -1.3, 0) }],
		[2.6, { chest: S(0.05, -0.3, 0), head: S(-0.05, -0.4, 0), rightUpperArm: S(0, 0.75, 0.05), rightLowerArm: S(0, 2.1, -0.75), leftUpperArm: S(0, -0.35, -0.95), leftLowerArm: S(0, -1.3, 0) }],
		[3.1, { ...stand }]
	]
};

/** In the air without the wing: on the way up a knee leads and an arm reaches; on the way down he spreads out and looks where he will land. */
export const rise = { chest: S(-0.14, 0.12, 0), spine: S(-0.05, 0, 0), head: S(-0.18, 0, 0), rightUpperArm: S(0, 0.7, -1.1), rightLowerArm: S(0, 0.35, 0), leftUpperArm: S(0, 0.55, -0.95), leftLowerArm: S(0, -0.5, 0), leftUpperLeg: S(-1.4, 0, 0.05), leftLowerLeg: S(1.6, 0, 0), rightUpperLeg: S(0.28, 0, -0.03), rightLowerLeg: S(0.35, 0, 0), leftFoot: S(0.35, 0, 0), rightFoot: S(0.65, 0, 0) },
	fall = { chest: S(0.12, 0, 0), spine: S(0.08, 0, 0), head: S(0.18, 0, 0), rightUpperArm: S(0, 0.3, -0.75), rightLowerArm: S(0, 0.5, -0.1), leftUpperArm: S(0, -0.3, 0.75), leftLowerArm: S(0, -0.5, 0.1), leftUpperLeg: S(-0.62, 0, 0.2), leftLowerLeg: S(0.85, 0, 0), rightUpperLeg: S(-0.15, 0, -0.12), rightLowerLeg: S(0.75, 0, 0), leftFoot: S(0.15, 0, 0), rightFoot: S(0.3, 0, 0) },
	/** Worn out: hands on his knees. Laid over standing still when there is little life left in him. */
	spent = { chest: S(0.42, 0, 0), spine: S(0.3, 0, 0), head: S(-0.12, 0, 0), rightUpperArm: S(0, 0.55, 1.1), rightLowerArm: S(0, 0.25, 0), leftUpperArm: S(0, -0.55, -1.1), leftLowerArm: S(0, -0.25, 0), leftUpperLeg: S(-0.45, 0, 0.12), leftLowerLeg: S(0.6, 0, 0), rightUpperLeg: S(-0.45, 0, -0.12), rightLowerLeg: S(0.6, 0, 0) };

/** Acts that only his upper body keeps up once he is on the move again. */
export const loose = new Set([...aimed, 'land', 'touch', 'flinchF', 'flinchB', 'flinchL', 'flinchR', 'guard', 'greet', 'scan', 'stretch']);
