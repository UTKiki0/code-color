import type { Rng } from './rng';
import { ENEMY_ATTACK_DAMAGE, ENEMY_TYPES, ENEMY_TYPE_EFFECTS, MIN_ENEMY_COUNTDOWN, type EnemyDef, type EnemyType } from './rules';

// Gives regular enemies their types. The effects are data in rules.ts; this file only applies them.

/** The enemy with a type's effect added to its numbers (the input is not changed). */
export function applyEnemyType(def: EnemyDef, type: EnemyType): EnemyDef {
  const fx = ENEMY_TYPE_EFFECTS[type];
  const change = fx.countdownChange ?? 0;
  return {
    ...def,
    type,
    hp: def.hp + (fx.hpBonus ?? 0),
    // Only a quicker enemy is held to the floor; a type never lengthens a countdown below its own.
    countdown: change < 0 ? Math.max(MIN_ENEMY_COUNTDOWN, def.countdown + change) : def.countdown + change,
    attack: (def.attack ?? ENEMY_ATTACK_DAMAGE) + (fx.attackBonus ?? 0),
  };
}

/**
 * Deals a type to each regular enemy and leaves bosses alone. Types are not repeated in a battle
 * while there are enough of them (four types, three enemies); with more enemies they start over.
 */
export function dealEnemyTypes(defs: EnemyDef[], rng: Rng): EnemyDef[] {
  let pool: EnemyType[] = [];
  return defs.map((def) => {
    if (def.boss) return def;
    if (pool.length === 0) pool = [...ENEMY_TYPES];
    return applyEnemyType(def, pool.splice(Math.floor(rng() * pool.length), 1)[0]!);
  });
}
