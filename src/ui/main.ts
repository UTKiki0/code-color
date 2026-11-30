import './styles.css';
import { CHARACTERS, type CharacterId } from '../game/characters';
import { BOSS_ABILITIES, type BossAbility } from '../game/rules';
import { startSession, type SessionMode } from './session';

// Options in the address (all are for testing and are not shown to players):
//   ?seed=123   a repeatable game; otherwise each load is random
//   ?fullPaint  start with full paint bottles, so mixing and rainbow can be tried quickly
//   ?battle     a single regular battle instead of a run (?battle=2 for stage 2's battle)
//   ?round=2    with ?battle, play that regular battle of the stage (default 1)
//   ?boss       a single boss battle instead of a run (?boss=3 for stage 3's boss)
//   ?ability=heal  with ?boss, give that boss this ability (paintThief, inkBlot, shield, heal)
//   ?unlockAll  every character is unlocked, and nothing is saved
//   ?character=stroke  start a run with that character (splat, stroke, or roll), skipping the select screen
//   ?safeTop=59&safeBottom=34  pretend the phone's top and bottom safe areas are this many pixels (for testing)
//   ?insets     show what this browser reports about its safe areas and size, to help fit the page to a phone
//   ?testing    show the weapon dropdown during a run
const params = new URLSearchParams(window.location.search);

const seedParam = params.get('seed');
const seed = seedParam !== null && Number.isFinite(Number(seedParam)) ? Number(seedParam) : Date.now();

// A stage number from 1 to 3, defaulting to 1 when the option has no usable value.
const stageParam = (name: string) => Math.min(3, Math.max(1, Math.round(Number(params.get(name))) || 1));
const mode: SessionMode = params.has('boss')
  ? { kind: 'boss', stage: stageParam('boss') }
  : params.has('battle')
    ? { kind: 'battle', stage: stageParam('battle'), round: Math.max(1, Math.round(Number(params.get('round'))) || 1) }
    : { kind: 'run' };

const abilityParam = params.get('ability') as BossAbility | null;
const ability = abilityParam && BOSS_ABILITIES.includes(abilityParam) ? abilityParam : undefined;

const characterParam = params.get('character') as CharacterId | null;
const character = CHARACTERS.some((c) => c.id === characterParam) ? characterParam ?? undefined : undefined;

const app = document.getElementById('app');
if (app) startSession(app, seed, {
  ability, character, unlockAll: params.has('unlockAll'), fullPaint: params.has('fullPaint'), mode, testing: params.has('testing'),
});

// Test settings for phone screens (see "Phone screens" in spec.md).
for (const [name, property] of [['safeTop', '--safe-top'], ['safeBottom', '--safe-bottom']] as const) {
  const value = Number(params.get(name));
  if (params.has(name) && Number.isFinite(value) && value >= 0) document.documentElement.style.setProperty(property, `${value}px`);
}
if (params.has('insets')) showInsets();

/** Prints what the browser reports about the screen on top of the page, so the layout can be tuned. */
function showInsets(): void {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
  document.body.append(probe);
  const padding = getComputedStyle(probe);
  const vv = window.visualViewport;
  const lines = [
    `safe area top/right/bottom/left: ${padding.paddingTop} ${padding.paddingRight} ${padding.paddingBottom} ${padding.paddingLeft}`,
    `window: ${innerWidth} x ${innerHeight}; screen: ${screen.width} x ${screen.height}; pixel ratio ${devicePixelRatio}`,
    `visual viewport: ${vv ? `${Math.round(vv.width)} x ${Math.round(vv.height)}, top ${Math.round(vv.offsetTop)}` : 'none'}`,
    `page: ${document.documentElement.scrollWidth} x ${document.documentElement.scrollHeight}`,
    navigator.userAgent,
  ];
  probe.remove();
  const box = document.createElement('pre');
  box.style.cssText = 'position:fixed;left:8px;right:8px;top:45%;z-index:99;margin:0;padding:8px;background:#fffbeb;border:2px solid #000;font:12px/1.35 ui-monospace,monospace;white-space:pre-wrap;word-break:break-all';
  box.textContent = lines.join('\n');
  document.body.append(box);
}
