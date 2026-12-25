import { useState, type PointerEvent } from 'react';
import styles from './Island.module.css';

/** The thumb stick on touch screens. Reports how far it is pushed, from -1 to 1 each way. */
export function Joystick({ onPush }: { onPush: (x: number, y: number) => void }) {
	const [knob, setKnob] = useState<[number, number] | null>(null);
	const push = (e: PointerEvent<HTMLDivElement>) => {
		const box = e.currentTarget.getBoundingClientRect();
		let x = ((e.clientX - box.left) / box.width) * 2 - 1;
		let y = ((e.clientY - box.top) / box.height) * 2 - 1;
		const far = Math.max(1, Math.hypot(x, y));
		x /= far;
		y /= far;
		setKnob([x, y]);
		onPush(x, y);
	};
	const letGo = () => {
		setKnob(null);
		onPush(0, 0);
	};
	return (
		<div
			className={styles.stick}
			aria-hidden="true"
			data-held={knob ? '' : undefined}
			onContextMenu={(e) => e.preventDefault()}
			onPointerDown={(e) => {
				e.currentTarget.setPointerCapture(e.pointerId);
				push(e);
			}}
			onPointerMove={(e) => knob && push(e)}
			onPointerUp={letGo}
			onPointerCancel={letGo}
		>
			<span style={{ translate: knob ? `${knob[0] * 2.25}rem ${knob[1] * 2.25}rem` : undefined }} />
		</div>
	);
}
