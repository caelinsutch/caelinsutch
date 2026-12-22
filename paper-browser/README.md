# Paper Browser

A desktop interaction study. Run these commands from `paper-browser` with Node 22.6 or newer.

```sh
npm ci
npx playwright install chromium
npm run dev
```

Open the printed local URL in a browser with WebGL 2. The plus button and corner tears cycle through Wikipedia, Apple and GitHub. Cached images and link positions keep the next sheet ready. Reload requests a fresh page. Append `?field` for the original Field Press demo.

- Click the address bar to edit it. Enter loads a public website such as `www.wikipedia.org` or a local page such as `field.press/weather`. Other text stays in the bar for that history entry. Escape cancels the edit or pending capture.
- If a site fails to load, edit its address, click Try again, go Back or tear off the illustrated error page. Retry replaces the failed history entry.
- New tears slide beneath earlier scraps. Pick up a loose piece to bring it to the front.
- Pull either bottom corner up, down, diagonally or toward the opposite edge. The downward distance adjusts to the desk margin. Pause to inspect the fold. If you release after a break, grab the sheet or its original corner again to continue.
- Drag a detached page to move it. Hold still for 220 ms on a fresh press to begin the 800 ms crumple, or press Space without releasing the original grip. Flick to throw. A slow release drops the ball nearby. A fast flick sends it bouncing off the edges of the screen.
- R resets the desk. Escape releases without a throw. The speaker toggles the recorded effects.

## Verification and recording

```sh
npm run build
npm test
npm run test:failure
npm run test:sites
npm run test:hybrid
npx playwright install webkit
npm run test:trackpad
npm run film
```

The `test:trackpad` suite verifies that only a held drag can lift a corner and that taps and two-finger scrolling leave the paper attached in WebKit and Chromium at a 2× display scale. The optional `test:sites` check loads Wikipedia and example.com, follows a link to IANA, and exercises scrolling, tearing and history. The hybrid check tests live interaction, switching modes, scroll retention and tearing across public sites. Both need internet access and can vary with site availability and embedding policies. Pass URLs with `npm run test:hybrid -- example.com www.wikipedia.org` to select sites. Comparison images go to `/tmp/paper-*.jpg`. The physics tests cover slow drops, medium throws, fast rebounds and 24 launch directions. The interaction test uses a local Vite server and headless Chromium. The film command also needs FFmpeg with libx264. It renders 660 frames at 1440 × 900 to `Paper-Browser.mp4`, replacing an existing export. The take includes a stereo mix. To update just the sound for the same keyframes, use `npm run film -- --audio-only`. Its pointer keyframes and button cues live in `film.mjs`. The film query parameter suspends the live animation loop for fixed-step capture.

## Implementation notes

- `pages.ts` draws the print procedurally and creates selectable SVG documents. Each same-origin iframe and its texture use the same source. Texture coordinates crop to the current scroll offset.
- `paper001.jpg` is the unmodified 1K color map from [ambientCG Paper 001](https://ambientcg.com/view?id=Paper001), released under CC0. The page and mesh use this map for subtle color variation. Surface normals come from the shape of the fold.
- Open-source references for curl and shading include [BookFlip](https://github.com/gl-transitions/gl-transitions/blob/master/transitions/BookFlip.glsl) and [pdflip](https://github.com/WapplerSystems/pdflip).
- `bounce.ts` handles launch velocity, height, drag and impacts at 120 Hz. The screen projection exaggerates the arc and the edges return 84% of the horizontal speed on impact.
- `paper.ts` shapes the corner over a varying bend radius. `mechanics.ts` applies inertia, stretch, shear and bend constraints while pinning the grip and intact seam. Three squeezes gather the original texture into a shell with overlapping folds and recessed creases. This approximation does not simulate paper self-collision.
- `light.ts` projects mesh height into a depth map for contact shadows and self-shadowing. The visual height of the ball changes with its bounce.
- `main.ts` handles input, navigation, Web Audio and desk physics. The binding and viewport use simplified collision boundaries. Camera and hit testing use CSS pixels.

## External pages

The local Vite dev and preview servers use Playwright and a fresh Chromium session to capture a public page. A static deployment of `dist` alone has no capture service. The local renderer visits the entered URL and fetches public resources directly. It does not use your browser cookies or an external screenshot provider.

When the captured response permits embedding, the browser also requests the site directly in a sandboxed iframe. Chromium uses a credentialless frame where supported. Scripts can run, but form submissions, popups and top-level navigation are restricted. Avoid entering sensitive information. Live content can differ by browser or location.

Click the globe in the address bar to switch between the tearable image and live view when available. The app stays on the image for restrictive framing headers or a load timeout. Some browsers report a successful load for an error page. Click the globe if a live frame is blank. Captured links stay above the frame so they enter paper history. They can drift if the live layout changes. A new document loaded inside the frame returns to the original snapshot.

The paper uses the original capture at the current scroll position. Typed text, animations, menus and later changes inside a live website do not transfer to the paper. The capture is a scrollable image with clickable links, limited to the first 3,600 CSS pixels and 500 link rectangles. Only the visible portion tears away. Reload refreshes the capture. Forms, video playback and signed-in browsing are unavailable on the image. Sites that restrict automated visits, depend on interactive scripts, or exceed the request or time budget may fail or display incompletely. The capture service accepts public HTTP and HTTPS hostnames on standard ports and rejects private addresses. Keep it on localhost.

Desktop Chromium is the tested target.

## Sound sources

The six local recordings are [CC0](https://creativecommons.org/publicdomain/zero/1.0/) previews from Freesound. `sound.ts` selects, trims, layers, filters, pitch-shifts and pans them at playback time.

- BenjaminNelan, [Paper Rustle](https://freesound.org/people/BenjaminNelan/sounds/353125/) (`rustle.mp3`)
- omgitsjo, [Paper Rip 1](https://freesound.org/people/omgitsjo/sounds/710160/), [Paper Rip 2](https://freesound.org/people/omgitsjo/sounds/710161/) and [Paper Rip 3](https://freesound.org/people/omgitsjo/sounds/710162/) (`snap.mp3`, `split.mp3`, `rip.mp3`)
- OwlStorm, [Crumpling Paper](https://freesound.org/people/OwlStorm/sounds/151231/) (`crunch.mp3`)
- indigosierra, [drop.wav](https://freesound.org/people/indigosierra/sounds/82563/) (`drop.mp3`)

## Cloudflare deployment

Keep this directory in the repository. Vite loads the credit’s shared theme and fonts from `packages/ui`. The credit is an HTML link styled with design tokens.

- `npm ci && npm run deploy:check` builds the app and checks the Worker bundle without publishing.
- `npx wrangler dev --local` serves the built app and capture endpoint together. The first capture may download a browser.
- `npm run deploy` builds and publishes `caelinsutch-paper-browser` to the Cloudflare account’s workers.dev subdomain. The [shared Ox workflow](../.github/workflows/ox.yml) deploys relevant changes on main using the same Production environment as caelinsutch.com.

The Worker serves the built assets and sends requested public website URLs to Cloudflare Browser Run for rendering. Browser Run usage can incur charges. The capture route requires a same-origin POST with the app header and rate limits requests to six per IP per minute. This limit is not an account-wide spending cap. Keep the Vite capture service local.
