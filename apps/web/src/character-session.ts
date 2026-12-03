import { characterPresets, loadCharacterPreset } from '@rollflow/engine';
import { saveableCharacterSchema } from '@rollflow/shared';
import type { CharacterDefinition, CustomEquipment, SpellSlot } from '@rollflow/shared';

interface SavedCharacter {
  id: string;
  character: CharacterDefinition;
}

interface SessionCollection {
  saved: SavedCharacter[];
  revision: number;
  nextCharacterId: number;
}

type SavedSession = SessionCollection & {
  mode: 'saved';
  active: SavedCharacter;
  draft: CharacterDefinition;
};

export type CharacterSession = SavedSession | (SessionCollection & (
  { mode: 'new'; active: SavedCharacter | null; draft: CharacterDefinition; defaults: CharacterDefinition }
  | { mode: 'empty'; active: null; draft: null }
));

export function createCharacterSession(): SavedSession {
  const saved = characterPresets.map(({ id, character }) => ({ id, character: loadCharacterPreset(character) }));
  const active = saved[0];
  if (!active) throw new Error('At least one character preset is required.');
  return { mode: 'saved', saved, active, draft: structuredClone(active.character), revision: 0, nextCharacterId: 1 };
}

function openSavedCharacter(
  { saved, revision, nextCharacterId }: SessionCollection, active: SavedCharacter | null,
): CharacterSession {
  const collection = { saved, revision: revision + 1, nextCharacterId };
  return active
    ? { ...collection, mode: 'saved', active, draft: structuredClone(active.character) }
    : { ...collection, mode: 'empty', active: null, draft: null };
}

export function beginNewCharacter(session: CharacterSession): CharacterSession {
  if (hasUnsavedChanges(session)) return session;

  const defaults: CharacterDefinition = {
    name: '', race: '', className: '', subclass: '', level: 1,
    abilityScores: {
      strength: 10, dexterity: 10, constitution: 10, intelligence: 10, wisdom: 10, charisma: 10,
    },
    weapons: [], armorEquipment: { armor: null, shieldEquipped: false }, customEquipment: [], spellSlots: [],
  };
  return { ...session, mode: 'new', defaults, draft: structuredClone(defaults), revision: session.revision + 1 };
}

export function updateCharacterDraft(session: CharacterSession, draft: CharacterDefinition): CharacterSession {
  return session.mode === 'empty' ? session : { ...session, draft };
}

export function comparableArtifact(item: CustomEquipment): CustomEquipment {
  return {
    ...item,
    modifiers: Object.fromEntries(Object.entries(item.modifiers).filter(([, amount]) => amount !== 0)),
  };
}

function comparableSpellSlots(slots: readonly SpellSlot[] | undefined): SpellSlot[] {
  return [...(slots ?? [])].sort((left, right) => left.level - right.level);
}

function comparableCharacter(character: CharacterDefinition): CharacterDefinition {
  return {
    ...character,
    armorEquipment: character.armorEquipment ?? { armor: null, shieldEquipped: false },
    spellSlots: comparableSpellSlots(character.spellSlots),
    customEquipment: (character.customEquipment ?? []).map(comparableArtifact),
  };
}

function fingerprint(data: unknown): string | undefined {
  return JSON.stringify(data, (_key, value: unknown) => {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const entries = Object.entries(value);
      entries.sort(([left], [right]) => left.localeCompare(right));
      return Object.fromEntries(entries);
    }
    return value;
  });
}

export function hasValueChanged(saved: unknown, draft: unknown): boolean {
  return fingerprint(saved) !== fingerprint(draft);
}

export function hasSpellSlotsChanged(saved: readonly SpellSlot[] | undefined, draft: readonly SpellSlot[] | undefined): boolean {
  return hasValueChanged(comparableSpellSlots(saved), comparableSpellSlots(draft));
}

export function hasUnsavedChanges(session: CharacterSession): boolean {
  return session.mode === 'new' || (session.mode === 'saved'
    && hasValueChanged(comparableCharacter(session.active.character), comparableCharacter(session.draft)));
}

export function switchCharacter(session: CharacterSession, id: string): CharacterSession {
  const active = session.saved.find((entry) => entry.id === id);
  if (!active || active.id === session.active?.id || hasUnsavedChanges(session)) return session;
  return openSavedCharacter(session, active);
}

export function saveCharacter(session: CharacterSession): SavedSession | null {
  if (session.mode === 'empty') return null;
  const result = saveableCharacterSchema.safeParse(session.draft);
  if (!result.success) return null;

  const isNew = session.mode === 'new';
  const id = isNew ? `character-${session.nextCharacterId}` : session.active.id;
  const active = { id, character: result.data };
  const saved = isNew ? [...session.saved, active] : session.saved.map((entry) => entry.id === id ? active : entry);
  return {
    mode: 'saved', active, saved, draft: structuredClone(active.character), revision: session.revision,
    nextCharacterId: session.nextCharacterId + (isNew ? 1 : 0),
  };
}

export function discardCharacterChanges(session: CharacterSession): CharacterSession {
  return session.mode === 'empty' ? session : openSavedCharacter(session, session.active);
}

export function deleteSavedCharacter(session: CharacterSession, id: string): CharacterSession {
  if (session.mode !== 'saved' || session.active.id !== id || hasUnsavedChanges(session)) return session;
  const index = session.saved.findIndex((entry) => entry.id === id);
  const saved = session.saved.filter((entry) => entry.id !== id);
  const next = saved[index] ?? saved[index - 1] ?? null;
  return openSavedCharacter({ ...session, saved }, next);
}
