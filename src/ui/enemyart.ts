import type { EnemyType } from '../game/rules';

// Which picture each enemy gets from art/Canvases_Normal.png: a regular enemy shows the face of its
// type, and the boss shows the blank canvas (for now).
export type Face = EnemyType | 'blank';

// Plain-language names for the types, for screen readers (the face is the only thing shown).
export const ENEMY_TYPE_LABEL: Record<EnemyType, string> = {
  happy: 'steady', angry: 'hits harder', tongue: 'attacks sooner', neutral: 'tougher',
};
