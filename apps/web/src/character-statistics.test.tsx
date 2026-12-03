import { characterPresets, loadCharacterPreset } from '@rollflow/engine';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { CharacterStatistics } from './character-statistics';

const [fighter, druid] = characterPresets;

function sections(markup: string) {
  const spellcastingStart = markup.indexOf('<section class="panel" aria-labelledby="spellcasting-heading"');
  expect(spellcastingStart).toBeGreaterThan(0);
  return { armor: markup.slice(0, spellcastingStart), spellcasting: markup.slice(spellcastingStart) };
}

it('keeps armor and spellcasting controls and calculated values in separate sections', () => {
  const character = loadCharacterPreset(druid.character);
  const { armor, spellcasting } = sections(renderToStaticMarkup(
    <CharacterStatistics character={character} saved={character} onChange={() => {}} />,
  ));

  expect(armor).toContain('Equip shield');
  expect(armor).toContain('aria-labelledby="armor-class-label">17');
  expect(armor).not.toContain('Spellcasting ability');
  expect(spellcasting).toContain('Spellcasting ability');
  expect(spellcasting).toContain('aria-labelledby="spell-attack-label">+5');
  expect(spellcasting).toContain('aria-labelledby="spell-save-label">14');
  expect(spellcasting).toContain('Add spell slots');
  expect(spellcasting).not.toContain('Equip shield');
});

it('offers optional spellcasting without attack or save values when no ability is selected', () => {
  const character = loadCharacterPreset(fighter.character);
  const { spellcasting } = sections(renderToStaticMarkup(
    <CharacterStatistics character={character} saved={character} onChange={() => {}} />,
  ));

  expect(spellcasting).toContain('None selected');
  expect(spellcasting).toContain('No spell slots configured.');
  expect(spellcasting).not.toContain('spell-attack-label');
  expect(spellcasting).not.toContain('spell-save-label');
});

it('marks spell slot changes in Spellcasting without marking Armor', () => {
  const saved = loadCharacterPreset(druid.character);
  const character = loadCharacterPreset({ ...saved, spellSlots: [{ level: 1, maximum: 2 }] });
  const { armor, spellcasting } = sections(renderToStaticMarkup(
    <CharacterStatistics character={character} saved={saved} onChange={() => {}} />,
  ));

  expect(armor).not.toContain('data-visible="true"');
  expect(spellcasting).toMatch(/<h2 id="spellcasting-heading">.*?data-visible="true"/);
  expect(spellcasting).toContain('data-changed="true"');
});
