# Oreo Clicker

[Play on GitHub Pages](https://hadabo.github.io/oreo-clicker/)
· [CI and deployments](https://github.com/hadabo/oreo-clicker/actions/workflows/pages.yml)

## Install the web app

Open the [game](https://hadabo.github.io/oreo-clicker/) online. Select **Install**
(the phone with a plus beside Settings) for installation options and offline status.

- **Chrome or Edge:** Choose **Install app** when offered, or use the browser menu.
- **Safari:** On iPhone or iPad use **Share → Add to Home Screen**. On Mac use
  **File → Add to Dock**.

Launch the installed app online once and check for **Ready to play offline**.
Installation depends on browser support; the game also runs in a normal tab.
If migrating from the old standalone file, use **Settings → Export** in the
old game and **Import** in the web app.

## Playing v2.3

Use the mode switch above the playfield. Both modes use the same Oreo balance,
shop, automatic production, prestige upgrades and achievements.

- **Classic:** Tap the cookie, or focus it and press Space or Enter. Keep tapping
  to build a combo. The gold ring charges a power tap every 20 taps. Its
  multiplier increases as you clear stages. Spend Oreos on gadgets to earn
  more every second.
- **Stack 3D:** Select **Start stacking**. Tap the playfield or press Space with
  the drop button focused to land a sliding wafer. The movement alternates
  between two axes. Overhangs are cut away, so the next target gets smaller.
  The teal band tracks the remaining landing area. Aim for the gold center
  mark. Each layer earns its height in Oreos; a
  perfect drop pays triple and repairs the moving edge. A miss
  ends the run, not your earnings. **Play again** keeps your best height.
- **Double Oreos:** Combine three Classic power taps or Stack perfect drops.
  The next five successful actions pay twice as much in either mode.
  Misses cost no charges. Stage rewards and gadget production are separate.
- **Switching:** Leaving Stack pauses the run. Select **Resume** to continue
  from the last completed layer. Opening a dialog or hiding the tab pauses
  the moving wafer. Gadget production continues while you play either mode.

Both modes have endless stages. After the six opening stages, each new target
adds 200 lifetime taps in Classic or eight layers in one Stack run. Each
four-stage round ends in **Sugar rush**: double the first-clear bonus,
power taps every 10 taps in Classic, and extra edge repairs in Stack.
Stack slows down at the start of the next round. Each stage pays its bonus
once per mode, even across retries and prestige.
See the [gameplay study](docs/gameplay.md) for targets, rewards and pacing.

On phones the bottom bar switches between **Play**, **Shop**, **Progress**
and **Stats**. Larger screens keep the collection alongside the game.
A gold star on **Progress** means prestige will award new points. Confirming
resets your balance and gadgets; spend your points in **Shop**. Buying upgrades
does not reduce your multiplier or unlock another reset.
Settings includes four themes, sound, visual effects
and the auto-save interval. Reduced-motion preferences disable decorative effects;
the timing mechanic still moves during active play.

### Saves

Progress is stored in this browser, not on a server. Mode changes, drops and
purchases save immediately; other progress saves periodically, when the app
is backgrounded and on page exit.
The first load also checks the original Pages save key and adds missing gadgets.
Use **Settings → Export** before changing devices or clearing browser data.
**Import** replaces the game state with a JSON backup. Preferences and the
achievement history are separate browser-local settings.

## Development

Use Node.js 24 (the version in [.nvmrc](.nvmrc)) and npm. Run `npm ci`,
then `npm start` or `npm run dev`. Open the Vite URL, normally
<http://localhost:5173/oreo-clicker/>. Use npm for dependency changes and
commit [package-lock.json](package-lock.json) with [package.json](package.json).

| Command | Purpose |
| --- | --- |
| `npm test` | Run Vitest once, or append `-- src/Game.test.jsx` for the game tests |
| `npm run test:watch` | Rerun tests while editing |
| `npm run test:coverage` | Run tests with V8 coverage in `coverage/` |
| `npm run lint` | Run ESLint without modifying files; warnings fail the check |
| `npm run lint:fix` | Apply available ESLint fixes |
| `npm run build` | Generate the production site and offline worker in `build/` |
| `npm run preview` | Serve an existing build at <http://localhost:4173/oreo-clicker/> |
| `npm run check` | Run the same lint, test and production build checks as CI |
| `npm run deploy` | Request a fresh deployment of remote `master` via an authenticated GitHub CLI |

## CI and deployment

[GitHub Actions](.github/workflows/pages.yml) installs from the npm lockfile
and runs `npm run check` on pull requests and pushes to `master`. Only a
successful `master` run uploads the checked build and deploys it to GitHub
Pages. Pull requests cannot deploy. No manual publish step or personal token
is needed. Use `npm run deploy` only to rerun the workflow; it does not
publish local files. Check the Actions run for completion and the site URL.

Pages must use **Settings → Pages → Source → GitHub Actions**. The base
path is set in [vite.config.js](vite.config.js). To roll back, revert the
problematic change on `master` and let the workflow publish the new build.
Dependabot checks npm dependencies and Actions weekly.

PWA installation and offline caching are production features. Use `npm run build`
then `npm run preview` to test them on localhost. [The offline build](scripts/offline.js)
adds a release-specific asset list to the
[service worker](scripts/service-worker.js). The worker caches the complete
release, including lazy panels. Close all game tabs and installed windows
to let a waiting update activate, then reopen. Save data is separate from
the release cache.

## Project map

- [Game shell](src/Game.jsx) and [reducer](src/reducer.js): shared controls,
  economy and progress.
- [Modes](src/modes/): Classic and Stack components, local styles and tower
  geometry. Stack uses CSS 3D transforms and a frame-based input clock.
- [Components](src/components/): shop, settings, progress and other shared UI.
- [Hooks](src/hooks/) and [contexts](src/context/): state lifecycle, audio,
  announcements, preferences and themes.
- [Utilities](src/utils/): save handling, validation, scoring and formatting.
- [Assets](src/assets/): images and shared styles.
- [Historical notes](docs/archive/README.md): earlier plans and implementation reports.
  Paths and behavior in these snapshots refer to older versions.
