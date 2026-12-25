import modelUrl from './assets/willy.bin?url';
import skinUrl from './assets/willy-skin.webp';
import type { World } from './engine/world.js';

async function fetchModel(signal: AbortSignal): Promise<ArrayBuffer> {
	const response = await fetch(modelUrl, { signal });
	if (!response.ok || !response.body) throw new Error(`model: ${response.status}`);
	// Stored gzipped, because GitHub Pages does not compress binary files.
	return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

async function fetchSkin(): Promise<HTMLImageElement> {
	const image = new Image();
	image.src = skinUrl;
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
}): Promise<World> {
	const [{ makeWorld }, model, skin] = await Promise.all([import('./engine/world.js'), fetchModel(options.signal), fetchSkin()]);
	options.signal.throwIfAborted();
	return makeWorld({ ...options, model, skin });
}
