# Oreo Clicker

[Play on GitHub Pages](https://hadabo.github.io/oreo-clicker/)

## Playing v2.1

Use the mode switch above the playfield. Both modes use the same Oreo balance,
shop, automatic production, prestige upgrades and achievements.

- **Classic:** Tap the cookie, or focus it and press Space or Enter. Keep tapping
  to build a combo. The gold ring charges a power tap every 20 taps. Its
  multiplier increases as you clear stages. Spend Oreos on gadgets to earn
  more every second.
- **Stack 3D:** Select **Start stacking**. Tap the playfield or press Space with
  the drop button focused to land a sliding wafer. The movement alternates
  between two axes. Overhangs are cut away, so the next target gets smaller.
  Aim for the gold center mark. Each layer earns its height in Oreos; a
  perfect drop pays triple and repairs the moving edge. A miss
  ends the run, not your earnings. **Play again** keeps your best height.
- **Switching:** Leaving Stack pauses the run. Select **Resume** to continue
  from the last completed layer. Opening Settings or hiding the tab pauses
  the moving wafer. Gadget production continues while you play either mode.

Each mode has six stages. Classic counts lifetime taps; Stack requires a single
run and speeds up after each stage. Each stage pays its bonus once per mode,
even across retries and prestige. Play continues after the final stage.
See the [gameplay study](docs/gameplay.md) for targets, rewards and pacing.

Use **Shop**, **Progress** and **Stats** to buy gadgets, see the stage map
and check your best stack. Settings includes four themes, sound, visual effects
and the auto-save interval. Reduced-motion preferences disable decorative effects;
the timing mechanic still moves during active play.

### Saves

Progress is stored in this browser, not on a server. Mode changes, drops and
purchases save immediately; other progress saves periodically and on page exit.
The first load also checks the original Pages save key and adds missing gadgets.
Use **Settings → Export** before changing devices or clearing browser data.
**Import** replaces the game state with a JSON backup. Preferences and the
achievement history are separate browser-local settings.

## Development

Use Node.js 22 or 24 and npm. Run `npm ci`, then `npm start`. The development
server opens the game under `/oreo-clicker/`.

| Command | Purpose |
| --- | --- |
| `npm test -- --watchAll=false --runInBand` | Run the Jest suite once |
| `npx eslint src --ext .js,.jsx` | Lint without modifying files |
| `npm run build` | Generate the production site in `build/` |
| `npm run deploy` | Build and publish `build/` to the `gh-pages` branch |

Deployment requires write access to `hadabo/oreo-clicker`. Push the verified
source to `master` first, then run the deploy command. Verify the published
asset manifest matches the local build and smoke-test both modes on Pages.
The service worker in `public/` retires the old cache-first worker. If an
older installation shows the previous interface, close old tabs and reload.

## Project map

- [Game shell](src/Game.js) and [reducer](src/reducer.js): shared controls,
  economy and progress.
- [Modes](src/modes/): Classic and Stack components, local styles and tower
  geometry. Stack uses CSS 3D transforms and a frame-based input clock.
- [Components](src/components/): shop, settings, progress and other shared UI.
- [Hooks](src/hooks/) and [contexts](src/context/): state lifecycle, audio,
  announcements, preferences and themes.
- [Utilities](src/utils/): save handling, validation, scoring and formatting.
- [Assets](src/assets/): images and shared styles.
- [Historical notes](docs/archive/): earlier plans and implementation reports.
  Paths and behavior in these snapshots refer to older versions.
