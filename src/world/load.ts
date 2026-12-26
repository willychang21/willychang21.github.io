import modelUrl from './assets/willy.bin?url';
import signsUrl from './assets/signs.webp';
import skinUrl from './assets/willy-skin.webp';
import type { World } from './engine/world.js';

const beasts = import.meta.glob<string>('./assets/critters/*.bin', { query: '?url', import: 'default', eager: true });

async function fetchModel(url: string, signal: AbortSignal): Promise<ArrayBuffer> {
	const response = await fetch(url, { signal });
	if (!response.ok || !response.body) throw new Error(`model: ${response.status}`);
	// Stored gzipped, because GitHub Pages does not compress binary files.
	return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

async function fetchImage(url: string): Promise<HTMLImageElement> {
	const image = new Image();
	image.src = url;
	await image.decode();
	return image;
}

/** Downloads the engine and Willy, only when the island is about to be shown, and builds it. */
export async function loadWorld(options: {
	canvas: HTMLCanvasElement;
	map: HTMLCanvasElement | null;
	still: boolean;
	lite: boolean;
	signal: AbortSignal;
	/** Told how much is done, 0 to 1. */
	progress?: (done: number) => void;
}): Promise<World> {
	const { progress = () => {} } = options;
	// Fetching is the first third, and each file counts as it arrives.
	let here = 0;
	const count = <T>(file: Promise<T>) => file.then((it) => (progress((++here / 4) * 0.34), it));
	const [{ makeWorld }, model, skin, signs] = await Promise.all([count(import('./engine/world.js')), count(fetchModel(modelUrl, options.signal)), count(fetchImage(skinUrl)), count(fetchImage(signsUrl))]);
	options.signal.throwIfAborted();
	return makeWorld({ ...options, progress: (done) => progress(0.34 + done * 0.66), model, skin, signs, beast: (name) => fetchModel(beasts[`./assets/critters/${name}.bin`]!, options.signal) });
}
