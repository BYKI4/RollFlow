import { expect, it } from 'vitest';
import { matchSavedRows } from './saved-rows';

it('keeps each surviving row paired with its own saved value after removal or reordering', () => {
  const saved = [{ level: 1, maximum: 4 }, { level: 2, maximum: 2 }, { level: 3, maximum: 1 }];
  const draft = [{ level: 4, maximum: 1 }, { level: 2, maximum: 2 }];

  expect(matchSavedRows(draft, [12, 11], saved, [10, 11, 12])).toEqual([saved[2], saved[1]]);
});

it('distinguishes additions and matches an identical item restored under a fresh key', () => {
  const saved = [{ name: 'Staff' }, { name: 'Staff' }, { name: 'Sword' }];
  const draft = [{ name: 'Staff' }, { name: 'Staff' }, { name: 'Staff' }, { name: 'Sword' }];

  expect(matchSavedRows(draft, [0, 3, 4, 2], saved, [0, 1, 2])).toEqual([
    saved[0], saved[1], undefined, saved[2],
  ]);
});
