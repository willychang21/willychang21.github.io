# willychang21.github.io

Willy Chang's portfolio, published at <https://willychang21.github.io>.

## Concept

The whole site is a small open-world game. There is no résumé page under it: everything about Willy is told in the game.

| Résumé | In the game |
| --- | --- |
| Who Willy is | The character screen: attributes, talents and story |
| Jobs | Main quests, with their results |
| Projects | Gold stars on the island; each opens its full write-up, with a diagram of how it works |
| Skills | A constellation for each group, and a skill to cast for each |
| Degrees and measured results | Achievements |
| Contact | Bit, a guide to talk to |

`/#project-<id>`, `/#role-<id>` and `/#degree-<id>` open one entry, and `/#work`, `/#experience`, `/#toolkit` and `/#contact` open a screen, so links to the old page still work.

## Stack

| | |
| --- | --- |
| UI | React 19, TypeScript, CSS Modules with design tokens (`src/styles/tokens.css`) |
| Build | Vite 8. Two HTML entries: `index.html` and `404.html` for GitHub Pages |
| 3D | [three.js](https://threejs.org), loaded only when the island starts |
| Font | Alegreya Sans, self-hosted through Fontsource |
| Tests | Vitest, Testing Library and jsdom for data and components; Playwright for layout and interaction in a real browser, against the production build |
| Lint | ESLint with typescript-eslint and the React Hooks (compiler) rules |

## Scripts

```sh
bun install
bun run dev          # local dev server
bun run test         # Vitest, once
bun run typecheck    # tsc -b
bun run lint         # ESLint
bun run check        # all three
bun run build        # type-check, then build into build/
bun run verify:build # check the built HTML: every local URL resolves, preloads are used
bun run test:e2e     # browser checks against the built site (build first)
bun run preview      # serve build/
```

## Layout

```
src/
  content/      every word and figure about Willy, typed (types.ts); edit here, not in components
  components/   shared pieces: system diagram, rich text
  styles/       tokens, base, print (one line on paper that points to the PDF)
  world/        the game: Island.tsx is the page, screens/ its screens; engine/ draws it, in plain JavaScript
scripts/
  render-og.mjs            renders public/og.png and the touch icon, from a running preview
  render-posters.mjs       renders the pictures shown where the island waits to be asked, from a running preview
  render-signs.mjs         renders the island's signs and emblems into one picture
  sound/                   the music and the sound effects, as scores and recipes in Python
  build-willy.py           builds the character from the two CC0 files credited below
public/         avatar, logos, project screenshots, social card, robots.txt, resume.pdf (offered in the menu and by Bit)
resume/         resume.tex, the source of public/resume.pdf
```

The résumé is a one-page LaTeX file (after Jake Gutierrez's MIT template). CI does not build it. After you edit `resume/resume.tex`, rebuild the PDF with pdfLaTeX and the `fontawesome` package, check that it is still one page, and commit both files:

```sh
cd resume && pdflatex resume.tex && pdflatex resume.tex && cp resume.pdf ../public/resume.pdf
```

Résumé copy supports `**bold**` and `[label](https://…)`; see `components/RichText.tsx`.

## The island

`src/world/Island.tsx` is the page. Willy tours the four cities by himself until a visitor takes the controls. At each city a card lists the roles, degrees and projects recorded there (`src/content/route.ts`), and opens them.

- **The world.** The land follows the real coastlines of Taiwan and the United States, side by side, with each city where it belongs (`engine/terrain.js`).
- **Moving and fighting.** W, A, S and D run. A click on the island takes the mouse (pointer lock): it looks around, its left button shoots, its right button or Shift dashes and sprints. Alt, held, gives the cursor back for the buttons, and a click then walks to a place; Escape and every screen give it back too. E, R and T are the skills and Q the great one, Space jumps and glides, the wheel zooms, and Tab finds the next critter, goes up to it and keeps it in sight (`engine/seek.js`). The buttons at the bottom right show these keys, and `screens/Controls.tsx` lists all of them. Where the browser does not lend the mouse, a drag looks around and a click walks or attacks. Touch screens get a thumb stick and buttons.
- **The display.** A round map with the current quest under it, the four cities where a party would stand (keys 1 to 4), waypoints over the landmarks, the life bar at the bottom and the skills at the bottom right. Every icon is drawn in `Glyph.tsx` and `Icons.tsx`.
- **The screens.** Escape opens the menu, and the icons at the top right lead to the same screens (`screens/`). `game.ts` builds all of them from `src/content`; add a job or a project there and give a new project its place in `SPOTS` (`engine/terrain.js`). Tests check that none is left out. The figures of the constellations are in `screens/figures.ts`; a new skill needs a star there.
- **The stars.** Each project is a gold star on the island. Beside one, F opens it; once opened it turns blue. What a visitor has found and reached stays in that browser (`useProgress.ts`).
- **The map** (M, or a click on the round one) shows the whole island, zooms, and teleports to any of `PLACES` in `engine/terrain.js`. `engine/chart.js` paints it from the real land, buildings and trees, and `engine/roads.js` finds the roads, which are on the ground as well.
- **The skills** (E, R, T, and Q, the great one) each stand for a group of the résumé's skills. `skills.ts` ties them to `src/content/skills.ts`; `engine/archer.js` stages them, and the bow shots, with the effects in `engine/wind.js` (feathers, streaks, swallows, wings) and `engine/fx.js`; `engine/powers.js` has what is common to all fighting. The bow is built in `engine/bow.js` and his poses are in `engine/acts.js`.
- **The critters** are two kinds for each city: a jellyfish and a hermit crab of bubble tea, a lizard and a bat with umbrellas, a corn mimic and a pangolin with kernels for scales, a chip beetle and a machine from a ruin. `engine/critters.js` is how they behave, `engine/beasts.js` how they look and move. `scripts/critters/` models them; `python3 scripts/critters/bake.py` writes `assets/critters/`. Each model (about 0.26 MB) is fetched when Willy first comes near its city. They wander and doze, and never start a fight: only one that Willy has hit comes after him, winds up before it strikes and goes home when he leaves. Out of energy, he wakes up at the nearest city.
- **Sound.** `sound.ts` plays it; the engine only says what happened and where (`S.sound`). Each city has a piece of music (about 1 MB), fetched when Willy is there, with drums on top while he fights. The effects, over a hundred, are one file of 1.2 MB with a list of where each begins (`assets/sound/effects.json`); a test checks that every name the engine uses is in it. Nothing is fetched before the visitor first presses something, or if the sound is off (N, or Sound in the menu; the choice stays in that browser). To change it, edit `scripts/sound/music.py` or `effects.py` and run them with Python, numpy, scipy, mido, ffmpeg, fluidsynth and the FluidR3 sound font installed. `LOOPS` in `sound.ts` must agree with the bars and tempo in `music.py`. A new city needs a piece there as well.
- **Nothing passes through anything.** Every building, tree and rock registers its outline in `engine/solids.js` as it is placed, and `engine/motion.js` moves Willy around them. `motion.test.js` builds the real island and flies and runs him all over it. The camera stops at walls; trunks and posts in its way turn see-through.
- **Signs and emblems** are one picture, `assets/signs.webp`, made by `scripts/render-signs.mjs`. Chinese signs are written stroke by stroke rather than set in a font; the strokes come from hanzi-writer-data, under the licence in `assets/letters/`. Letters that stand on buildings are solid, from `engine/strokes.js`.
- **Buildings after real places**: the shops of Taipei are in `engine/shops.js`, Grainger and Siebel in `engine/engineering.js`, the rest in `engine/landmarks.js`, `buildings.js`, `bay.js`, `campus.js` and `taiwan.js`. Each is modelled after photographs of every side and a satellite picture, never after one photograph: a view at an angle moves things sideways. `nature.test.js` checks that no tree or rock stands in one.
- **Names and emblems**: company and school names and emblems belong to their owners and only mark the places.
- **When it loads.** The engine and the character (about 0.7 MB compressed) are fetched when the island starts. Until it is ready there is a loading screen (`Loader.tsx`), white or dark by the visitor's clock; its symbols fill with the real progress, which `makeWorld` reports step by step (`STAGES`).
- **When it waits.** With reduced motion, data saving or no graphics card, the picture stays and a button starts the island. Without WebGL 2 the picture stays, and every screen still opens over it.
- **Slow machines.** The engine thins the grass first, then lowers the resolution, never below one pixel per CSS pixel. Phones start with thinner grass and smaller shadows.
- **A new city** needs a landmark in `engine/landmarks.js`, its spot in `engine/town.js` and a place in `STOPS` (`engine/terrain.js`), in the order of the route; a test checks that the two agree.
- **Three.js is pinned.** The engine depends on how this release handles depth textures and shader output. Compare the picture before you upgrade it.

The land, buildings, plants, clouds and textures are made in code. Two things are not, and both are CC0 (public domain): Willy's body is a recoloured [VRoid Studio sample model](https://opengameart.org/content/vroid-studio-cc0-models) by the VRoid Project, and his walk, run, idle and wave clips come from the `adventurer` character in the npm package `@netforge/asset-library-files`. The music is composed for the island and the effects are made in code; the music's instruments are samples from Frank Wen's FluidR3 GM sound font, under the MIT licence in `assets/sound/FLUIDR3.txt`.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml` on pinned Node 22 and Bun 1.4.4. It runs lint and unit tests, builds, verifies the build output, runs the browser tests against it, and publishes `build/` to GitHub Pages. Pages on a free plan needs the repository to be public. The site is a single page, so there are no client routes to break on refresh. Unknown paths get the static `404.html`.
