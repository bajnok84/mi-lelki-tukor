/**
 * Modular Room Pack Registry (v3.0).
 * 4 core free rooms + 1 Pro preview room, schema validation, and entitlement integration.
 * 0 external dependencies, 0 PII.
 */

export const ROOM_PACK_SCHEMA_VERSION = '3.0';

function makeSteps(roomId, count) {
  const steps = [];
  for (let i = 1; i <= count; i += 1) {
    steps.push(
      Object.freeze({
        id: `${roomId}_step_${i}`,
        promptKey: `rooms.${roomId}.steps.${i}.prompt`,
        followUpKey: `rooms.${roomId}.steps.${i}.followUp`,
        placeholderKey: `rooms.${roomId}.steps.${i}.placeholder`
      })
    );
  }
  return Object.freeze(steps);
}

export const CORE_PACKS = Object.freeze([
  Object.freeze({
    id: 'deep_mirror',
    version: ROOM_PACK_SCHEMA_VERSION,
    tier: 'free',
    titleKey: 'rooms.deep_mirror.title',
    descriptionKey: 'rooms.deep_mirror.description',
    steps: makeSteps('deep_mirror', 8)
  }),
  Object.freeze({
    id: 'flash_mirror',
    version: ROOM_PACK_SCHEMA_VERSION,
    tier: 'free',
    titleKey: 'rooms.flash_mirror.title',
    descriptionKey: 'rooms.flash_mirror.description',
    supportsHelperRitual: true,
    steps: makeSteps('flash_mirror', 4)
  }),
  Object.freeze({
    id: 'couple_bridge',
    version: ROOM_PACK_SCHEMA_VERSION,
    tier: 'free',
    titleKey: 'rooms.couple_bridge.title',
    descriptionKey: 'rooms.couple_bridge.description',
    syncMode: 'dual_phone',
    steps: makeSteps('couple_bridge', 5)
  }),
  Object.freeze({
    id: 'resource_mirror',
    version: ROOM_PACK_SCHEMA_VERSION,
    tier: 'free',
    titleKey: 'rooms.resource_mirror.title',
    descriptionKey: 'rooms.resource_mirror.description',
    steps: makeSteps('resource_mirror', 4)
  }),
  Object.freeze({
    id: 'post_conflict_restart',
    version: ROOM_PACK_SCHEMA_VERSION,
    tier: 'pro',
    titleKey: 'rooms.post_conflict_restart.title',
    descriptionKey: 'rooms.post_conflict_restart.description',
    preview: true,
    steps: makeSteps('post_conflict_restart', 4)
  })
]);

const VALID_TIERS = new Set(['free', 'pro']);

/**
 * Validates a room pack against the v3.0 schema.
 * @param {unknown} pack
 * @returns {{ ok: boolean, errors: string[] }}
 */
export function validatePack(pack) {
  const errors = [];
  if (!pack || typeof pack !== 'object' || Array.isArray(pack)) {
    return { ok: false, errors: ['PACK_MUST_BE_OBJECT'] };
  }
  if (typeof pack.id !== 'string' || !/^[a-z0-9_]+$/.test(pack.id)) {
    errors.push('INVALID_PACK_ID');
  }
  if (typeof pack.version !== 'string' || pack.version.trim().length === 0) {
    errors.push('MISSING_VERSION');
  }
  if (!VALID_TIERS.has(pack.tier)) {
    errors.push('INVALID_TIER');
  }
  if (typeof pack.titleKey !== 'string' || pack.titleKey.trim().length === 0) {
    errors.push('MISSING_TITLE_KEY');
  }
  if (typeof pack.descriptionKey !== 'string' || pack.descriptionKey.trim().length === 0) {
    errors.push('MISSING_DESCRIPTION_KEY');
  }
  if (!Array.isArray(pack.steps) || pack.steps.length === 0) {
    errors.push('STEPS_MUST_BE_NON_EMPTY_ARRAY');
  } else {
    pack.steps.forEach((step, idx) => {
      if (!step || typeof step !== 'object') {
        errors.push(`STEP_${idx}_INVALID`);
        return;
      }
      if (typeof step.id !== 'string' || step.id.trim().length === 0) {
        errors.push(`STEP_${idx}_MISSING_ID`);
      }
      if (typeof step.promptKey !== 'string' || step.promptKey.trim().length === 0) {
        errors.push(`STEP_${idx}_MISSING_PROMPT_KEY`);
      }
      if (typeof step.followUpKey !== 'string' || step.followUpKey.trim().length === 0) {
        errors.push(`STEP_${idx}_MISSING_FOLLOWUP_KEY`);
      }
      if (typeof step.placeholderKey !== 'string' || step.placeholderKey.trim().length === 0) {
        errors.push(`STEP_${idx}_MISSING_PLACEHOLDER_KEY`);
      }
    });
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Creates a rooms registry instance with pack lookup, registration, and entitlement checks.
 * @param {Array} initialPacks
 */
export function createRoomsRegistry(initialPacks = CORE_PACKS) {
  const registry = new Map();

  for (const pack of initialPacks) {
    const check = validatePack(pack);
    if (check.ok) {
      registry.set(pack.id, pack);
    }
  }

  function listPacks() {
    return Array.from(registry.values());
  }

  function getPack(id) {
    return registry.get(id) || null;
  }

  function registerPack(pack) {
    const check = validatePack(pack);
    if (!check.ok) {
      return { ok: false, errors: check.errors };
    }
    registry.set(pack.id, pack);
    return { ok: true, pack };
  }

  function isPackUnlocked(packId, entitlement) {
    const pack = getPack(packId);
    if (!pack) return false;
    if (pack.tier === 'free') return true;
    if (entitlement && typeof entitlement.canAccess === 'function') {
      return Boolean(entitlement.canAccess(pack.tier));
    }
    return false;
  }

  return {
    listPacks,
    getPack,
    registerPack,
    isPackUnlocked
  };
}
