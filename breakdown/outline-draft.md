# Breakdown: working notes (not the breakdown itself)

> The Agent wrote these notes from the project documents, the git history, and the saved session transcript, to help the Developer write `breakdown.md` in their own voice. Every fact has a source in brackets. Anything the Agent could not verify is marked **Developer to supply** or **Developer to confirm**. Nothing here is a result the Agent made up, and nothing here should be copied in without the Developer checking it against the finished project.

Checked on 2026-12-07 against commit `f427861` plus the uncommitted enemy-types work in the working tree.

## Title block

- Title: Code: Color [`src/game/title.ts`]
- Developer name: **Developer to supply.** Course line from the template: AET 330T AI Explorations, Fall 2026. Date: **Developer to supply.**
- Try it: https://utkiki0.github.io/code-color/ (GitHub Pages; every deploy the Agent checked succeeded) [`git remote`, deploy runs]
- Repository: https://github.com/UTKiki0/code-color [`git remote get-url origin`]
- Hero image: **Developer to choose.** Good candidates, all reproducible from the live game: a battle with items on the wooden board; the three canvas enemies with their splats; a boss fight with both splats. The Agent can save screenshots into this folder on request.

## Overview

Facts to draw on [`spec.md`, "Intended experience" and the rules sections]:

- A painting-themed match-3 battle RPG for desktop and touch screens, played in a browser.
- On a 7 by 7 board you swipe to match three or more bottles. Matching collects paint (red, yellow, blue, up to 9 each); grey bottles hurt enemies. You can spend paint on an enemy or mix two full bottles into a green, purple, or orange mix, or a rainbow.
- Enemies are living canvases with attack countdowns that only move when you move.
- A run is three stages, each two regular battles then a boss (nine encounters). Beating a boss lets you pick a new weapon.
- Three characters (Splat, Stroke, Roll; working names), two unlocked by progress and saved in the browser.
- Audience: RPG players who enjoy builds with approachable rules for casual players [`spec.md`, "Intended experience"]. **Developer to supply** the reason you built it, in your own words.

## Goals

- Pitch goals: repeatable runs of roughly 30 minutes, paint mixing on a separate palette, enemy countdowns, equipment, three characters, a final boss, first milestone one playable battle [`pitch.md`, `research.md` scope log 2026-11-09].
- What changed after the pitch [`research.md`, "Scope changes"]:
  - 2026-11-09: platform changed from Godot to a browser build, gameplay and scope retained. The record notes this is the Developer's preference and that no technical comparison was run.
  - 2026-11-16: boss special abilities added (the pitch named only a final boss), with three bosses per run.
  - 2026-11-17: mixes reworked, board items added, a second regular battle per stage, boss heal raised from 10 to 15.
- Experience goals vs technical goals: **Developer to write.**

## Starting point and tech stack

- Starting point: the repository's first commit (2026-11-02) is the pitch and project documents; the code starts on 2026-11-16 [`git log`]. **Developer to confirm** that nothing was reused from an earlier project.
- Stack: TypeScript, Vite, Vitest, DOM and CSS rendering (no Canvas, no game framework), Pointer Events for mouse and touch, `localStorage` for saved unlocks, GitHub Pages hosting [`research.md`, 2026-11-09 stack decision]. Versions: TypeScript 7.0.2, Vite 8.3.8, Vitest 5.1.0, Node 26.13.1 [`research.md`, sources].
- Lean: three development dependencies and no runtime dependencies [`package.json`].
- Font and art: the Jersey pixel fonts (SIL Open Font License, credited in `research.md`); the sprites are the Developer's own [`research.md`, "Sources and credits"; **Developer to confirm** origin and licence of the art].
- AI tools: Claude Code in VS Code, working under the rules in `AGENTS.md` (the Developer decides, the Agent proposes and verifies). **Developer to supply** the model names you want to state.
- Tools used outside the repository, in a scratch folder: a headless balance simulator (a greedy bot playing seeded runs through the real rules), scripted Chrome checks with `puppeteer-core`, and `fontTools` (once, to trim the fonts) [`plan.md` entries].

## Design

- Direction: playful, slightly chaotic, cartoony [`spec.md`, "Visual and content rules"], now realised in the Developer's pixel art: potion-style bottles, canvas-and-easel enemies, paint-splat countdowns, a wooden board.
- One consistent scale for all pixel art: every picture is drawn at tile size / 32 screen pixels per art pixel, and the text uses the Jersey font at its native sizes times that same scale [`spec.md`, "Pictures" and "Text"; `art/README.md`]. Measured scale on common screens is in `plan.md` (about 1.0 to 1.4 on phones, up to about 1.7 on wide windows).
- Layout: one column, sized so the page fits the screen without scrolling, with safe-area handling for notches and floating browser bars [`spec.md`, "Phone screens and a page that does not scroll"].
- Interaction: swipe to swap, drag paint onto enemies or onto another bottle to mix, tap board items, drag a held mix; unlock popups; Rerun and Menu.
- Reference images and sketches: the Developer's hand sketch of the enemy layout (`reference/IMG_0150.HEIC`, kept out of the repository because of its size) and the sprite sheets in `art/`. **Developer to choose** which to caption.

## How the system works

Diagram (from `spec.md`, "Architecture", as built):

```
 Pointer events ──> ui/ (DOM + CSS) ──commands──> game/ (pure TypeScript)
                      ^                              |
                      └──── state + events ──────────┘

 save/ (localStorage) <── unlocked characters only ── ui/
 tests/ (Vitest) ──────── commands ──────> game/ (no DOM needed)
```

- `game/` holds every rule and uses a seedable random number generator, so a test can force any outcome. `ui/` shows state and replays the events `game/` returns as animation, and makes no rule decisions. If the two ever disagree, the state wins.
- Rules are data: paint effects, mixes, weapons, items, characters, stages, and boss abilities are table entries applied by shared functions, so a new one is a new entry, not a special case [`spec.md`, "Structure rules"; `src/game/rules.ts`].
- One turn pipeline: a swipe and a tapped item both go through the same turn resolution (matches and cascades, burn, deaths, countdowns, attacks, boss abilities, then win or lose) [`src/game/battle.ts`].
- Size: 25 TypeScript source files (about 2,489 lines) and 14 test files (about 2,252 lines) at the time of checking [`wc -l`].
- Note on one stale part of the spec: the Agent fixed outdated statements in the architecture section on 2026-12-07 (it still said "nothing is implemented yet"); the rest was current.

## Process and key decisions

Five consequential decisions, with where the evidence is:

1. **Browser instead of Godot** (2026-11-09). Alternative: Godot, the pitch's plan. Chosen: a browser build. Reason recorded: the Developer's preference; no technical comparison was run [`research.md`]. **Developer to supply** your own reasons.
2. **Stack and architecture** (2026-11-09, 2026-11-16). Alternatives considered: Canvas, Phaser, React or Svelte. Chosen: DOM and CSS with a pure rules module and an event-driven UI, trading simplicity for having to drive animation from returned events [`spec.md`, "Decisions and changes"].
3. **Balance by simulation and playtesting** (2026-11-17, 2026-12-07). The simulator showed the greedy bot winning about 1% of runs; board items moved it to about 30 to 37%; a second regular battle per stage dropped it to about 1 to 4%; a boss heal of 15 brought it to about 2 to 8% [`plan.md`, checkpoint 10 entries]. The Developer then played full runs and judged them not unfair. The enemy types (2026-12-07) lowered the bot's win rate again, and the Developer chose to lower the enemies' base HP by 2 to keep difficulty about the same. The Agent's note that the bot is weaker than a person is in the same entries.
4. **Items and mix rework to fix paint feeling unrewarding** (2026-11-17). The Developer found mixes unrewarding for their cost; the Agent measured per-paint value (orange 15 damage for 18 paint against 3 damage for 3 yellow) and warned it might still feel weak; the Developer chose to playtest first [`plan.md`].
5. **One pixel scale for all art and text** (2026-11-17 and 2026-11-30). Alternatives: a whole-number scale (too wide or too small for phones) or per-element sizes (three different rates in the first sprite pass). Chosen: one rate everywhere, with the measured trade-off written into the documents [`plan.md`, `art/README.md`].

Moments where the Developer corrected or redirected the Agent (the template asks for at least one) [`plan.md` and `transcripts/2026-11-30-234249.md`]:

- A mix still held at the end of a battle: the Agent first let it carry into the next battle; the Developer decided it must be discarded (2026-11-16, checkpoint 6).
- The paintball gun: the Agent had given it no bonus; the Developer said it should get one, so it now adds +1 white (now grey) damage per match (2026-11-16).
- The roller was too strong: the Developer asked for lower damage, and later set one base damage per match for every weapon (2026-11-16).
- The green mix soft lock: the Agent's own rule (refuse the drop at full HP) trapped the player with a held mix and a locked board; the Developer found it and chose the fix (2026-11-17).
- "Don't put the palette behind the mixing ones": the Agent removed the tile only from the held mix; the Developer's screenshot showed the paint storage bottles were meant; the Agent's plan entry records the lesson to confirm ambiguous requests (2026-11-30).
- The iPhone screenshot showing the game under the Dynamic Island and floating bars led to the safe-area and no-scroll layout work (2026-11-30).

Scope changes and cuts [`research.md`, `spec.md`]: added: boss abilities, board items, a second battle per stage, reworked mixes, character paint edges. Deferred or cut: keyboard operation (deferred to Phase 5), a weapon data table (deferred until after playtesting), boss and character art (placeholders: the blank canvas is the boss, characters show a lettered square), the 30-minute target (not reached) and any encounter variety beyond the four enemy types.

## Testing and results

How it was verified [`plan.md`]:

- 245 automated tests (Vitest) across 14 files, each acceptance check mapped to its tests, with one gap recorded: a shuffle after a move is only tested at the board level.
- Deliberate breakage after each feature: the Agent broke the code on purpose and confirmed the matching test failed, then restored it (recorded per feature in `plan.md`).
- Scripted Chrome runs at phone sizes (and with simulated notch and floating bars) for layout, fit, drag and tap handling, and the screens; a headless balance simulator.
- Developer playtests on desktop and phone: **Developer to describe** (what you played, how long, what you noticed).
- Peer review: none received as of 2026-12-07 [no document records any]. **Developer to supply** feedback and what you changed in response.
- Estimated run length: about 8 to 12 minutes, against the 30 minute target. This is the Agent's estimate from move counts, not a measurement; playtest timings would replace it.

Against the goals:

| Goal | Status | Source |
|---|---|---|
| Repeatable runs | Done (three stages, nine encounters, new run any time) | `spec.md`, `plan.md` |
| Paint matching, storage, mixing, spending | Done | `spec.md` |
| Enemy countdowns | Done | `spec.md` |
| Equipment (weapons) with choices | Done (three weapons, choice after two bosses) | `spec.md` |
| Final boss | Done, with three boss abilities (an addition) | `spec.md` |
| Three characters, two unlocked and saved | Done in Chrome; saved unlocks not yet confirmed on a real phone | `plan.md` |
| Public delivery | Done (GitHub Pages) | deploy runs |
| About 30 minute runs | Not reached (about 8 to 12 minutes estimated) | this file |
| Encounter variety | Partly done: four enemy types, one per canvas face (angry hits harder, tongue attacks sooner, neutral is tougher, happy is the baseline); no new enemy art, events, or extra stages | `spec.md` ("Enemy types"), `plan.md` 2026-12-07 |
| Keyboard operation | Deferred, not built | `spec.md` |
| Stretch goals | None were approved in the pitch | `pitch.md` |

Unfinished or unconfirmed: the real-phone check of saved unlocks and the floating-bar allowance (`?insets` screenshots outstanding), character sprites (placeholder), boss art (placeholder), and Studio director approval of the pitch, which `research.md` records as unconfirmed.
