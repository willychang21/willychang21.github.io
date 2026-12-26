// Everything Willy does with his body besides standing, walking and running. An act is a list of poses,
// [seconds, bones, { hip, turn, pitch, up }], taken one after the other. A bone's angles are x (forward
// and back), y and z; `hip` drops his hips over planted feet, and the rest move all of him: round,
// over backwards (below 0) and off the ground.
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

export const acts = {
	cut1: [
		[0, { chest: S(0, -0.6, 0), spine: S(0, -0.35, 0), rightUpperArm: S(0, -0.35, -0.75), rightLowerArm: S(0, 0.9, 0), leftUpperArm: S(0, -0.5, -0.8), leftLowerArm: S(0, -0.8, 0), ...deep }],
		[0.16, { chest: S(0.12, 0.6, 0), spine: S(0.1, 0.4, 0), rightUpperArm: S(0, 1.75, 0.55), rightLowerArm: S(0, 0.25, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.6, 0), ...deep }, { hip: -0.13 }],
		[0.42, { chest: S(0.12, 0.7, 0), spine: S(0.1, 0.45, 0), rightUpperArm: S(0, 1.95, 0.7), rightLowerArm: S(0, 0.35, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.6, 0), ...deep }, { hip: -0.13 }]
	],
	cut2: [
		[0, { chest: S(0.12, 0.7, 0), spine: S(0.1, 0.45, 0), rightUpperArm: S(0, 1.95, 0.5), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.6, 0), ...deep }, { hip: -0.13 }],
		[0.16, { chest: S(0, -0.65, 0), spine: S(0, -0.4, 0), rightUpperArm: S(0, 0.2, -0.45), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -0.9, -0.5), leftLowerArm: S(0, -0.9, 0), rightUpperLeg: S(-0.7, 0, -0.1), rightLowerLeg: S(0.7, 0, 0), leftUpperLeg: S(0.5, 0, 0.1), leftLowerLeg: S(0.4, 0, 0) }, { hip: -0.12 }],
		[0.42, { chest: S(0, -0.75, 0), spine: S(0, -0.45, 0), rightUpperArm: S(0, 0, -0.55), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -0.9, -0.5), leftLowerArm: S(0, -0.9, 0), rightUpperLeg: S(-0.7, 0, -0.1), rightLowerLeg: S(0.7, 0, 0), leftUpperLeg: S(0.5, 0, 0.1), leftLowerLeg: S(0.4, 0, 0) }, { hip: -0.12 }]
	],
	cut3: [
		[0, { chest: S(0.1, -0.5, 0), rightUpperArm: S(0, 0.2, 0.1), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.2, -0.3), leftLowerArm: S(0, -0.3, 0), ...deep }, { hip: -0.16, turn: -0.4 }],
		[0.36, { chest: S(0.14, 0.4, 0), rightUpperArm: S(0, 0.7, 0.1), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.2, -0.2), leftLowerArm: S(0, -0.3, 0), ...deep }, { hip: -0.2, turn: 6.28319 }],
		[0.55, { chest: S(0.14, 0.5, 0), rightUpperArm: S(0, 0.9, 0.2), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, 0.2, -0.3), leftLowerArm: S(0, -0.3, 0), ...deep }, { hip: -0.2, turn: 6.28319 }]
	],
	cut4: [
		[0, { chest: S(-0.2, -0.3, 0), rightUpperArm: S(0, 0.2, -0.9), rightLowerArm: S(0, 0.7, -0.4), leftUpperArm: S(0, -0.4, 0.9), leftLowerArm: S(0, -0.7, 0.4), leftUpperLeg: S(-0.8, 0, 0), leftLowerLeg: S(1.2, 0, 0), rightLowerLeg: S(0.5, 0, 0) }, { hip: 0.1 }],
		[0.2, { chest: S(-0.35, -0.2, 0), spine: S(-0.15, 0, 0), rightUpperArm: S(0, 0.1, -1.25), rightLowerArm: S(0, 0.9, -0.3), leftUpperArm: S(0, -0.1, 1.2), leftLowerArm: S(0, -0.9, 0.3), leftUpperLeg: S(-1, 0, 0), leftLowerLeg: S(1.4, 0, 0), rightUpperLeg: S(0.2, 0, 0), rightLowerLeg: S(0.9, 0, 0) }, { hip: 0.42 }],
		[0.3, { chest: S(0.5, 0.2, 0), spine: S(0.35, 0, 0), rightUpperArm: S(0, 1.45, 0.75), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -1.35, -0.75), leftLowerArm: S(0, -0.3, 0), leftUpperLeg: S(-1.15, 0, 0.1), leftLowerLeg: S(1.25, 0, 0), rightUpperLeg: S(0.5, 0, -0.1), rightLowerLeg: S(1, 0, 0), rightFoot: S(0.4, 0, 0) }, { hip: -0.36 }],
		[0.8, { chest: S(0.5, 0.2, 0), spine: S(0.35, 0, 0), rightUpperArm: S(0, 1.45, 0.85), rightLowerArm: S(0, 0.1, 0), leftUpperArm: S(0, -1.3, -0.8), leftLowerArm: S(0, -0.3, 0), leftUpperLeg: S(-1.15, 0, 0.1), leftLowerLeg: S(1.25, 0, 0), rightUpperLeg: S(0.5, 0, -0.1), rightLowerLeg: S(1, 0, 0), rightFoot: S(0.4, 0, 0) }, { hip: -0.36 }]
	],
	// draws a circle in the air and throws the hand up
	call: [
		[0, { chest: S(0.12, -0.3, 0), rightUpperArm: S(0, 0.6, 0.9), rightLowerArm: S(0, 0.7, 0), leftUpperArm: S(0, -0.3, -0.95), leftLowerArm: S(0, -1.1, 0) }],
		[0.28, { chest: S(-0.16, 0.3, 0), rightUpperArm: S(0, 0.55, -1.2), rightLowerArm: S(0, 0.15, -0.15), leftUpperArm: S(0, 0.15, -0.8), leftLowerArm: S(0, -0.5, 0), head: S(-0.22, 0.2, 0), leftUpperLeg: S(-0.3, 0, 0.1), leftLowerLeg: S(0.3, 0, 0), rightUpperLeg: S(0.25, 0, -0.08) }, { hip: -0.03 }],
		[0.9, { chest: S(-0.16, 0.3, 0), rightUpperArm: S(0, 0.5, -1.25), rightLowerArm: S(0, 0.1, -0.1), leftUpperArm: S(0, 0.15, -0.8), leftLowerArm: S(0, -0.5, 0), head: S(-0.22, 0.2, 0), leftUpperLeg: S(-0.3, 0, 0.1), leftLowerLeg: S(0.3, 0, 0), rightUpperLeg: S(0.25, 0, -0.08) }, { hip: -0.03 }]
	],
	// gathers at the hip, then both palms out
	thrust: [
		[0, { chest: S(0.1, -0.6, 0), spine: S(0, -0.3, 0), rightUpperArm: S(0, 0.2, 0.95), rightLowerArm: S(0, 1.3, 0), leftUpperArm: S(0, -1.2, -0.9), leftLowerArm: S(0, -1, 0), ...deep }, { hip: -0.14 }],
		[0.32, { chest: S(0.1, -0.75, 0), spine: S(0, -0.35, 0), rightUpperArm: S(0, 0, 0.95), rightLowerArm: S(0, 1.5, 0), leftUpperArm: S(0, -1.2, -0.9), leftLowerArm: S(0, -1.2, 0), ...deep }, { hip: -0.2 }],
		[0.44, { chest: S(0.16, 0.25, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.02), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, -1.4, -0.1), leftLowerArm: S(0, -0.1, 0), ...deep }, { hip: -0.16 }],
		[1, { chest: S(0.16, 0.25, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.02), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, -1.4, -0.1), leftLowerArm: S(0, -0.1, 0), ...deep }, { hip: -0.16 }]
	],
	// up on his toes, then a palm to the ground
	slam: [
		[0, { chest: S(-0.2, 0, 0), rightUpperArm: S(0, 0.3, -1), rightLowerArm: S(0, 0.4, 0), leftUpperArm: S(0, -0.2, -0.6), leftLowerArm: S(0, -0.6, 0) }, { hip: 0.02 }],
		[0.2, { chest: S(-0.3, -0.2, 0), rightUpperArm: S(0, 0.3, -1.3), rightLowerArm: S(0, 0.5, 0), leftUpperArm: S(0, -0.2, -0.5), leftLowerArm: S(0, -0.6, 0), leftUpperLeg: S(-0.7, 0, 0), leftLowerLeg: S(1.1, 0, 0) }, { hip: 0.22 }],
		[0.31, { chest: S(0.7, 0.25, 0), spine: S(0.5, 0.1, 0), rightUpperArm: S(0, 1.1, 1.05), rightLowerArm: S(0, 0, 0), leftUpperArm: S(0, 0.7, -0.35), leftLowerArm: S(0, -0.3, 0), head: S(-0.5, 0, 0), leftUpperLeg: S(-1.55, 0, 0.15), leftLowerLeg: S(1.75, 0, 0), rightUpperLeg: S(0.1, 0, -0.1), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(0.5, 0, 0) }, { hip: -0.52 }],
		[1.1, { chest: S(0.7, 0.25, 0), spine: S(0.5, 0.1, 0), rightUpperArm: S(0, 1.1, 1.05), rightLowerArm: S(0, 0, 0), leftUpperArm: S(0, 0.7, -0.35), leftLowerArm: S(0, -0.3, 0), head: S(-0.5, 0, 0), leftUpperLeg: S(-1.55, 0, 0.15), leftLowerLeg: S(1.75, 0, 0), rightUpperLeg: S(0.1, 0, -0.1), rightLowerLeg: S(1.65, 0, 0), rightFoot: S(0.5, 0, 0) }, { hip: -0.52 }]
	],
	// a finger to the bridge of his glasses
	glasses: [
		[0, { chest: S(0.06, 0.1, 0), head: S(0.22, 0, 0), rightUpperArm: S(0, 0.9, 0.75), rightLowerArm: S(0, 1.9, 0), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
		[0.35, { chest: S(0.06, 0.1, 0), head: S(0.18, 0, 0), rightUpperArm: S(0, 0.62, 0.42), rightLowerArm: S(0, 2.33, -0.38), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
		[0.6, { chest: S(-0.02, 0.1, 0), head: S(-0.04, 0, 0), rightUpperArm: S(0, 0.62, 0.34), rightLowerArm: S(0, 2.36, -0.5), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }],
		[1.4, { chest: S(-0.04, 0.05, 0), head: S(-0.06, 0, 0), rightUpperArm: S(0, 0.62, 0.34), rightLowerArm: S(0, 2.36, -0.5), leftUpperArm: S(0, 0.2, -1.1), leftLowerArm: S(0, -0.4, 0) }]
	],
	// one arm to the sky, then brought down
	command: [
		[0, { chest: S(-0.1, 0, 0), rightUpperArm: S(0, 0.8, 0.2), rightLowerArm: S(0, 1.2, 0), leftUpperArm: S(0, 0.25, -0.9), leftLowerArm: S(0, -0.4, 0) }],
		[0.25, { chest: S(-0.22, 0.15, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, 0.2, -1.4), rightLowerArm: S(0, 0, -0.05), leftUpperArm: S(0, 0.35, -0.75), leftLowerArm: S(0, -0.35, 0), leftUpperLeg: S(-0.15, 0, 0.16), rightUpperLeg: S(0.12, 0, -0.16) }],
		[1.35, { chest: S(-0.22, 0.15, 0), head: S(-0.35, 0, 0), rightUpperArm: S(0, 0.2, -1.4), rightLowerArm: S(0, 0, -0.05), leftUpperArm: S(0, 0.35, -0.75), leftLowerArm: S(0, -0.35, 0), leftUpperLeg: S(-0.15, 0, 0.16), rightUpperLeg: S(0.12, 0, -0.16) }],
		[1.6, { chest: S(0.2, 0.4, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.3), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.4, 0), ...deep }, { hip: -0.14 }],
		[2.2, { chest: S(0.2, 0.4, 0), spine: S(0.1, 0.1, 0), rightUpperArm: S(0, 1.5, 0.3), rightLowerArm: S(0, 0.05, 0), leftUpperArm: S(0, 0.5, -0.7), leftLowerArm: S(0, -0.4, 0), ...deep }, { hip: -0.14 }]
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
	// behind the shield: both arms up, weight low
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
export const loose = new Set(['land', 'touch', 'flinchF', 'flinchB', 'flinchL', 'flinchR', 'guard', 'greet', 'scan', 'stretch']);
