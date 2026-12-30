import { defineConfig, devices } from '@playwright/test';

// Browser checks run against the production build (`bun run build` first), served by
// `vite preview`, so they see the same files GitHub Pages serves.
export default defineConfig({
	testDir: 'e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: 0,
	// The island is drawn by the processor here. Two at once starve each other until a key press takes seconds to arrive.
	workers: process.env.CI ? 1 : undefined,
	reporter: process.env.CI ? [['list'], ['github']] : 'list',
	use: {
		baseURL: 'http://localhost:4173',
		trace: 'retain-on-failure'
	},
	projects: [
		// Without 3D the game's screens open over a still picture; these tests cover that too.
		{
			name: 'chromium',
			testMatch: 'site.spec.ts',
			use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--disable-3d-apis'] } }
		},
		// The island, drawn by the processor: right in every detail but slow to start.
		{
			name: 'island',
			testMatch: 'island.spec.ts',
			timeout: 120_000,
			use: {
				...devices['Desktop Chrome'],
				launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
			}
		}
	],
	webServer: {
		command: 'bunx vite preview --port 4173 --strictPort',
		url: 'http://localhost:4173',
		reuseExistingServer: !process.env.CI
	}
});
