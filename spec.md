# Specification

> EDITING DIRECTIVE: DEVELOPER AND AGENT EDIT THIS FILE COLLABORATIVELY. THE DEVELOPER MUST REVIEW AND APPROVE ITS CONTENT.

Purpose: Keep a concise, testable description of what the project should do now and how the system is structured to do it.

## Working agreement

Developer: Approve the intended behavior and the system's structure, test directly, understand each part well enough to explain it in your own words, and update this file whenever either changes.

Agent: Read the project documents and inspect the project. Turn the Developer's decisions into acceptance checks without inventing product choices or freezing details that still need testing. Propose structures suited to the project's scope, with their trade-offs, in plain language. Keep the architecture consistent with the actual project and point out where they have drifted apart. Do not restructure the project without the Developer's approval.

When you begin this step, start a fresh chat so its transcript stays clean. For example:

`Read the project documents, inspect the project, and help me specify what the next version should do.`

## Intended experience

What Users should be able to do and experience in the current version, tied to the goals in your pitch.

**Platform decision approved by the Developer, 2026-11-09:** Build Code: Color as a browser-based game. Keep the painting-themed match-3 battle RPG, its playful cartoon direction, and its audience of RPG players who enjoy builds with approachable rules for casual players.

The retained scope includes repeatable runs targeting roughly 30 minutes, equipment rewards and a final boss, and three characters: one initially available and two unlocked through distinct goals. Equipment and stored paint reset between runs; character unlocks persist. Exact unlock conditions and scoring remain open.

## Behavior and acceptance checks

For each feature or behavior you are building, describe what it should do and what counts as working, including failure cases and accessibility where they apply. Distinguish approved behavior from provisional ideas, and leave untested details open until they are needed.

The first playable milestone remains one battle demonstrating bottle matching, cascades, paint storage, separate palette mixing, paint abilities, an equipment effect, and enemy countdowns. Retain these checks from the pitch; implementation and verification remain pending:

- A successful board move collects paint from its matches and cascades and advances enemy countdowns exactly once.
- Mixing and spending stored paint do not advance enemy countdowns.
- An enemy attacks when its countdown reaches zero.
- The player can win or lose the battle and restart.

### Battle rules (Developer-approved 2026-11-16; numbers are starting values to be tuned by playtesting)

**Board**
- 7×7 grid. The player swipes a bottle to swap it with an adjacent one. A match is 3 or more in a row, horizontal or vertical.
- Bottle types: red, yellow, blue, grey, empty. Each paint color has a distinct shape as well as a color. Empty bottles can be swapped and matched, and give no reward.
- A swap that makes no match reverts and is not a move. Matched bottles clear, bottles above fall, and new bottles fill in (cascades repeat until no match remains).
- If no valid move exists, the board shuffles. A shuffle is free: it advances no countdowns and ticks no burn.
- Starting spawn weights: red, yellow, blue 18% each; grey 28%; empty 18%.

**Turns**
- A turn is one successful move. Burn ticks once per turn; countdowns advance once per turn, including all cascades from that move. Mixing and spending paint are not turns.
- Order of resolution for each turn: (1) the swap, matches, and cascades resolve, collecting paint and dealing grey damage; (2) burn ticks on enemies; (3) dead enemies are removed; (4) remaining countdowns advance by 1; (5) any enemy at 0 attacks the player, then resets its countdown; (6) win and lose are checked. Burn can therefore kill an enemy before it attacks.

**Matching and paint**
- Each grey match picks one random living enemy and deals it 1 damage, plus 1 more for each grey bottle beyond the third (3 greys = 1, 4 = 2, 5 = 3), plus any weapon bonus below (Developer decision, 2026-11-16, replacing the earlier per-bottle damage). A match is a group of touching cleared bottles of one type, so an L or T shape counts as one match. Each match in a cascade picks its own target.
- A battle ends at the end of turn resolution: if the last enemy dies mid-move, remaining steps run with no enemies left, so burn and attacks do nothing.
- Each red, yellow, or blue bottle cleared adds 1 paint of that color to its storage bottle, up to a maximum of 9. Storage bottles sit above the board.
- Only grey bottles deal damage on a match.

**Board items** (Developer decision, 2026-11-17; the rules below were built and tested in checkpoint 10, step 3a, and the screen in step 3b)
- A match that is a group of touching bottles of one type leaves one item on the board. Priority: a run of 5 or more makes a color item, a T or L (a row of 3 or more and a column of 3 or more sharing a bottle) makes a bomb, and a run of 4 makes a line item. The match's other bottles clear as usual, and all of its bottles still count for paint and damage.
- Line item: clears its whole row (made by 4 across) or its whole column (made by 4 down). Bomb: clears the 5x5 area centered on it (less at an edge or corner). Color item: clears every bottle of the color it was made from (red, yellow, blue, or grey), and itself.
- The item appears at the bottle the player dragged if it is in the match, else at the other swapped bottle, else at the first bottle of the match (for cascades). Matches of empties make no item. Cascade steps make items too (Agent's choice, so every step follows one rule; not yet reviewed).
- The player taps an item to use it. This is a turn (Developer decision): the cleared bottles give paint and grey damage, then bottles fall and cascade, then burn, countdowns, and attacks resolve as for a swipe. It cannot be used while a mix is held. Tapping a bottle that is not an item does nothing.
- Cleared grey bottles deal damage by the usual rule, once per group of touching greys: 1 damage plus 1 for each grey beyond the third, plus the weapon bonus, to one random enemy (every enemy for the roller). Cleared paint bottles give paint.
- An item caught in another item's clear goes off too, so items can chain. Items never match, even three side by side. An item can be swiped like a bottle, and the swap must still make a match.
- A board with an item always has a move, so the free shuffle happens only with no matching swap and no item. A boss's ink blot never takes an item.
- Display: the pictures come from the Developer's sprite sheet (see Pictures below); a new item pops in. Tapping an item replays like a move: the cleared bottles pop, then the board falls and cascades. The message line says "Made a Bomb item" and "Used the Row line". The cell's screen-reader label names the item and what it does.

**Spending paint on an enemy** (drag a storage bottle onto an enemy; costs 3 paint)
- Red: burn of 1 damage per turn for 3 turns.
- Yellow: 3 damage immediately (Developer change, 2026-11-16; it was 2).
- Blue: the enemy's countdown increases by 1.
- Burning again refreshes the duration; it does not stack.
- Spending is allowed while a mix is held (Developer decision, 2026-11-16). The brush changes only direct red and yellow spends for now; the Developer may widen it after playtesting.

**Mixing** (drag a full storage bottle onto another full storage bottle; consumes 9 of each ingredient)
- The mixed paint is held, shown over the storage bottles. The player then drags it onto an enemy to apply it, or onto the one remaining full paint bottle to make rainbow. Nothing is applied until the player drops it.
- Rainbow therefore takes two drags: first a mix of any two colors, then that mix onto the third full color. The player consumes 9 of each color in total.
- Only one mix can be held at a time, and a mix cannot be cancelled. While a mix is held, the board is locked: the player must use the mix before swiping again, so a held mix never carries into a move.
- Green (blue + yellow): heals the player 5 HP, up to the 20 maximum. It is dropped on the player panel (which is outlined while a green mix is held) and does nothing to enemies. At full HP the drop does nothing: the mix is used up (and the message says so), which unlocks the board. Green can still be made at full HP, for example to put it into a rainbow by dropping it on a full red bottle (Developer decision, 2026-11-17; it replaced a rule that refused the drop at full HP and soft-locked the game, and then a rule that refused making green at full HP). Every mix that can be made can be used. It no longer resets a countdown. (Developer decision, 2026-11-17.)
- Purple (red + blue): countdown +2, then burn of 3 damage per turn for 3 turns (was 2). (Developer decision, 2026-11-17.)
- Orange (red + yellow): a spread attack that deals 5 damage to every living enemy, or 15 to a boss; dropped on any enemy. It replaces the burn. (Developer decision, 2026-11-17.)
- Rainbow (a held mix dropped onto the remaining full third color): 10 damage to every living enemy (20 to a boss), countdown +3, and burn of 2 damage per turn for 3 turns on every enemy that survives. It replaces the random mix effect. (Developer decision, 2026-11-17.)
- A boss is the single enemy of a boss fight. Mix and rainbow damage is paint damage: it is not halved by a shield, and it breaks the shield. Enemies the damage kills get no slow or burn.

**Weapons** (Developer-approved 2026-11-16; effects are starting values)
- **Paintball gun:** grey matches deal +1 damage (so 3 greys = 2, 4 = 3). The Developer chose the effect on 2026-11-16 but not the amount; +1 per match is a provisional starting value. The first character starts with it.
- **Brush:** strengthens direct spends: red burn lasts 5 turns instead of 3, and yellow deals 1 extra damage (4 instead of 3). Mixes are unaffected. Exact scope is provisional (the yellow bonus was added by the Developer on 2026-11-16).
- **Roller:** grey matches hit every living enemy instead of one random enemy, for the base grey damage with no bonus (a 4-match deals 2 to each enemy). The Developer lowered it from per-bottle damage on 2026-11-16 because it felt too strong.
- The other two characters start with the brush and the roller. Which weapon goes with which character is deferred to Phase 4.
- A run has three boss fights; beating the final one wins the run. After beating a boss fight, the player chooses a new weapon, which replaces the current one (one weapon at a time). Weapons reset between runs.

**Battle**
- First battle: the player has 20 HP and faces 3 enemies with 8 HP each (before their types, below) and countdowns of 4, 5, and 6 turns.
- When an enemy's countdown reaches 0, it deals 3 damage to the player, and its countdown resets.
- The player wins when all enemies are dead and loses when HP reaches 0. Either result offers a restart.

**Supported platforms** (Developer-approved 2026-11-16)
- Desktop: the latest two versions of Chrome, Firefox, Safari, and Edge. Mobile: Safari on iOS and Chrome on Android.
- Layout works from a portrait phone width of about 360px up to a desktop window; the board scales to fit. Mouse and touch both work through Pointer Events.
- The Developer tests on their own desktop browser and phone. Other combinations are untested.

**Accessibility** (Developer accepted the Agent's proposal on 2026-11-16, with item 6 deferred)
- Color is never the only signal: each paint has a distinct shape, and storage bottles and held mixes also show a text label or icon, such as "R 6/9".
- Enemy countdowns, burn and slow status, player HP, and paint counts appear as numbers or icons, not only color or bars.
- Text and key UI meet WCAG AA contrast (4.5:1 for normal text).
- Draggable bottles and enemies are at least 44×44 CSS px.
- With the browser's reduced-motion setting on, animations are shortened or removed, and nothing flashes.
- Deferred to Phase 5: keyboard operation (arrow-key selection, Enter to swap, spend, and mix). Input handling stays separate from game logic so this can be added later.

**Runs and bosses** (Phase 3; decisions are the Developer's from 2026-11-16 unless marked as proposed or dated otherwise; implemented in checkpoints 6 to 10)
- A run has three stages. Each stage is two regular battles followed by a boss, nine encounters in all (Developer decision, 2026-11-17, to see whether the longer stretch between bosses improves the difficulty; a stage used to be one battle and a boss). There is no healing between the two battles; the +10 heal comes only after a boss. Beating the final boss wins the run. Player HP reaching 0 loses it, and the player can start a new run.
- HP and stored paint carry over between battles within a run (Developer decision, 2026-11-16; stored paint carrying over may change after balancing). A mix still held when a battle ends does not carry over; it is discarded (Developer decision, 2026-11-16). The player heals +15 HP after each boss (it was 10 until the Developer raised it on 2026-11-17 because two battles per stage wore HP down), capped at max HP (20), and does not heal after regular battles.
- After beating a boss (the first two; the third ends the run), the player chooses between two random weapons, drawn from all weapons, so one may be the weapon already held. The offer that matches the held weapon is labeled "Keep" (for example "Keep: Brush"). Choosing a different weapon replaces the current one. The choice cannot be skipped, and it appears on the "Boss defeated!" screen with each weapon's one-line effect; choosing moves straight on to the next battle (with the +15 heal). The player panel shows the equipped weapon. Developer decision, 2026-11-16.
- Each boss is one enemy with a special ability. The four abilities are paint thief, ink blot, shield, and heal. Each run gives the three bosses three different abilities, chosen at random (one of the four is left out). Each boss has its own art, tied to its ability. The ability and its countdown are shown on the boss card from the start of the fight, and the card pulses when the ability is one turn away (Developer decision, 2026-11-16).
- Ability details (proposed starting values, to tune by playtesting; each runs on its own countdown, which starts at its full value when the boss fight starts (Developer decision), and acts after enemy attacks in the turn order):
  - Paint thief: every 3 turns, removes 3 paint from the player's fullest bottle (or whatever is left if it holds less). A tie for fullest is broken at random (Developer decision, 2026-11-16). With no paint stored, nothing happens. The theft shows as a red number over the player panel. Built in checkpoint 9.
  - Ink blot: every 3 turns, turns 4 random non-empty board bottles into empties (empties give no paint and no damage). The pick is retried so the board is left with no match and a valid move; if no pick works the board shuffles for free (Agent's rule, not yet reviewed). The blotted cells flash dark and the message says "Boss blotted 4 bottles". Built in checkpoint 9.
  - Shield: the boss starts shielded, and while shielded grey damage to it is halved (rounded down, at least 1). Any paint spend, used mix, or rainbow that hits the boss breaks the shield for 3 of the player's turns (moves), then it returns; the paint's own damage is not halved. Burn and grey matches do not break it. Paint that hits a shield already down does not extend it (Agent's choice, not yet reviewed). It has no separate ability timer (Developer decision, 2026-11-16). The card shows "Shield: up" with a blue outline, or "Shield broken: back in N" (pulsing at 1). Built in checkpoint 9.
  - Heal: every 3 turns, the boss heals 4 HP, up to its max HP. Built in checkpoint 9; the heal appears as a green number on the boss card.
- Starting encounters (Developer accepted the Agent's numbers on 2026-11-16, to be tuned by playtesting; enemy countdowns shorten in later stages by the Developer's request, and the specific later-stage countdowns are the Agent's proposal):
  - Stage 1: a first battle of 3 enemies with 8 HP and countdowns 4, 5, 6; a second battle of the same enemies with 10 HP; then a boss with 30 HP that hits for 4.
  - Stage 2: 3 enemies with 10 HP and countdowns 4, 4, 5, then the same with 12 HP; then a boss with 40 HP that hits for 5.
  - Stage 3: 3 enemies with 12 HP and countdowns 3, 4, 5, then the same with 14 HP; then a boss with 50 HP that hits for 6.
  - The second battle of a stage is a bit tougher than the first (+2 HP each; Developer's choice, 2026-11-17).
  - The regular enemies' HP above is 2 lower than it was before 2026-12-07, to make up for the enemy types below, which made fights harder (the Developer chose to keep overall difficulty about where it was; see `plan.md` for the simulator results).
  - Every boss has a countdown of 5 turns and attacks when it reaches 0, like other enemies, using its own damage.
- Run screens (checkpoint 7, Agent proposal that the Developer did not object to): a progress strip shows the stage and whether it is a battle or a boss (one marker per encounter, so nine; the label reads "Stage 1/3: Battle 2/2"; done steps filled, the current step bold and underlined, bosses marked with a star). A boss fight shows one large card labeled Boss. After a won battle, a "Battle cleared!" or "Boss defeated!" screen shows HP, the paint kept, whether the player heals, and what comes next, with a Continue button; if a mix was still held it says the mix will be lost. Winning the final boss shows "Run won!" and losing shows "Run lost", each with a New run button.
- Out of scope for Phase 3: character unlocks, saving, and extra encounter variety (Phase 4).
- Open: how boss art is made (placeholder CSS shapes for now), the exact ability numbers, and whether any ability needs an on-screen warning before it triggers.

**Characters and saving** (Phase 4; Developer decisions of 2026-11-17 unless marked as proposed)
- Three characters, each starting every run with its own weapon and a small edge in starting paint (the weapon-choice screens after bosses work as before): Splat (paintball gun, no starting paint, available from the start), Stroke (brush, 3 red paint, unlocked by defeating any boss in a run), and Roll (roller, 3 yellow paint, unlocked by winning a full run). The names are working names; the Developer will choose real ones. The paint edges are the Agent's proposal, which the Developer kept for now. A boss in the single-boss test mode does not count toward an unlock.
- Saved, in `localStorage` under a versioned key: the list of unlocked characters, and the list of unlocked characters not yet announced with a popup. A save from before the second list existed counts as having nothing waiting. Weapon, paint, and HP are never saved. If storage is missing or blocked, the game starts with only Splat unlocked and says that progress cannot be saved. If the saved data is corrupt or from another version, it starts fresh and the next save replaces it (saving still works). It never crashes; unknown character names in a saved file are ignored, duplicates are removed, and Splat is always included. (Agent's proposal, refined while building; not yet reviewed.) The unlock rules: defeating any boss in a run (including the final one) unlocks Stroke, winning the run unlocks Roll, a run that is lost reaches no goal, and a goal already met announces nothing.
- Flow: the page opens on a character select screen; locked characters show how to unlock them. The end-of-run screens (won and lost) have two buttons, "Rerun" (a new run with the same character) and "Menu" (back to the select screen), replacing "New run" (Developer decision). The unlock is announced on the "Boss defeated!" and "Run won!" screens.
- Test settings: `?unlockAll` shows every character as unlocked and saves nothing, and `?character=stroke` (or `splat`, `roll`) starts a run with that character without the select screen, even if it is locked (Agent's proposal). The single-battle and single-boss test modes skip the select screen.
- Screens (built in step 3): the select screen lists the three characters with weapon, starting paint, and, when locked, how to unlock them (a dashed, dimmed card marked "(locked)" that cannot be chosen). A run has "Rerun" and "Menu" in the top bar, and the won and lost screens have the same two buttons. Unlocks are announced with a popup, one for each character unlocked, never mid-run (Developer's change, 2026-11-17, replacing a line of text on the end screens). The popup says "Character unlocked!", then the character's name, then the character's picture below it (a placeholder, a dashed square with the character's initial, until the Developer supplies the sprites). A "Continue" button closes it. Popups appear over the "Run won!" or "Run lost" screen when a run ends, and when the player leaves a run early with Rerun or Menu (they come first, and the Rerun or Menu happens after the last one is closed). Two characters unlocked in one run give two popups in the order they were unlocked, and each is shown once. While a popup is showing, Rerun and Menu are ignored. An unlock is saved as soon as it is earned, together with a list of characters not yet announced. A player who closes the page mid-run (without finishing, Rerunning, or going to Menu) gets the popup for each such character when they next open the game, on top of the select screen, before anything else (Developer's change, 2026-11-17). A character stops being waiting once its popup has been seen (when the player presses Continue), so closing the page while a popup is showing shows it again next time. The popups at opening happen only for a run, not in the single-battle test modes. The popup adds a warning if the browser cannot save; when storage is blocked nothing can be waiting, so no popup appears at opening. A notice on the select screen says when progress cannot be saved. Rerun, Menu, and character choice are ignored while a move is still animating, so the old battle cannot be drawn over the new screen.
- Build status: steps 1 to 3 are done. Verification across a reload and with blocked storage was run in Chrome (step 3); a real phone is still untested.

**Pictures** (Developer's sprite sheet `art/Paint bottle.png`, added 2026-11-17; the mapping below is the Agent's reading of the sheet, to be confirmed by the Developer)
- The sheet is 128 by 128 pixels: a 4 by 4 grid of 32-pixel tiles, with 15 pictures drawn as potion bottles. It is used for the bottles on the board, the paint storage, the held mix, and the dragged ghost. **Scale (Developer's request, 2026-11-17): one rate for all pixel art.** Every picture is drawn at screen pixels per art pixel = tile size / 32, where the tile is the size of one board cell, so the bottles on the board, the paint storage, the held mix, and the dragged picture are all the same size. Because the board fills the screen width, the rate depends on the device: about 1.4 on a 390-pixel phone, 1.25 at 360, 1.1 at 320, 1.6 at 430, and at most 1.8 (a tile of 57 pixels) on tablets and wide windows, and about 1.4 in a 1280 by 800 desktop window. It is not a whole number, so art pixels show as uneven 1 and 2 pixel blocks, drawn with hard edges. Art for other places (characters, bosses) should be sized as its width in art pixels times the same scale. If a picture looks small, the Developer changes the art, not the scale. The scale lives in `--tile` and `--pixel` in `src/ui/styles.css`, and is explained for the artist in `art/README.md`. (An earlier version drew board pictures at 118% of a cell and storage pictures at 46 pixels, which was three different rates; it was replaced by this.)
- Row 1: yellow (square flask), red (round flask), blue (triangle flask), grey (diamond flask). Row 2: empty (an empty square flask with a jagged top), orange mix (star flask), green mix (heart or shield flask), purple mix (ring flask). Row 3: column line (black vertical arrow), row line (black horizontal arrow), bomb (black cross), yellow clear (yellow cross). Row 4: red clear, blue clear, grey clear (crosses in red, blue, and grey).
- The earlier shapes (circle, square, triangle, diamond, dashed circle, and the text marks on items) were removed. Items and paint are now told apart by their pictures and by the screen reader labels, with no text on the board. Rainbow has no picture, since it is an effect and not a bottle.

**Board background** (Developer's art, 2026-11-30: `art/paint tile bg.png`, a 32 by 32 art pixel wooden tile with a darker edge, four notched corners, and a small dot in its lower left, behind the game board's bottles)
- The board is a 7 by 7 grid of these tiles, one under each bottle, drawn at the same scale as every other picture (a tile is one board cell). The tiles touch each other (the Developer chose no gap), so their darker edges draw the grid, and the board has no padding or border of its own: it is just the grid with square corners (the black border, and then the rounded corners, were removed at the Developer's request, 2026-11-30). The tiles are one background that stays still while the bottles fall, pop, and appear over it. The brown color behind it (`#81643c`, the tile's darkest edge color) shows through the tile's notched corners.
- The paint storage bottles (red, yellow, and blue) and the held mix (green, purple, or orange) have no wooden tile: they sit on their plain light cards (Developer's request, 2026-11-30, after first putting the tile behind the storage bottles; the tile is only for the board). An empty storage bottle is faded. The held mix's label is GRN, PUR, or ORG in the same pill as the RED, YEL, and BLU labels, on one line (it used to read "Orange mix" on two lines, which made the row taller and the page scroll while a mix was held).
- Removing the gaps and padding makes the tile (and so every picture and all the text) larger for the same width of game, and the game's width is now (visible height - 121) / 2.23 pixels. The title row and the progress strip are sized in art pixels (the title is 109 wide, the progress label 128, the markers 70, the buttons about 100) so each stays on one line. Measured scale of the pictures: 1.07 on an iPhone 16 Pro in an in-app browser (402 by 874 with safe areas 62 and 34 and the allowances), 1.02 on a 390 by 844 phone in that situation, 1.41 on that phone with no floating bars, 1.19 on a 430 by 932 phone in an in-app browser, 1.05 on a 375 by 667 phone, and 1.32 and 1.72 on 1280 by 800 and 1440 by 1000 windows; a 360 by 740 phone with large bars scrolls 17 pixels as a last resort.

**Page background** (Developer's choice, 2026-12-07: a rock texture behind the whole page, `art/Page background.png`; first a brick wall, changed the same day)
- The flat cream page background is replaced by one 32 by 32 art pixel rock tile, repeating at the shared pixel scale (`32 * --pixel`). The tile is "Rock 3" from the CC0 "N64 texture pack B" by n64guy on OpenGameArt (credited in `research.md` and `art/README.md`). The Developer first chose "Bricks 2" for a painter's-studio feel, then switched to Rock 3.
- The title and the "Choose a character" heading sit directly on the rock, with no plate (the Developer removed the plates after switching to the lighter rock; they had been added for the dark brick wall). The dark title is readable; the orange "Color" in it is the weakest text on the rock (not measured). A boss's small test notes still sit on a cream plate.
- Not changed: the board keeps its wood tile, and the panels, popups and overlays keep their cream and white.

**Enemy types** (Developer's choices, 2026-12-07: a small slice of encounter variety that reuses the four canvas faces)
- A regular enemy has one of four types, shown by its face: happy (the baseline: no change), angry (hits the player for 1 more), tongue (its countdown is 1 shorter, never below 2), and neutral (3 more HP). The effect is added to the numbers the stage gives that enemy. The values are one table in `rules.ts` (`ENEMY_TYPE_EFFECTS`). Bosses have no type and show the blank canvas.
- Each regular battle deals three different types out of the four at random from the game's seeded random numbers (so the same seed gives the same battle). The deal happens after the board is made, so a seed keeps its board. In the single-battle test mode (`?battle`) the types are dealt too; `?boss` has none.
- The player sees the type as the face, and screen readers are told it ("Canvas 2 (attacks sooner)"). The stage tables are not changed by this beyond the HP note above.
- Why the HP was lowered: dealing types raised the simulator bot's difficulty (tap bot win rate 3.9% down to 0.8%, build bot 7.0% down to 2.8%, averaged over the three weapons), and lowering every regular enemy's HP by 2 brought it back to 3.9% and 8.9%. The bot is weaker than a person, so these numbers compare changes and do not show how the game feels.

**Enemy pictures** (Developer's art and sketch, 2026-11-18)
- Enemies are drawn from `art/Canvases_Normal.png` (an easel with a canvas, with arms and legs) at the same pixel scale as the bottles. The four canvases with faces are the regular enemies; the blank canvas is the boss for now. A regular enemy shows the face of its type (see "Enemy types"), and the boss uses the blank canvas.
- Following the Developer's sketch (`reference/IMG_0150.HEIC`): the HP bar is under the canvas with the numbers inside it (for example 10/10), and the countdown splats (`art/Countdown Splat.png`) sit on the canvas's upper-right corner with the number on them: a red splat for the attack countdown and, on a boss, a green splat above it for the ability countdown. The splats overlap the corner (the Developer's choice) because at the shared scale each enemy is about as wide as a third of the screen. The splat pulses when a boss ability is one turn away. A shield that is up shows no green splat (it has no countdown while up); it shows the turns until it returns when broken, and a blue glow on the canvas while it is up.
- **Temporary exception to the one-scale rule (2026-12-07):** three canvases at the shared scale are 246 art pixels wide, but the board is 224, so the third enemy hung past the board's right edge. For now, with three enemies, the canvas pictures and splats are drawn at `--enemy-pixel`, which makes the row exactly the board's width (about 0.87 of the shared scale on a phone); a lone boss still uses the shared scale. The Developer will redraw the canvases smaller; then `--enemy-pixel` is to be deleted so everything uses `--pixel` again (see the comment in `src/ui/styles.css`).
- The old card (a name, a bar, and text lines) is gone. A burning enemy shows "burn 2x3" after the numbers in its HP bar, and a boss has a small text note beside it with its ability and shield state ("Heal: acts in 3", "Shield: up (halves grey damage)"). The Developer asked for these text notes to stay only for testing and will replace them with pictures later. Names ("Canvas 1") are no longer drawn, but remain in messages and screen reader labels. An enemy that attacks flashes a red glow and shakes. A defeated enemy leaves an empty dashed slot marked "Defeated".
- Layout: the game's width now follows a measured rule so the whole page fits the screen without scrolling at common sizes (a 390 by 844 phone, a 430 by 932 phone, a 1280 by 900 window, and tall windows); on shorter screens the board is no smaller than 320 pixels wide and the page scrolls a little (about 2 pixels at 1280 by 800, about 40 to 60 pixels on 740 to 760 pixel tall phones). The message line has a fixed height of two lines (it used to grow, which pushed the board down mid-move) and scrolls if a message is longer.

**Phone screens and a page that does not scroll** (Developer's reports, 2026-11-30: on an iPhone in an in-app browser the top of the game sat under the Dynamic Island and the faded top bar and the board's last row under the bottom toolbar; then, having to scroll to see the board's bottom made the enemies' stats scroll out of view, so the Developer asked for a page that cannot scroll, and accepted smaller pictures on the tightest screens to get it)
- The page asks to use the whole screen (`viewport-fit=cover`) and keeps clear of the phone's safe areas (the notch or Dynamic Island, the home bar, and the sides when turned). Browser bars that float over the page (an in-app browser's address bar and toolbar, Safari's toolbar) are not part of the safe area, so on a phone that reports a safe area an extra 50 pixels is kept clear at the top and the bottom. The 50 pixels is an estimate from one screenshot (the top bar covered about 108 points on a phone with a 59 point safe area, and the bottom toolbar about 74 points on a 34 point one), not a measured rule, and is one variable in `styles.css` (`--bar-top`, `--bar-bottom`). On screens with no safe area nothing is added.
- The page never scrolls in normal use. The game is sized to fit the height that is left: the width of the game is (visible height - 121) / 2.23 pixels, capped by the screen's width and by 440 pixels, and never below 200 pixels (the numbers were measured from the layout). Because the pictures scale with the game's width, on the tightest screens they are smaller: a scale of about 1.0 on an iPhone 16 Pro in an in-app browser (402 by 874, safe areas 62 and 34, 50 pixel allowances), about 0.95 on a 390 by 844 phone in that situation, and 1.4 on the same phone with no floating bars. If a screen is too short even for the smallest game (a phone turned sideways, or a small phone with large bars), the page scrolls as a last resort so that nothing is out of reach.
- To make that fit the layout is compact: the HP of the player is one slim bar with the name and numbers inside (like the enemies' bars), the paint storage shows its label inside a small bar under the picture, the progress strip is shorter, and the message line is two lines, cut off with "..." if longer (the screen reader still reads it in full).
- Test settings: `?safeTop=62&safeBottom=34` pretends the phone has those safe areas (so the layout can be checked on a computer), and `?insets` prints what the browser reports (safe areas, window and screen size, visual viewport, page size) on top of the page, so the 50 pixel estimate can be replaced with real numbers.

**Text** (Developer's request, 2026-11-30: a pixel font scaled at the same rate as the other pixels; the Developer chose the Jersey family and native sizes only)
- All text in the game is set in the Jersey pixel font family (SIL Open Font License), bundled with the game as four small web fonts (about 12 to 19 KB each, with the licence in `src/ui/fonts/OFL.txt`). The Jersey fonts are separate designs on different pixel grids: the number in the name is the height of a capital letter in font pixels. Measured from the glyph outlines, one font pixel is 1/18.67 of the font size for Jersey 10, 1/27 for Jersey 15, 1/34 for Jersey 20, and 1/41 for Jersey 25, so each is shown at that many times the pixel scale (`--pixel`), which makes one font pixel the same size on screen as one art pixel.
- Only those four sizes exist. Jersey 10 (capitals 10 art pixels tall) is used for body text: messages, bar numbers, paint labels, descriptions, the progress label, notes, and buttons. Jersey 15 for the title, the splat numbers, floating numbers, and card and choice names. Jersey 20 for headings (the end-of-battle and run screens, the character select heading, the unlock popup title) and combo text. Jersey 25 only for the large letter in the placeholder character picture (three times its native size).
- The font has one weight, so nothing is bold (faked bold is switched off), and emphasis is by size and color. The progress markers (a square for a battle, a star for a boss) are drawn by the page because the font has no such shapes, and the paint labels are RED, YEL, and BLU because a single letter was easy to misread in the pixel font (R looked like B, Y like V). Bars and boxes that hold text are sized in art pixels so they grow with the text.
- Because the text scales with the sprites it makes the whole layout taller, so on the tightest screens it is slightly smaller than before (a scale of about 1.0 on an iPhone 16 Pro in an in-app browser, 1.36 on a 390 by 844 phone with no floating bars). Like the sprites, the scale is not a whole number, so font pixels are slightly uneven; high-resolution screens hide most of that.

**Test settings** (for the Developer's testing, not player features), added to the address: `?seed=N` for a repeatable game; `?fullPaint` to start with full paint bottles so mixing and rainbow can be tried quickly; `?battle` for a single regular battle instead of a run (`?battle=2` for stage 2's first battle, and `?battle=2&round=2` for its second); `?boss` for a single boss battle (`?boss=3` for stage 3's boss); `?ability=heal` (with `?boss`) to give the test boss a chosen ability (`paintThief`, `inkBlot`, `shield`, `heal`; without it one is drawn); `?unlockAll` and `?character=stroke` (see Characters and saving); `?testing` to show the weapon dropdown during a run. The single-battle and single-boss modes show the weapon dropdown and a Restart button; the run shows Rerun and Menu buttons and no dropdown.

**Acceptance checks** (built and tested in checkpoints 3 to 5; `plan.md` maps each to its Vitest tests: all but "a shuffle changes no battle state" are fully covered, and that one is covered only at the board level)
- A swap that creates no match reverts and changes no countdown, burn, or paint.
- A move with a cascade collects the correct paint and grey damage, and advances countdowns and burn exactly once.
- Paint never exceeds 9. Spending requires 3 paint; mixing requires every ingredient bottle full.
- Spending and mixing leave countdowns and burn unchanged.
- Each paint effect and mix matches the rules above, and burn refresh does not stack.
- A shuffle changes no battle state.
- A grey match deals 1 damage plus 1 for each grey beyond the third, plus 1 with the paintball gun; the roller deals it to every living enemy and the other weapons to one random enemy.
- While a mix is held, board swipes are rejected. Using the mix unlocks the board.
- A turn resolves in the order given above. An enemy killed by burn does not attack.
- An enemy attacks at countdown 0, and the player can win, lose, and restart.

**Still open**
- Balance, the main open item. The simulator (see `plan.md`) says the extra regular battle per stage makes runs much harder because HP only recovers after a boss; the Developer raised the boss heal to 15 and is playtesting. Enemy HP, countdowns, the gun's +1 grey bonus, and the new mix and item numbers are all starting values.
- Whether cascade steps should make items (they do now, so one rule covers every step) and how often items appear.
- Boss and item art: placeholder shapes for now; the `art/` folder is ready for the Developer's assets.
- Phase 4 (characters, unlocks, saving) and Phase 5 (keyboard operation) are not started. Studio director approval of the pitch is unconfirmed (`research.md`).

## Architecture

How the system works and the structural decisions that keep it coherent, consistent, and easy to change. Adapt these sections to your project and tech stack.

### Overview

The main parts of the system, what each is responsible for, and how they connect. Include a simple diagram.

Status: Developer approved this structure on 2026-11-16. It is built (checkpoints 2 to 10 and Phase 4); the sections below describe it as built, with later additions noted.

```
 Pointer events ──> ui/ (DOM + CSS) ──commands──> game/ (pure TypeScript)
                      ^                              |
                      └──── state + events ──────────┘
                                                     
 save/ (localStorage) <── unlocks only ── ui/ (outside the battle)
 tests/ (Vitest) ──────── commands ──────> game/ (no DOM needed)
```

- **`game/`:** all rules: board, matching and cascades, paint storage, mixing, effects, enemies, turn resolution, and weapons. It has no DOM access and uses a seedable random number generator so tests can force outcomes.
- **`ui/`:** renders the current state and turns Pointer Events into commands. It decides nothing about the rules.
- **`save/`:** stores character unlocks in `localStorage`. It is not needed for the first battle.
- **`tests/`:** Vitest tests, one per acceptance check, run against `game/` alone.

### Data and state

What information the system keeps, where each piece lives, and how it moves and changes. Name the single source of truth for each important piece of state.

- **Battle state** lives only in `game/`: board grid, paint storage (3 counts, each 0 to 9), the held mix (none or one), player HP, the equipped weapon, and each enemy's HP, countdown, burn, and status. The UI reads it and never changes it.
- **Rule values** (damage, durations, costs, spawn weights, enemy stats) live in one data file in `game/`, so balancing means editing numbers, not logic.
- **Unlocked characters** live only in `save/` (`localStorage`). Equipment and paint are never saved, so they reset between runs.
- **Transient UI state** (drag in progress, animation timing) lives in `ui/` and never reaches the game.

### Interaction loop

How User input or other events lead to changes in state and then to what the User sees, hears, or receives.

1. The player acts: swipes a bottle, or drags a storage bottle or held mix. `ui/` converts this to a command: `swap`, `useItem` (a tap on a board item), `spend`, `mix`, `useMix`, or a run command (`continueRun`, `chooseWeapon`, `chooseCharacter`, `restart`, `menu`).
2. `game/` validates the command against the rules (for example, rejecting swipes while a mix is held, or a mix with a non-full bottle). A rejected command changes nothing.
3. For an accepted command, `game/` returns the new state and an ordered list of events, such as `bottlesCleared`, `paintGained`, `enemyDamaged`, `enemyDied`, `enemyAttacked`, `itemUsed`, `inkBlotted`, and `shuffled`.
4. `ui/` replays the events as animation and then shows the final state. If the two ever disagree, the state wins.
5. Turn commands resolve in the order set out in "Turns".

### Visual and content rules

The shared rules that establish the art style and keep the presentation consistent, such as branding, layout, color, type, motion, sound, and asset conventions.

Direction from the pitch: playful, slightly chaotic, cartoony. Typography is the Jersey pixel font and the pictures are the Developer's sprites (see "Text" and "Pictures"); a logo and sound are not decided.

- Layout is one column, scaled to the viewport: enemies on top, then the storage bottles and held mix, then the board. One CSS layout model (grid or flexbox) is used throughout, with sizes relative to the board cell.
- Colors and sizes are CSS variables defined in one place. Each paint's shape and label are defined with its color.
- Animation is driven by game events and respects the reduced-motion setting.
- Cascades play one step at a time (Developer request, 2026-11-16): matched bottles shrink, the bottles above fall by the number of gaps beneath them, and new bottles fall in from above the board edge, then the next step starts. Longer falls take longer, and landings have a small bounce. The board is not interactive while a move plays. The first three steps play at normal speed and every step after that is faster than the one before (Developer request, 2026-11-16), down to a minimum speed; the three tuning numbers are at the top of `src/ui/pace.ts`.
- Numbers and combo text (Developer request, 2026-11-16): while each cascade step's bottles pop, the UI shows "+N" with the paint's color over the matched bottles of that paint ("Full!" when the bottle is already at 9), "-N" over each grey match, "-N" at the top of the enemy that was hit, and "Combo xN!" from the second step on. Enemy HP bars and paint meters update at the same moment. Burn ticks follow the last step as their own beat, and enemy attacks show with the final state. Floating text is decoration: the message line gives the same information in words. The game reports the board after each step so the UI shows what the rules did rather than computing its own result.
- Accessibility rules above apply to every screen.

### Structure rules

The conventions that keep the system lean: how files and code are organized, where new features belong, and the general rules that handle cases by design instead of one-off fixes.

- A rule goes in `game/`; how something looks or is input goes in `ui/`. If a feature needs both, the rule is written first and tested alone.
- `game/` never imports from `ui/` or touches the DOM.
- Paint effects, mixes, and weapons are defined as data (a table of entries) with one shared way of applying them, so a new effect or weapon is a new entry, not a new special case.
- Every acceptance check has a Vitest test before the feature is called done.
- Keep dependencies to TypeScript, Vite, and Vitest unless the Developer approves another.

### Decisions and changes

Consequential structural decisions, the alternatives considered, and why you chose as you did, including later changes to the structure.

- **2026-11-09:** The Developer approved switching from Godot to a browser-based build while retaining gameplay and scope. See `research.md` for the platform change record.
- **2026-11-16 — Architecture approved:** The `game/` (pure rules), `ui/` (DOM), `save/`, and `tests/` split described above, with commands in and state plus events out. Trade-off accepted: the UI makes no decisions, so desktop and touch behave identically, but animation must be driven from returned events.
- **2026-11-09 — Stack approved:** TypeScript + Vite + Vitest; DOM + CSS rendering; Pointer Events for mouse and touch; `localStorage` for character unlocks; GitHub Pages hosting. Alternatives considered: Canvas (more control over effects, but UI, layout, and accessibility must be hand-built), Phaser, and React/Svelte (extra libraries). Intended structural direction, pending architecture approval: game rules live in a pure TypeScript module with no DOM access, separate from the rendering layer, so acceptance checks run as automated tests. Supported browsers and the detailed architecture sections above remain undefined.
