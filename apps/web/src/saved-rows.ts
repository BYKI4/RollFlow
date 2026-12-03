import { useState } from 'react';
import { hasValueChanged } from './character-session';

export function matchSavedRows<T>(
  rows: readonly T[], keys: readonly number[], saved: readonly T[] | undefined, savedKeys: readonly number[],
): (T | undefined)[] {
  const savedRows = saved ?? [];
  const matched = keys.map((key) => savedKeys.indexOf(key));
  const unused = new Set(savedRows.keys());
  matched.forEach((index) => unused.delete(index));

  // An identical item restored by hand can have a different editor key.
  return rows.map((row, index) => {
    const position = matched[index] ?? -1;
    if (position >= 0) return savedRows[position];

    for (const candidate of unused) {
      if (!hasValueChanged(savedRows[candidate], row)) {
        unused.delete(candidate);
        return savedRows[candidate];
      }
    }
    return undefined;
  });
}

export function useSavedRows<T>(rows: readonly T[], keys: readonly number[], saved: readonly T[] | undefined) {
  const [baseline, setBaseline] = useState(() => ({ saved, keys }));
  if (baseline.saved !== saved) {
    // A successful save establishes a new baseline without remounting open cards.
    setBaseline({ saved, keys });
    return matchSavedRows(rows, keys, saved, keys);
  }
  return matchSavedRows(rows, keys, saved, baseline.keys);
}
