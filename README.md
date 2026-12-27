# MIN-HAPI OS — The Seventh Terminal

*Beyond the Black Cube, Through the Logos.*

A desktop-simulator game set in the Pleiadian Wars / Monad–Logos universe: a fictional operating
system with a real web browser, the offline LogosNet, a sixteen-chapter campaign and seven arcade
games. It runs as an ordinary application on Linux; it does not replace or modify Linux.

## Windows and macOS

**Windows (64-bit):** run `min-hapi-os-1.18.0-windows-x64.exe`. Nothing is installed; it unpacks itself each time, so
starting takes a little while. It is not code-signed, so SmartScreen may warn: *More info → Run anyway*.

**macOS:** unzip `macos-arm64` (Apple Silicon) or `macos-x64` (Intel) and move **MIN-HAPI OS** to Applications. It is
ad-hoc signed and not notarised, so on first launch macOS blocks it: open *System Settings → Privacy & Security* and
choose *Open Anyway*.

These two have been built on Linux and not yet run on a real Windows or Mac computer.

To build them: `npm run dist:win`, and `RCODESIGN=/path/to/rcodesign scripts/package-mac.sh`.

## Install on Linux Mint

**Debian package (recommended):**

```bash
sudo apt install ./min-hapi-os-1.18.0-amd64.deb
```

**AppImage:**

```bash
chmod +x min-hapi-os-1.18.0-x86_64.AppImage
./min-hapi-os-1.18.0-x86_64.AppImage
```

AppImages usually need FUSE 2 (`sudo apt install libfuse2t64`, or `libfuse2` on older releases),
or add `--appimage-extract-and-run`. On systems that block unprivileged user namespaces the AppImage
launcher starts without Chromium's sandbox. The game then keeps real websites switched off unless
you allow them for that run. The `.deb` does not have this problem.

## Play

| You want | Do this |
| --- | --- |
| The story | Choose Campaign at registration; the **Chronicle** shows objectives and hints |
| A plain desktop | Settings → Mode → Free Desktop |
| To build things | Sandbox mode, **Site Weaver** (your pages live at `logos://my/`) and the Journal |
| Quiet | Start → Contemplation Mode |
| No Internet | Click **● Online** on the taskbar |

## Build from source

Needs Node.js 22.12 or newer.

```bash
npm ci
npm start            # build and run
npm run dev          # run with live reload of the interface
npm run typecheck
npm test             # unit tests
npm run e2e          # drive the real app (needs a display; on a server: xvfb-run -a npm run e2e)
npm run dist         # AppImage and .deb in release/
python3 scripts/import-books.py <pdf folder>   # rebuild the in-game books (needs pymupdf)
npm run licenses     # regenerate THIRD_PARTY_LICENSES.txt after changing bundled libraries
```

`MINHAPI_BIN=/path/to/min-hapi-os npm run e2e` tests a packaged build.
`node scripts/make-icon.mjs` redraws the icon (set `CHROMIUM_PATH` if Playwright has no browser).

## Architecture

```
src/shared/     Pure TypeScript with no Electron or DOM: all story content and rules
  content/        campaign, NPCs, encyclopedia, temple, files, star map, market
  logosnet/       page format, address parser, search, the LogosNet sites
  game/engine.ts  campaign state: facts in, chapters and notices out
  terminal.ts     the virtual shell
  arcade/         chess opponent, maze, solitaire and tactics rules
  api.ts          the only contract between interface and main process
src/main/       Privileged process: window, SQLite, web views, permissions, downloads, ad-blocking
src/preload/    Exposes api.ts to the interface, and nothing else
src/renderer/   React interface: window manager, applications, games, art, synthesised audio
```

- **Real web pages** are `WebContentsView`s owned by the main process, with no preload, no Node,
  sandboxed, in their own session (`persist:web`, or an in-memory one for private tabs).
- **The LogosNet** is data rendered by the interface. A page cannot contain HTML or script.
  `logos://` is resolved inside the app and is deliberately unreachable from real web pages.
- **Saves** are in `~/.config/MIN-HAPI OS/`: `save.db` (game, journal, your sites) and `web.db`
  (history, bookmarks, downloads, permissions). Browsing never feeds progression.

## Security and privacy

- Sandbox and context isolation everywhere; Node integration off.
- Every IPC call checks the sender and validates its arguments.
- Camera, microphone, location, notifications and clipboard reading ask first; other permissions are refused.
- Certificate errors are never bypassed.
- No telemetry. Spellchecking is off because Chromium would fetch dictionaries from Google;
  the end-to-end test fails if the app contacts any host on its own.
- Ad-blocking is off by default. Turning it on downloads public filter lists.
- Keep Electron current: `npm outdated electron`, then rebuild and run the tests.

## Extending

**A website** — add a `Site` in `src/shared/logosnet/sites/`, list it in `logosnet/registry.ts`,
and add a `.skin-<name>` rule in `styles/os.css`. Link with `[label](logos://host/page)`.
`requires: '<fact>'` locks it in campaign mode. A new interactive widget is a `case` in
`renderer/apps/LogosPage.tsx`.

**A character** — add to `content/npcs.ts`; the portrait is drawn from `look`.

**A mission** — in `content/campaign.ts`, add an objective with a `need` fact. Facts are
`visit:<url>`, `mail:<id>`, `read:<article>`, `answered:<node>`, `solved:<puzzle>`, `cmd:<name>`, or
anything a dialogue choice `grants`. Add mail or chat nodes with `when` conditions.
`tests/unit/campaign.test.ts` plays the story through; update it with your change.

**An application** — write a component taking `AppProps`, then add one line to
`renderer/apps/registry.tsx` and an icon in `art/Art.tsx`.

## Limits

- Protected (DRM) video does not play, and some sites refuse embedded browsers or sign-ins.
  Use *Open in system browser* for those.
- Built and tested on x86-64 only.

## Licences

The fiction is CC BY-SA 4.0 (`LICENSE-LORE.md`). Bundled libraries are MIT, BSD-2-Clause and
MPL-2.0 (`THIRD_PARTY_LICENSES.txt`). **No licence has yet been chosen for the program code.**
All art and sound is drawn or synthesised by the program.
