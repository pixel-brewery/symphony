# California Games — Atari Lynx

This directory retains an inactive, self-contained TypeScript reconstruction of the 1989 Atari Lynx release. The model advances at a deterministic 60 Hz, the renderer writes a native 160 × 102 indexed framebuffer, and the audio adapter synthesizes four mono Lynx-style channels. The game is intentionally absent from the catalog, command palette, shared leaderboard projection and active route table. Its former route falls back to Overview. Symphony does not bundle or execute a ROM, emulator, sampled soundtrack or remote runtime.

`CaliforniaGamesViewPresenter` owns the Signals, Commands, sound and the header key rerouting; `CaliforniaGamesView` is an empty View whose playfield canvas is driven by the shared `ArcadeCanvasDirective`. The shared `ArcadeCanvasController` remains the only browser frame/input owner. Game rules, rendering and audio remain game-local so a second global engine is not introduced for one Lynx title.

## Sources inspected

- [Original Atari Lynx manual](https://static.atariage.com/manual_html_page.php?SoftwareID=2413): cartridge flow, four events, controls, time limits, scoring rules, ComLynx setup, Pause and Option-key combinations.
- [Atari Lynx hardware reference](https://github.com/asterick/atari-lynx-hardware-reference): 160 × 102 display, 4-bpp indexed framebuffer, 16 colors from 4096, sprite scaling/flip/tilt/collision and the four-channel Mikey audio architecture.
- [California Games screenshots preserved by AtariAge](https://atariage.com/screenshot_page.php?SoftwareLabelID=1871): title, event menu, HUD placement, event composition, sprite scale, Surfing tube and Half Pipe camera.
- [Atari Compendium Lynx notes](https://www.ataricompendium.com/game_library/easter_eggs/lynx/lynx_california_games.html): Half Pipe Option 2 scaling, Surfing pelican and exceptional 360 scoring.
- [LaunchBox Games Database entry](https://gamesdb.launchbox-app.com/games/details/18998-california-games): retail Lynx cover provenance.

These sources document rules and visible behavior but do not publish original sprite bytes, complete track geometry, collision masks, physics constants, audio register streams or every score table. Values without a published contract are calibrated reconstructions and are not described as frame-, register-, cycle- or byte-exact.

## Cartridge flow

The original flow is present inside the canvas: animated Epyx opening, California Games title, A/B start, four-item event menu, three-second countdown, event, event-over transition and the selected event's top-three screen. New qualifying entries are highlighted, and A/B returns to the event menu. Top threes remain available for the route visit. The Lynx release has no automatic six-event championship flow; only BMX, Surfing, Half Pipe and Foot Bag are offered.

The one-player setting uses Arrow keys, Z as A and X as B. The local two-player adaptation adds WASD, F as A and G as B. Q/E and R/T represent Option 1/Option 2 for players one/two. P or Escape is Pause; Option 1 + Pause restarts at the title, and Option 2 + Pause rotates the framebuffer and direction handling. The original ComLynx mode required a console and cartridge per player; shared-keyboard play is an explicit Symphony adaptation.

## Events

- **BMX** — 90 seconds, acceleration/braking/steering, A jump/remount, B flips, perspective course obstacles, crash recovery, remaining-time score and 25 percent finish bonus. Single through quadruple flips score 10/50/100/200.
- **Surfing** — 90 seconds, A starts and tightens turns, turns/tube/aerial/ride scoring, three single-player or six two-player wipeouts, 600-point quadruple and 1,200-point unreal 360, multiplayer contact and the late pelican appearance.
- **Half Pipe** — 75 seconds or three falls, rhythmic pumping, kick turns, aerials and held handplants. The renderer scales the rider with the camera and preserves the Option 2 scaling demonstration.
- **Foot Bag** — 90 seconds, movement/jump/turn/kick/catch/trip controls, total and current-combination scoring, drop reset, repeated-move multipliers, head/catch/turn/heel-lift/seagull/trip awards and the named Axle, Horseshoe, Jester, Double Arch and Doda combinations.

God mode prevents a crash, wipeout, fall or drop from ending the relevant event. It does not auto-finish events or award points.

## Graphics and audio

`CaliforniaGamesSurface` owns an index byte per logical pixel and clipping, lines, rectangles, flip, scale, shear, checker transparency and collision masks. `CaliforniaGamesRenderer` reconstructs the complete flow in a fixed 16-color Lynx palette, writes RGBA only at the canvas boundary, rotates the logical frame for the original flipped mode, disables smoothing and uses the largest integer scale that fits inside the complete inner pane below the Mosaik header. The framebuffer remains 160:102 and centered; unused edges use the darkest palette tone rather than stretching pixels. The original Lynx colors are a deliberate exception to the older monochrome Arcade renderers; application controls remain Mosaik Soho.

`LynxAudioChannel` models a 240 Hz sequenced tone/noise voice with a configurable 12-bit LFSR, integration and signed volume. `CaliforniaGamesAudio` mixes four voices to mono, caches six reconstructed music programs (title, high scores and one per event), plays simulation-ID-deduplicated effects, and owns gesture unlock, mute, pause, reset and disposal. The programs are new transcriptions in the style and event structure of the Lynx score, not copied samples or verified register dumps. Exact original melody licensing and register identity are therefore not claimed.

## Archived Symphony integration

No active route or gallery entry registers this game. The retained retail cover remains a lossless WebP archive. The shared leaderboard schema and ranking still accept previously stored event results so existing profile data is not destroyed, but the Arcade dialog does not display them. Re-enabling the game requires an explicit product decision and renewed UI, fidelity and end-to-end review.

The header, controls, instructions and fallback state use the installed Mosaik Soho components and tokens. The catalog and the game are both normal View/ViewPresenter pairs. The renderer stays sandboxed and uses no Node.js, IPC, orchestrator or desktop API.

## Verification

Adjacent model tests cover intro/menu transitions, all four event controls and limits, scoring, high scores, pause chords, screen flip, two players, God mode and deterministic catch-up. Surface/renderer tests cover the indexed palette, primitives, sprites, each scene, aspect-preserving output and screen flip. Audio tests cover all programs/effects, four-channel synthesis, de-duplication and lifecycle. ViewPresenter tests cover browser routing, focused-header input recovery, editable-field exclusion, two-player restart, pause-preserving instructions, once-only leaderboard writes, instruction audio suspension and cleanup. `apps/renderer-e2e/src/arcade-california-games.spec.ts` is retained as an archived implementation exercise; the active catalog journey instead verifies that the game is not registered or reachable.
