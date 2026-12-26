import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
	{ ignores: ['build', 'node_modules'] },
	{
		files: ['**/*.{ts,tsx}'],
		extends: [js.configs.recommended, ...tseslint.configs.recommended, reactHooks.configs.flat.recommended],
		languageOptions: { globals: globals.browser }
	},
	{
		// The island's engine is plain JavaScript, so ESLint is what catches a missing import.
		files: ['src/world/engine/**/*.js'],
		extends: [js.configs.recommended],
		languageOptions: { globals: globals.browser }
	},
	{
		files: ['scripts/**/*.mjs', '*.config.{js,ts}'],
		extends: [js.configs.recommended],
		languageOptions: { globals: globals.node }
	}
);
