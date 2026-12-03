import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { CharacterEditor } from './character-editor';
import { primaryDamage, WeaponEditor } from './weapon-editor';
import { characterPresets } from '@rollflow/engine';

it('opens with a compact Greatsword card and the correct calculated results', () => {
  const markup = renderToStaticMarkup(<CharacterEditor />);

  expect(markup).toContain('Saved character');
  expect(markup).toContain('+ New character');
  expect(markup).toMatch(/Maximum HP[\s\S]*?<input[^>]*type="number"[^>]*value="52"/);
  expect(markup).not.toContain('Load preset');
  expect(markup).toContain('Example Druid');
  expect(markup).toContain('Add spell slots');
  expect(markup).toMatch(/<h2[^>]*><span[^>]*>Artifacts/);
  expect(markup).toContain('Add artifact');
  expect(markup).not.toContain('data-changed=');
  expect(markup).toContain('Greatsword +1');
  expect(markup).toContain('aria-expanded="false"');
  expect(markup).toContain('class="weapon-configuration" hidden=""');
  expect(markup).toContain('<strong>+9</strong>');
  expect(markup).toContain('2d6 + 6 slashing');
});

it('marks a changed weapon setting and the collapsed card while leaving calculated results unmarked', () => {
  const saved = characterPresets[0].character.weapons[0];
  const weapon = { ...structuredClone(saved), proficient: false };
  const markup = renderToStaticMarkup(<WeaponEditor weapon={weapon} saved={saved}
    character={characterPresets[0].character} validStats startExpanded={false}
    onChange={() => {}} onRemove={() => {}} />);

  expect(markup).toMatch(/<h3[^>]*><span[^>]*>Greatsword \+1<span[^>]*data-visible="true"/);
  expect(markup).toMatch(/<label[^>]*data-changed="true"[^>]*>.*?Proficient with this weapon/);
  const results = markup.match(/<div class="result".*?(?=<div[^>]*class="weapon-configuration")/)?.[0];
  expect(results).toContain('<strong>+6</strong>');
  expect(results).not.toContain('data-changed');
  expect(results).not.toContain('change-dot');
});

it('orders the unsaved changes dialog actions as primary, destructive, then cancellation', () => {
  const markup = renderToStaticMarkup(<CharacterEditor />);
  const dialog = markup.match(/<dialog\b[^>]*>([\s\S]*?)<\/dialog>/)?.[1] ?? '';
  const actions = [...dialog.matchAll(/<button\b[^>]*>([^<]+)<\/button>/g)].map((match) => match[1]);

  expect(actions).toEqual(['Save changes', 'Discard changes', 'Continue editing']);
});

it('names the saved character in the deletion dialog and puts cancellation last', () => {
  const markup = renderToStaticMarkup(<CharacterEditor />);
  const confirmation = markup.match(/<dialog\b[^>]*aria-labelledby="character-deletion-title"[^>]*>([\s\S]*?)<\/dialog>/)?.[1] ?? '';
  const actions = [...confirmation.matchAll(/<button\b[^>]*>([^<]+)<\/button>/g)].map((match) => match[1]);

  expect(confirmation).toContain('<strong>Example Fighter</strong>');
  expect(actions).toEqual(['Delete character', 'Cancel deletion']);
});

it('offers standard dice while preserving configured custom dice and ability overrides', () => {
  const markup = renderToStaticMarkup(
    <WeaponEditor
      character={{
        level: 8,
        abilityScores: {
          strength: 20, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10,
        },
      }}
      weapon={{
        name: 'Custom weapon', attackAbility: 'strength', proficient: false, magicBonus: 0,
        equipmentAttackBonus: 0,
        damage: [{ ...primaryDamage, dieSides: 7, addAbilityModifier: false }],
      }}
      startExpanded
      validStats
      onChange={() => {}}
      onRemove={() => {}}
    />,
  );

  expect(markup).toContain('aria-expanded="true"');
  for (const sides of [4, 6, 8, 10, 12, 20, 100]) {
    expect(markup).toContain(`<option value="${sides}">d${sides}</option>`);
  }
  expect(markup).toContain('<option value="custom" selected="">Custom</option>');
  expect(markup).toContain('1d7 slashing');
});
