# Art notes

How the game draws pixel art, so new art can be made to match.

## One scale for everything

Every sprite is drawn at the same size: **screen pixels per art pixel = tile size / 32**. A sprite
tile is 32 x 32 art pixels, and the tile is drawn at the size of one board cell. Because the board
fills the screen width, the scale depends on the device:

| Screen width | Tile on screen | Scale (screen pixels per art pixel) |
|---|---|---|
| 320 px phone | about 35 px | about 1.1 |
| 360 px phone | 40 px | 1.25 |
| 390 px phone | about 45 px | about 1.4 |
| 430 px phone | about 51 px | about 1.6 |
| tablet or wide desktop | 57 px (the most) | about 1.8 |
| 1280 x 800 desktop window | about 44 px | about 1.4 |

The same rate applies to the bottles on the board, the paint storage, the held mix, and the picture
that follows your finger when you drag. It is not a whole number, so art pixels show as slightly
uneven 1 and 2 pixel blocks; the browser uses hard edges (no smoothing) so they stay crisp.

If art for another place (characters, bosses) is added, it should be drawn at its size in art
pixels times the same scale, so it matches. If a picture ends up looking small, the fix is in the
picture (draw it larger inside its tile, or on a larger canvas), not a different scale.

The scale lives in one place, `src/ui/styles.css` (`--tile` and `--pixel`).

## Files

- `Paint bottle.png`: 128 x 128 pixels, a 4 x 4 grid of 32 x 32 tiles. The pictures sit inside their
  tiles with a few pixels of empty margin. Tile order (column, row, counting from 0):
  - Row 0: yellow, red, blue, grey (the four bottles)
  - Row 1: empty bottle, orange mix, green mix, purple mix
  - Row 2: column line (vertical arrow), row line (horizontal arrow), bomb (black cross), yellow clear
  - Row 3: red clear, blue clear, grey clear
- `Canvases_Normal.png`: 256 x 384 pixels, a 2 x 3 grid of 128 x 128 canvas enemies (column, row, counting from 0):
  - (0,0) blank: the boss, for now
  - (1,0) tongue out, (0,1) angry with teeth, (1,1) happy, (0,2) flat mouth: the four regular enemies
  - (1,2) is empty
  Each canvas is drawn inside the same box, 82 x 106 pixels, starting 23 pixels across and 19 down in its square.
  The game shows only that box (so enemies fit three across), at the same scale as the bottles.
- `Countdown Splat.png`: 32 x 64 pixels, two 32 x 32 splats: red on top (the enemy's attack countdown) and green below (a boss's ability countdown). The number is drawn on top of the splat by the game. The splats sit on the canvas's upper-right corner, the green one above the red one, overlapping the corner because there is no room beside the canvas at this scale.
- `paint tile bg.png`: 32 x 32 pixels, the wooden tile. It repeats under the whole board, one tile per bottle, with no gap between tiles (so its dark edge pixels draw the grid), It is used only on the board: the paint storage bottles and the held mix are drawn without it. Its four corner pixel pairs are transparent, and the brown color `#81643c` shows through them. If you redraw it, keep the edge a different shade from the middle so the grid shows, and keep the corners notched or the corners will look square.

## Text

The game's text is the Jersey pixel font, drawn at the same scale as the art. One font pixel equals one art pixel (so a letter drawn 10 font pixels tall is 10 art pixels tall, times the scale above). Jersey 10, 15, 20, and 25 are four separate designs (the number is the capital letter height in pixels), and the game uses only those four sizes. The font files are in `src/ui/fonts/` with their licence.

## Temporary: enemy canvases are shrunk

The canvas art is 82 art pixels wide, so three side by side (246) do not fit the 224 art pixel board. Until the Developer redraws the canvases smaller, a battle with three enemies draws the canvases and countdown splats at about 0.87 of the shared scale (`--enemy-pixel` in `src/ui/styles.css`). A lone boss uses the shared scale. When the new art is in (three canvases plus gaps no wider than 224 art pixels), remove `--enemy-pixel`.

## Page background

`Page background.png`: 32 x 32 pixels, a grey rock texture behind the whole page, repeating at the shared scale. It is "Rock 3" from the "N64 texture pack B" by n64guy on OpenGameArt (https://opengameart.org/content/n64-texture-pack-b), licence CC0 (public domain, confirmed on the page by the Developer). The pack's other textures are not used and are not in the repository. It replaced "Bricks 2" (the first choice, 2026-12-07) on the Developer's request; the file keeps a neutral name so the next swap does not rename it again.
