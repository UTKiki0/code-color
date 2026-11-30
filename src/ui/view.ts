import type { BattleState, Enemy } from '../game/battle';
import type { Cell } from '../game/board';
import { GAME_TITLE } from '../game/title';
import type { Face } from './enemyart';
import { ITEM_INFO } from './items';
import { WEAPON_INFO, WEAPON_LIST } from './weapons';
import { PAINT_COLORS, PAINT_MAX, PLAYER_START_HP, isItem, type Bottle, type BossAbility, type MixColor, type PaintColor, type Weapon } from '../game/rules';

// Drawing only: this file turns a BattleState into DOM and decides nothing about the rules.

export interface ViewOptions {
  message: string;
  messageIsLock?: boolean;
  popCells?: Cell[]; // bottles to show shrinking away
  falls?: Map<string, number>; // rows each bottle falls, keyed by its new "row,col"
  shake?: Cell[]; // cells to shake (rejected swap)
  blotCells?: Cell[]; // bottles a boss just turned into empties
  madeCells?: Cell[]; // items just made by a match
  speed?: number; // 1 = normal; smaller makes this frame's animations shorter
  attackedEnemies?: number[];
  playerHit?: boolean;
  // Run display. These stay the same for every frame of a battle, so replay frames repeat them.
  progress?: { stage: number; encounter: 'battle' | 'boss'; round: number; stageSizes: number[] }; // stageSizes: encounters in each stage
  bossFight?: boolean; // one boss instead of three enemies
  faces?: Face[]; // each regular enemy's picture, by enemy id (the boss uses the blank canvas)
  testControls?: boolean; // show the weapon dropdown (a test setting)
  restartLabel?: string;
  menuButton?: boolean; // show a Menu button (back to the character select screen) in the top bar
  // A popup for a newly unlocked character, shown over everything else. The picture is a placeholder.
  popup?: { name: string; note?: string };
  // A screen over the game: between battles, run won or lost, or battle won or lost.
  overlay?: {
    title: string;
    lines: string[];
    buttons?: { label: string; action: 'continue' | 'restart' | 'menu' }[];
    choices?: { weapon: Weapon; label: string; description: string }[]; // weapon buttons after a boss
  };
}

const cap = (word: string) => word[0]!.toUpperCase() + word.slice(1);

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, className = '', attrs: Record<string, string> = {}, text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text !== undefined) node.textContent = text;
  return node;
}

/** A bottle shape. Its type decides both its color and its outline. */
export function shape(type: Bottle | MixColor): HTMLElement {
  const wrap = el('div', `bottle-${type}`);
  wrap.append(el('div', 'shape'));
  return wrap;
}

const ABILITY_LABELS: Record<BossAbility, string> = {
  paintThief: 'Paint thief', inkBlot: 'Ink blot', shield: 'Shield', heal: 'Heal',
};

/** The ability line on a boss card. A shield shows up or down; the others show their countdown. */
function abilityText(ability: NonNullable<Enemy['ability']>): string {
  const label = ABILITY_LABELS[ability.kind];
  if (ability.kind !== 'shield') return `${label}: acts in ${ability.countdown}`;
  return ability.countdown === 0 ? `${label}: up (halves grey damage)` : `${label} broken: back in ${ability.countdown}`;
}

function enemyCard(enemy: Enemy, view: ViewOptions): HTMLElement {
  const name = view.bossFight ? 'Boss' : `Canvas ${enemy.id + 1}`;
  const shielded = enemy.ability?.kind === 'shield' && enemy.ability.countdown === 0;
  const card = el('div', `enemy${view.bossFight ? ' boss' : ''}${shielded ? ' shielded' : ''}${view.attackedEnemies?.includes(enemy.id) ? ' attack' : ''}`, {
    'data-enemy-id': String(enemy.id),
    role: 'group',
    'aria-label': `${name}: ${Math.max(0, enemy.hp)} of ${enemy.maxHp} HP, attacks in ${enemy.countdown} turns${enemy.ability ? `, ${abilityText(enemy.ability)}` : ''}`,
  });

  // The picture, with the countdown splats on its upper-right corner: red for the attack
  // countdown, and for a boss a green one above it for the ability countdown (Developer's sketch).
  const face: Face = view.bossFight ? 'blank' : view.faces?.[enemy.id] ?? 'blank';
  const stage = el('div', 'enemy-stage');
  stage.append(el('div', `canvas canvas-${face}`));
  const splats = el('div', 'splats');
  if (enemy.ability) {
    // A shield has no countdown while it is up, so its splat shows only the turns until it returns.
    const n = enemy.ability.countdown;
    const hidden = enemy.ability.kind === 'shield' && n === 0;
    if (!hidden) splats.append(el('div', `splat splat-ability${n === 1 ? ' soon' : ''}`, { 'aria-hidden': 'true' }, String(n)));
  }
  splats.append(el('div', 'splat splat-attack', { 'aria-hidden': 'true' }, String(enemy.countdown)));
  stage.append(splats);
  card.append(stage);

  const hp = Math.max(0, enemy.hp); // enemies can be shown below zero HP while a move is replayed
  const bar = el('div', 'hp-bar');
  // The numbers sit inside the bar (Developer's sketch); a burn is added to them for now, in text
  // that the Developer will replace with a picture later.
  const burn = enemy.burn ? ` burn ${enemy.burn.damage}x${enemy.burn.turnsLeft}` : '';
  bar.append(el('div', 'fill', { style: `width:${(hp / enemy.maxHp) * 100}%` }), el('span', '', {}, `${hp}/${enemy.maxHp}${burn}`));
  card.append(bar);

  // A boss also gets a small text note about its ability and shield, for testing only: it sits
  // beside the boss, and the Developer will replace it with pictures later.
  if (enemy.ability) {
    const notes = el('div', 'enemy-notes');
    notes.append(el('div', `ability${enemy.ability.countdown === 1 ? ' soon' : ''}`, {}, abilityText(enemy.ability)));
    card.append(notes);
  }
  return card;
}

function board(state: BattleState, view: ViewOptions): HTMLElement {
  const root = el('div', `board${state.heldMix ? ' locked' : ''}`, {
    role: 'grid', 'aria-label': 'Bottle board',
  });
  const has = (cells: Cell[] | undefined, row: number, col: number) =>
    cells?.some((c) => c.row === row && c.col === col) ?? false;
  state.board.forEach((rowBottles, row) =>
    rowBottles.forEach((bottle, col) => {
      const fall = view.falls?.get(`${row},${col}`);
      const item = isItem(bottle) ? ITEM_INFO[bottle] : null;
      const cell = el(
        'div',
        `cell bottle-${bottle}${has(view.madeCells, row, col) ? ' made' : ''}${has(view.popCells, row, col) ? ' pop' : ''}${has(view.shake, row, col) ? ' shake' : ''}${has(view.blotCells, row, col) ? ' blot' : ''}${fall ? ' fall' : ''}`,
        { 'data-row': String(row), 'data-col': String(col), role: 'gridcell', 'aria-label': item ? `${item.label} item, ${item.description}. Tap to use. Row ${row + 1}, column ${col + 1}` : `${bottle} bottle, row ${row + 1}, column ${col + 1}` },
      );
      if (item) cell.dataset.item = bottle;
      if (fall) cell.style.setProperty('--fall', String(fall));
      cell.append(el('div', 'shape'));
      root.append(cell);
    }),
  );
  return root;
}

// Three letters, because a single letter is easy to misread in the pixel font (R looks like B, Y like V).
const PAINT_LABELS: Record<PaintColor, string> = { red: 'RED', yellow: 'YEL', blue: 'BLU' };

// The held mix's label, three letters like the paint labels, so it fits on one line (the card says "Held <name> mix" to screen readers).
const MIX_LABELS: Record<MixColor, string> = { green: 'GRN', purple: 'PUR', orange: 'ORG' };

function palette(state: BattleState): HTMLElement {
  const root = el('div', 'palette', { 'aria-label': 'Paint' });
  for (const color of PAINT_COLORS) {
    const count = state.paint[color];
    const store = el('div', `store bottle-${color}${count === PAINT_MAX ? ' full' : ''}`, {
      'data-paint': color, 'data-count': String(count),
      'aria-label': `${cap(color)} paint, ${count} of ${PAINT_MAX}`,
    });
    // The label sits inside the meter (a text label as well as the picture and color).
    const meter = el('div', 'meter');
    meter.append(el('i', '', { style: `width:${(count / PAINT_MAX) * 100}%` }), el('span', '', {}, `${PAINT_LABELS[color]} ${count}/${PAINT_MAX}`));
    store.append(el('div', 'shape'), meter);
    root.append(store);
  }
  if (state.heldMix) {
    const held = el('div', 'held', { 'data-held': state.heldMix, 'aria-label': `Held ${state.heldMix} mix. ${state.heldMix === 'green' ? 'Drag onto your panel to heal, or' : 'Drag onto an enemy, or'} onto the full paint bottle that is not in it to make rainbow.` });
    held.append(shape(state.heldMix), el('span', 'held-label', {}, MIX_LABELS[state.heldMix]));
    root.append(held);
  } else {
    root.append(el('div', 'held-empty', {}, 'No mix held'));
  }
  return root;
}

/** The run's position: one step per encounter (each stage's battles, then its boss). */
function progressStrip(p: NonNullable<ViewOptions['progress']>): HTMLElement {
  const battles = p.stageSizes[p.stage]! - 1; // regular battles in this stage
  const before = p.stageSizes.slice(0, p.stage).reduce((sum, n) => sum + n, 0);
  const current = before + (p.encounter === 'boss' ? battles : p.round);
  const kind = p.encounter === 'boss' ? 'Boss' : battles > 1 ? `Battle ${p.round + 1}/${battles}` : 'Battle';
  const strip = el('div', 'progress', { role: 'img', 'aria-label': `Stage ${p.stage + 1} of ${p.stageSizes.length}: ${kind}` });
  strip.append(el('span', 'progress-label', {}, `Stage ${p.stage + 1}/${p.stageSizes.length}: ${kind}`));
  const steps = el('div', 'steps', { 'aria-hidden': 'true' });
  let i = 0;
  for (const size of p.stageSizes) {
    for (let k = 0; k < size; k++, i++) {
      const boss = k === size - 1; // each stage ends with its boss
      // Done steps are filled, the current step is outlined and bold, and bosses use a star:
      // position is not shown by color alone.
      steps.append(el('span', `step${boss ? ' boss' : ''}${i < current ? ' done' : ''}${i === current ? ' current' : ''}`));
    }
  }
  strip.append(steps);
  return strip;
}

/** The game title shown at the top of every screen. */
export function titleHeading(): HTMLElement {
  const title = el('h1');
  title.innerHTML = `<span class="code">Code:</span> <span class="color">${GAME_TITLE.split(': ')[1] ?? GAME_TITLE}</span>`;
  return title;
}

/** "Character unlocked!" with the character's name and, until real art exists, a placeholder picture. */
export function unlockPopup(popup: NonNullable<ViewOptions['popup']>): HTMLElement {
  const box = el('div', 'popup', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Character unlocked' });
  box.append(el('h2', '', {}, 'Character unlocked!'), el('h3', 'popup-name', {}, popup.name));
  // Placeholder: a dashed square with the character's initial, to be replaced by the real sprite.
  box.append(el('div', 'sprite placeholder', { role: 'img', 'aria-label': `Placeholder picture of ${popup.name}` }, popup.name[0]));
  if (popup.note) box.append(el('p', '', {}, popup.note));
  box.append(el('button', '', { 'data-popup-continue': '' }, 'Continue'));
  return box;
}

/** Draws the whole battle into `root`, replacing what was there. */
export function renderBattle(root: HTMLElement, state: BattleState, view: ViewOptions): void {
  const game = el('main', 'game');
  if (view.speed !== undefined) game.style.setProperty('--speed', String(view.speed));

  const top = el('header', 'topbar');
  const title = titleHeading();
  const controls = el('div', 'controls');
  const select = el('select', '', { 'data-weapon': '', 'aria-label': 'Weapon (test setting)' });
  for (const w of WEAPON_LIST) {
    const option = el('option', '', { value: w.id }, w.label);
    if (w.id === state.weapon) option.selected = true;
    select.append(option);
  }
  if (view.testControls) controls.append(select);
  controls.append(el('button', '', { 'data-restart': '' }, view.restartLabel ?? 'Restart'));
  if (view.menuButton) controls.append(el('button', '', { 'data-menu': '' }, 'Menu'));
  top.append(title, controls);

  const enemies = el('section', `enemies${view.bossFight ? ' boss-fight' : ''}`, { 'aria-label': 'Enemies' });
  for (let id = 0; id < (view.bossFight ? 1 : 3); id++) {
    const enemy = state.enemies.find((e) => e.id === id);
    enemies.append(enemy ? enemyCard(enemy, view) : el('div', 'enemy empty', {}, 'Defeated'));
  }

  // Your HP is one slim bar with the name and the numbers inside it, like the enemies' bars.
  const player = el('section', `player${view.playerHit ? ' hit' : ''}${state.heldMix === 'green' ? ' droppable' : ''}`, { 'aria-label': `Player: ${state.playerHp} of ${PLAYER_START_HP} HP` });
  player.append(
    el('div', 'fill', { style: `width:${(state.playerHp / PLAYER_START_HP) * 100}%` }),
    el('span', '', {}, `You (${WEAPON_INFO[state.weapon].label})`),
    el('span', '', {}, `HP ${state.playerHp}/${PLAYER_START_HP}`),
  );

  const message = el('div', `message${view.messageIsLock ? ' lock' : ''}`, { role: 'status', 'aria-live': 'polite' }, view.message);

  game.append(top);
  if (view.progress) game.append(progressStrip(view.progress));
  game.append(enemies, player, palette(state), message, board(state, view));

  if (view.overlay) {
    const overlay = el('div', 'overlay', { role: 'dialog', 'aria-label': view.overlay.title });
    overlay.append(el('h2', '', {}, view.overlay.title));
    for (const line of view.overlay.lines) overlay.append(el('p', '', {}, line));
    if (view.overlay.choices) {
      const choices = el('div', 'choices');
      for (const c of view.overlay.choices) {
        const button = el('button', 'choice', { 'data-choose': c.weapon });
        button.append(el('strong', '', {}, c.label), el('span', '', {}, c.description));
        choices.append(button);
      }
      overlay.append(choices);
    }
    const actions = el('div', 'overlay-buttons');
    for (const b of view.overlay.buttons ?? []) {
      const attr = b.action === 'continue' ? 'data-continue' : b.action === 'menu' ? 'data-menu' : 'data-restart';
      actions.append(el('button', '', { [attr]: '' }, b.label));
    }
    if (actions.childElementCount > 0) overlay.append(actions);
    game.append(overlay);
  }
  if (view.popup) game.append(unlockPopup(view.popup));
  root.replaceChildren(game);
}
