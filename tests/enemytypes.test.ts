import { describe, expect, it } from 'vitest';
import { createBattle, takeTurn } from '../src/game/battle';
import { applyEnemyType, dealEnemyTypes } from '../src/game/enemytypes';
import { createRng } from '../src/game/rng';
import { chooseWeapon, continueRun, createRun, updateBattle, type RunState } from '../src/game/run';
import { ENEMY_ATTACK_DAMAGE, ENEMY_TYPES, ENEMY_TYPE_EFFECTS, MIN_ENEMY_COUNTDOWN, STAGES, type EnemyDef } from '../src/game/rules';
import { battleOn, cycleRng, enemy, withEdits } from './helpers';

const plain: EnemyDef = { hp: 10, countdown: 4 };

describe('what each type does to an enemy', () => {
  it('happy is the baseline: the same numbers, with the default attack made explicit', () => {
    const d = applyEnemyType(plain, 'happy');
    expect(d).toMatchObject({ type: 'happy', hp: 10, countdown: 4, attack: ENEMY_ATTACK_DAMAGE });
  });

  it('angry hits harder', () => {
    expect(applyEnemyType(plain, 'angry')).toMatchObject({ hp: 10, countdown: 4, attack: ENEMY_ATTACK_DAMAGE + 1 });
    expect(applyEnemyType({ ...plain, attack: 6 }, 'angry').attack).toBe(7);
  });

  it('tongue attacks sooner, but never faster than the floor', () => {
    expect(applyEnemyType(plain, 'tongue')).toMatchObject({ countdown: 3, attack: ENEMY_ATTACK_DAMAGE });
    expect(applyEnemyType({ ...plain, countdown: MIN_ENEMY_COUNTDOWN }, 'tongue').countdown).toBe(MIN_ENEMY_COUNTDOWN);
    expect(applyEnemyType({ ...plain, countdown: 3 }, 'tongue').countdown).toBe(MIN_ENEMY_COUNTDOWN);
  });

  it('neutral is tougher', () => {
    expect(applyEnemyType(plain, 'neutral')).toMatchObject({ hp: 10 + ENEMY_TYPE_EFFECTS.neutral.hpBonus!, countdown: 4 });
  });

  it('does not change the original enemy', () => {
    const original = { ...plain };
    applyEnemyType(original, 'angry');
    expect(original).toEqual(plain);
  });
});

describe('dealing types', () => {
  const three: EnemyDef[] = [plain, plain, plain];

  it('gives three regular enemies three different, real types', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const types = dealEnemyTypes(three, createRng(seed)).map((d) => d.type);
      expect(new Set(types).size).toBe(3);
      for (const t of types) expect(ENEMY_TYPES).toContain(t);
    }
  });

  it('is repeatable for the same seed, varies across seeds, and can leave out any type', () => {
    expect(dealEnemyTypes(three, createRng(7))).toEqual(dealEnemyTypes(three, createRng(7)));
    const left = new Set<string>();
    const deals = new Set<string>();
    for (let seed = 1; seed <= 100; seed++) {
      const types = dealEnemyTypes(three, createRng(seed)).map((d) => d.type!);
      deals.add(types.join());
      left.add(ENEMY_TYPES.find((t) => !types.includes(t))!);
    }
    expect(left.size).toBe(4);
    expect(deals.size).toBeGreaterThan(8); // 24 ordered deals are possible
  });

  it('starts over when there are more enemies than types, and leaves bosses untyped and unchanged', () => {
    const six = dealEnemyTypes([plain, plain, plain, plain, plain, plain], createRng(5));
    expect(new Set(six.slice(0, 4).map((d) => d.type)).size).toBe(4);
    const boss: EnemyDef = { hp: 30, countdown: 5, attack: 4, boss: true };
    const withBoss = dealEnemyTypes([plain, boss], createRng(5));
    expect(withBoss[1]).toEqual(boss);
    expect(withBoss[0]!.type).toBeDefined();
  });

  it('does not change the input list', () => {
    const input = [plain, plain, plain];
    dealEnemyTypes(input, createRng(3));
    expect(input).toEqual([plain, plain, plain]);
  });
});

describe('typed enemies in a battle', () => {
  it('createBattle records the type and the changed numbers, and keeps the same board for a seed', () => {
    const typed = createBattle(createRng(11), { enemies: [plain, plain, plain], dealTypes: true });
    const untyped = createBattle(createRng(11), { enemies: [plain, plain, plain] });
    expect(typed.board).toEqual(untyped.board); // the board is made before the types are dealt
    expect(untyped.enemies.every((e) => e.type === null)).toBe(true);
    expect(typed.enemies.every((e) => e.type !== null)).toBe(true);
    for (const e of typed.enemies) expect(e.maxHp).toBe(e.hp);
    const neutral = typed.enemies.find((e) => e.type === 'neutral');
    if (neutral) expect(neutral.hp).toBe(10 + 3);
  });

  it('an angry enemy really hits the player for one more', () => {
    const angry = applyEnemyType({ hp: 10, countdown: 1 }, 'angry');
    const state = createBattle(createRng(1), { enemies: [angry] });
    const board = withEdits({ '3,0': 'r', '3,1': 'r', '2,2': 'r' });
    const result = takeTurn({ ...state, board }, { row: 2, col: 2 }, { row: 3, col: 2 }, cycleRng([0.4, 0.7, 0.9]));
    expect(result.events).toContainEqual({ type: 'enemyAttacked', enemyId: 0, damage: ENEMY_ATTACK_DAMAGE + 1 });
  });

  it('a tough enemy needs more damage to die', () => {
    const tough = applyEnemyType({ hp: 3, countdown: 9 }, 'neutral');
    const state = battleOn(withEdits({}), [enemy(0, { hp: tough.hp, maxHp: tough.hp, type: 'neutral' })]);
    expect(state.enemies[0]!.hp).toBe(6);
  });
});

describe('typed enemies in a run', () => {
  const moveOn = (run: RunState, rng = createRng(1)): RunState => {
    const won = updateBattle(run, { ...run.battle, enemies: [], status: 'won' }, rng);
    return won.phase === 'choosingWeapon' ? chooseWeapon(won, won.weaponOffer![0]!, rng) : continueRun(won, rng);
  };

  it('every regular battle deals three different types, and bosses have none', () => {
    let run = createRun(createRng(4));
    let regular = 0;
    for (let i = 0; i < STAGES.reduce((n, s) => n + s.battles.length + 1, 0); i++) {
      if (run.encounter === 'boss') {
        expect(run.battle.enemies.every((e) => e.type === null && e.boss)).toBe(true);
      } else {
        regular++;
        const types = run.battle.enemies.map((e) => e.type);
        expect(types.every((t) => t !== null)).toBe(true);
        expect(new Set(types).size).toBe(3);
      }
      if (run.phase === 'won' || i === 8) break;
      run = moveOn(run);
    }
    expect(regular).toBe(6);
  });

  it('the same seed gives the same types in the first battle', () => {
    const a = createRun(createRng(9)).battle.enemies.map((e) => e.type);
    const b = createRun(createRng(9)).battle.enemies.map((e) => e.type);
    expect(a).toEqual(b);
  });
});
