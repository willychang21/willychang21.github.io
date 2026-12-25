/**
 * How the island opens in this browser.
 * - `none`: it cannot be drawn here, so the page starts at the résumé.
 * - `ask`: a still picture and a button, for visitors who asked for less motion or less
 *   data, and for machines that would draw it without a graphics card.
 * - `play`: it starts by itself.
 */
export type Support = 'none' | 'ask' | 'play';

function graphics(): 'none' | 'slow' | 'fast' {
	if (typeof WebGL2RenderingContext === 'undefined') return 'none';
	const open = (failIfMajorPerformanceCaveat: boolean) => {
		const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat });
		// The picture is composed in half-float colour before it reaches the screen.
		const able = Boolean(gl && (gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float')));
		gl?.getExtension('WEBGL_lose_context')?.loseContext();
		return able;
	};
	if (open(true)) return 'fast';
	return open(false) ? 'slow' : 'none';
}

export function detectSupport(): Support {
	const drawn = graphics();
	if (drawn === 'none') return 'none';
	const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
	return drawn === 'slow' || saveData || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'ask' : 'play';
}
