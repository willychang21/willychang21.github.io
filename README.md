# willychang21.github.io

Willy Chang's portfolio, published at <https://willychang21.github.io>.

## Concept

Willy's work keeps coming back to routing: data-privacy requests across jurisdictions, an orchestrator that picks critical nodes, maps with routing, AR navigation. The site is set as a technical atlas on that idea.

- **The island.** The first screen is a small open world with a landmark for each city on the route. The rest of the page is the résumé, one click or one scroll away; see [The island](#the-island).
- **The route plate.** The résumé opens on a map of the real route, Taipei → Seattle → Champaign → San Jose → Seattle, drawn along great circles. The h1 says who Willy is, and the opening statement under it is the page's one figure of speech; both sit in the open Pacific under the arc. The plate is cut close to the route (`LAT_TOP` and `LAT_BOTTOM` in `scripts/generate-route-map.mjs`), so the introduction under it stays on the first screen of a laptop.
- **The stations are the way in.** Each station on the map is a tab. Choosing one lists the roles, degrees and projects recorded there, and the route beyond it turns grey, so the map reads as the journey up to that point. Seattle, now, is chosen first. The lists come from each record's own `station` field (`src/content/route.ts`), so a new role or project joins its stop by itself. Station codes in the experience record and in project details link back to their stop.
- **Transit diagrams.** Each project's stated architecture is drawn in the same language: octilinear lines, station markers, and orange for the part Willy built or changed.
- **One signal colour.** Radix orange is used only for the route and for whatever is current. The neutrals are Radix olive.
- **Two type families, one scale.** Archivo for display (condensed) and interface text, with tabular figures for coordinates and dates; Newsreader for reading. The h1 is the largest heading, section titles come next and the names of things after them (`src/styles/tokens.css`). Nothing is set below 13px.

## Stack

| | |
| --- | --- |
| UI | React 19, TypeScript, CSS Modules with design tokens (`src/styles/tokens.css`) |
| Build | Vite 8. Two HTML entries: `index.html` and `404.html` for GitHub Pages |
| Motion | [Motion](https://motion.dev) (`LazyMotion` with `domAnimation`): the route drawing and the scroll-linked header line. Everything else is CSS. |
| 3D | [three.js](https://threejs.org), loaded only when the island is on screen |
| Colour | [Radix Colors](https://www.radix-ui.com/colors) olive and orange, light and dark |
| Fonts | Self-hosted through Fontsource, with metric-matched fallbacks so the font swap doesn't shift layout |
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
  content/      every word and figure on the page, typed (types.ts); edit here, not in components
  components/   shared pieces: header, diagram, copy-email, theme toggle, rich text
  sections/     one component per page section, each with its CSS module
  hooks/        media queries, active section, theme
  styles/       tokens, base, print (the page on paper)
  world/        the island: page component, loading, city cards; engine/ draws it, in plain JavaScript
scripts/
  generate-route-map.mjs   rebuilds src/content/route-map.generated.ts from Natural Earth data
  render-og.mjs            renders public/og.png from a running preview
  render-posters.mjs       renders the pictures shown while the island loads, from a running preview
  render-signs.mjs         renders the island's signs and emblems into one picture
  build-willy.py           builds the character from the two CC0 files credited below
public/         avatar, logos, project screenshots, social card, robots.txt, resume.pdf (the Contact section's download)
resume/         resume.tex, the source of public/resume.pdf
```

The résumé is a one-page LaTeX file (after Jake Gutierrez's MIT template). CI does not build it. After you edit `resume/resume.tex`, rebuild the PDF with pdfLaTeX and the `fontawesome` package, check that it is still one page, and commit both files:

```sh
cd resume && pdflatex resume.tex && pdflatex resume.tex && cp resume.pdf ../public/resume.pdf
```

Résumé copy supports `**bold**` and `[label](https://…)`; see `components/RichText.tsx`.

Each project can be linked to directly: `/#project-<id>` (for example `/#project-muosaic`) opens it. A stop on the map can be too: `/#stop-<id>` (`tpe`, `sea`, `cmi`, `sjc`, `sea2`; the return to Seattle is a stop of its own).

## The island

`src/world/Island.tsx` is the first screen. Willy tours the four cities by himself until a visitor presses a key or a button. At each city a card lists the roles, degrees and projects recorded there, from the same content as the map (`src/content/route.ts`), and links to their entries below. Nothing is said only on the island.

- **The display.** It reads like an open-world game: a round map with the current quest under it, the four cities where a party would stand (keys 1 to 4), waypoints over the landmarks, and a round jump button (Space, twice to glide) with the skills on an arc around it. WASD moves, P pauses. Touch screens get a thumb stick. Every icon is drawn in `Glyph.tsx` and `Icons.tsx`.
- **The screens.** Escape opens the menu, and the icons at the top right lead to the same screens (`screens/`): who Willy is (C), his jobs as main quests with their results (J), his skills as constellations (K), degrees and measured results as achievements (L), and Bit, a guide whose answers are the ways to get in touch (O). `game.ts` builds all of them from `src/content`; add a job or a project there and give a new project its place in `SPOTS` (`engine/terrain.js`). A test checks that none is left out.
- **The stars.** Each project is a gold star on the island. Beside one, F opens it; once opened it turns blue. What a visitor has found and reached stays in that browser (`useProgress.ts`).
- **The map** (M, or a click on the round one) shows the whole island, zooms, and teleports to any of `PLACES` in `engine/terrain.js`. `engine/chart.js` paints it from the real land, buildings and trees, and `engine/roads.js` finds the roads, which are on the ground as well.
- **The skills** (E, R, T, Q) each stand for a group of the résumé's skills. `skills.ts` ties them to `src/content/skills.ts`; `engine/powers.js` draws them.
- **The critters** are one kind for each city: bubble tea, a rain cloud, corn and a chip beetle (`engine/critters.js`).
- **Nothing passes through anything.** Every building, tree and rock registers its outline in `engine/solids.js` as it is placed, and `engine/motion.js` moves Willy around them. `motion.test.js` builds the real island and flies and runs him all over it. The camera stops at walls; trunks and posts in its way turn see-through.
- **Signs and emblems** are one picture, `assets/signs.webp`, made by `scripts/render-signs.mjs`. Company and school names and emblems belong to their owners and only mark the places.
- **When it loads.** The engine and the character (about 0.7 MB compressed) are fetched only when the island is on screen, so a link straight to an entry never pays for them. A picture of the same view stands in until it is ready.
- **When it waits.** With reduced motion, data saving or no graphics card, the picture stays and a button starts the island. Without WebGL 2 the island is left out and the page starts at the résumé.
- **Slow machines.** The engine thins the grass first, then lowers the resolution, never below one pixel per CSS pixel. Phones start with thinner grass and smaller shadows.
- **A new city** needs a landmark in `engine/landmarks.js`, its spot in `engine/town.js` and a place in `STOPS` (`engine/terrain.js`), in the order of the route; a test checks that the two agree.
- **Three.js is pinned.** The engine depends on how this release handles depth textures and shader output. Compare the picture before you upgrade it.

The land, buildings, plants, clouds and textures are made in code. Two things are not, and both are CC0 (public domain): Willy's body is a recoloured [VRoid Studio sample model](https://opengameart.org/content/vroid-studio-cc0-models) by the VRoid Project, and his walk, run, idle and wave clips come from the `adventurer` character in the npm package `@netforge/asset-library-files`.

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml` on pinned Node 22 and Bun 1.4.4. It runs lint and unit tests, builds, verifies the build output, runs the browser tests against it, and publishes `build/` to GitHub Pages. Pages on a free plan needs the repository to be public. The site is a single page with in-page anchors only, so there are no client routes to break on refresh. Unknown paths get the static `404.html`.
