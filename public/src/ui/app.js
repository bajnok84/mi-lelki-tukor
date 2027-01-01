import {
  isValidPin,
  encryptVault,
  decryptVault,
  createVaultSessionManager,
  validatePinResetConfirmation,
  encodeSetupFragment,
  decodeSetupFragment
} from '../core/crypto.js';
import { createEntitlementManager } from '../core/entitlement.js';
import { createBackendAdapter } from '../adapters/backendAdapter.js';
import { CORE_PACKS, createRoomsRegistry } from '../packs/roomsRegistry.js';
import {
  VALID_TEMPLATE_IDS,
  normalizeTemplateId,
  createInitialGameState,
  normalizeGameState,
  getLevelProgress,
  getSharedCoupleXp,
  completeGoal
} from '../packs/gameEngine.js';
import { getDictionary, t } from '../i18n/index.js';
import { renderPatternMapSvg, renderMoodTrendSvg } from './svgCharts.js';
import { mountHelperRitual, normalizeHelperMode } from './helperRitual.js';
import { createPlayViewController } from './playView.js';

const STORAGE_KEYS = {
  settings: 'mi_settings_v3',
  colorScheme: 'mi_color_scheme',
  template: 'mi_template_v3',
  gameState: 'mi_game_state_v3',
  draft: 'mi_draft_v3',
  vaultPrefix: 'mi_vault_pkg_'
};

const DEFAULT_SETTINGS = {
  url: '',
  secret: '',
  nameA: 'Partner A',
  nameB: 'Partner B',
  helperModeA: 'lelassulas',
  helperModeB: 'kimondas',
  lang: 'hu',
  lockMode: 'immediate',
  activeProfile: 'partner_a',
  template: 'editorial'
};

const state = {
  settings: { ...DEFAULT_SETTINGS },
  colorScheme: 'light dark',
  gameState: createInitialGameState(),
  activeView: 'rooms',
  activeRoom: null,
  stepIndex: 0,
  answers: [],
  followUpShown: false,
  moodBefore: 5,
  moodAfter: 6,
  mirrorResultText: '',
  sessions: [],
  unlockedPin: null,
  bridgeItems: [],
  helperUnmount: null,
  recognition: null,
  dictating: false
};

const registry = createRoomsRegistry(CORE_PACKS);
const entitlement = createEntitlementManager({ monetizationMode: 'beta_unlocked' });

function safeStorageGet(key, fallback = null) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    return raw === null || raw === undefined ? fallback : raw;
  } catch {
    return fallback;
  }
}

function safeStorageSet(key, value) {
  try {
    globalThis.localStorage?.setItem(key, value);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function safeStorageRemove(key) {
  try {
    globalThis.localStorage?.removeItem(key);
  } catch {
    // Ignore
  }
}

function loadSettings() {
  const raw = safeStorageGet(STORAGE_KEYS.settings);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      state.settings = {
        ...DEFAULT_SETTINGS,
        ...parsed,
        helperModeA: normalizeHelperMode(parsed?.helperModeA, 'partner_a'),
        helperModeB: normalizeHelperMode(parsed?.helperModeB, 'partner_b'),
        template: normalizeTemplateId(parsed?.template || safeStorageGet(STORAGE_KEYS.template, 'editorial'))
      };
    } catch {
      state.settings = { ...DEFAULT_SETTINGS };
    }
  } else {
    state.settings.template = normalizeTemplateId(safeStorageGet(STORAGE_KEYS.template, 'editorial'));
  }
  const savedScheme = safeStorageGet(STORAGE_KEYS.colorScheme, 'light dark');
  if (savedScheme === 'light' || savedScheme === 'dark' || savedScheme === 'light dark') {
    state.colorScheme = savedScheme;
  }
  const rawGame = safeStorageGet(STORAGE_KEYS.gameState);
  if (rawGame) {
    try {
      state.gameState = normalizeGameState(JSON.parse(rawGame));
    } catch {
      state.gameState = createInitialGameState();
    }
  }
}

function saveSettings() {
  safeStorageSet(STORAGE_KEYS.settings, JSON.stringify(state.settings));
  safeStorageSet(STORAGE_KEYS.template, normalizeTemplateId(state.settings.template));
}

function saveGameState(nextGameState) {
  state.gameState = normalizeGameState(nextGameState);
  safeStorageSet(STORAGE_KEYS.gameState, JSON.stringify(state.gameState));
  if (typeof renderHomeHero === 'function') {
    renderHomeHero();
  }
}

function applyTemplate(templateId) {
  const safeId = normalizeTemplateId(templateId);
  state.settings.template = safeId;
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-template', safeId);
  }
  saveSettings();
  playController.render();
}

let cachedAdapterKey = null;
let cachedAdapter = null;

function applySetupFragmentIfPresent() {
  let hash = '';
  try {
    hash = globalThis.sessionStorage?.getItem('mi_pending_setup_hash') || '';
    if (hash) {
      globalThis.sessionStorage.removeItem('mi_pending_setup_hash');
    }
  } catch {
    // Ignore storage errors
  }

  if (!hash && globalThis.location?.hash?.startsWith('#setup=')) {
    hash = globalThis.location.hash;
  }
  if (!hash.startsWith('#setup=')) return false;

  const decoded = decodeSetupFragment(hash);
  if (decoded?.ok && decoded.data) {
    const d = decoded.data;
    state.settings = {
      ...state.settings,
      url: typeof d.url === 'string' ? d.url : state.settings.url,
      secret: typeof d.secret === 'string' ? d.secret : state.settings.secret,
      nameA: typeof d.nameA === 'string' && d.nameA.trim() ? d.nameA.trim() : state.settings.nameA,
      nameB: typeof d.nameB === 'string' && d.nameB.trim() ? d.nameB.trim() : state.settings.nameB,
      helperModeA: normalizeHelperMode(d.helperModeA, 'partner_a'),
      helperModeB: normalizeHelperMode(d.helperModeB, 'partner_b'),
      lang: d.lang === 'en' ? 'en' : 'hu',
      template: normalizeTemplateId(d.template || state.settings.template)
    };
    saveSettings();
  }

  if (typeof globalThis.history?.replaceState === 'function') {
    const cleanUrl = `${globalThis.location.pathname}${globalThis.location.search}`;
    globalThis.history.replaceState(null, '', cleanUrl);
  }
  return Boolean(decoded?.ok);
}

function getBackend() {
  const hasGas = Boolean(state.settings.url && state.settings.secret);
  const mode = hasGas ? 'gas' : 'local';
  const key = `${mode}|${state.settings.url}|${state.settings.secret}`;
  if (cachedAdapter && cachedAdapterKey === key) {
    return cachedAdapter;
  }
  cachedAdapterKey = key;
  cachedAdapter = createBackendAdapter({
    mode,
    url: state.settings.url,
    secret: state.settings.secret
  });
  return cachedAdapter;
}

function getDict() {
  return getDictionary(state.settings.lang);
}

function getActiveProfileLabel() {
  return state.settings.activeProfile === 'partner_b'
    ? (state.settings.nameB || 'Partner B')
    : (state.settings.nameA || 'Partner A');
}

function getActiveHelperMode() {
  return state.settings.activeProfile === 'partner_b'
    ? normalizeHelperMode(state.settings.helperModeB, 'partner_b')
    : normalizeHelperMode(state.settings.helperModeA, 'partner_a');
}

function resolveAiStatusText(pingRes, dict) {
  if (globalThis.navigator?.onLine === false || pingRes?.fallback || pingRes?.mode === 'local') {
    return dict.aiStatus.offlineLocal;
  }
  if (pingRes?.ok) {
    const count = Number(pingRes.apiKeyCount || 0);
    if (count >= 2 && pingRes.failoverReady) {
      return dict.aiStatus.dualReady;
    }
    if (count === 1) {
      return dict.aiStatus.singleKey;
    }
    return dict.aiStatus.onlineNoKey;
  }
  return dict.aiStatus.offlineLocal;
}

async function refreshAiStatus() {
  const dict = getDict();
  const pill = document.getElementById('ai-status-pill');
  if (!pill) return;
  try {
    const adapter = getBackend();
    const res = await adapter.ping({});
    pill.textContent = resolveAiStatusText(res, dict);
  } catch {
    pill.textContent = dict.aiStatus.offlineLocal;
  }
}

function applyColorScheme(scheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = scheme;
  }
  state.colorScheme = scheme;
  if (scheme === 'light dark') {
    safeStorageRemove(STORAGE_KEYS.colorScheme);
  } else {
    safeStorageSet(STORAGE_KEYS.colorScheme, scheme);
  }
  const select = document.getElementById('setting-theme');
  if (select) select.value = scheme;
}

function toggleColorScheme() {
  const systemDark = globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const currentRendered = state.colorScheme === 'light dark'
    ? (systemDark ? 'dark' : 'light')
    : state.colorScheme;
  const target = currentRendered === 'dark' ? 'light' : 'dark';
  const systemPref = systemDark ? 'dark' : 'light';
  applyColorScheme(target === systemPref ? 'light dark' : target);
}

function setupLightDismissFallback(dialog) {
  if (!dialog) return;
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (isDialogContent) return;
      dialog.close();
    });
  }
}

const vaultManager = createVaultSessionManager({
  onLock: () => {
    state.unlockedPin = null;
    updateVaultUi();
  },
  getTimeoutMode: () => state.settings.lockMode || 'immediate'
});

function selectActiveProfile(profileId) {
  const nextPid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  if (state.settings.activeProfile === nextPid) return;
  state.settings.activeProfile = nextPid;
  state.unlockedPin = null;
  state.sessions = [];
  vaultManager.lockNow();
  saveSettings();
  renderTexts();
  if (state.activeView === 'bridge') renderBridgeView();
  if (state.activeView === 'radar') renderRadarView();
}

const playController = createPlayViewController({
  getSettings: () => state.settings,
  getGameState: () => state.gameState,
  setGameState: (next) => saveGameState(next),
  onSelectTemplate: (templateId) => applyTemplate(templateId),
  onSelectProfile: (pid) => selectActiveProfile(pid),
  onSwitchProfile: () => selectActiveProfile(state.settings.activeProfile === 'partner_a' ? 'partner_b' : 'partner_a')
});

function getVaultStorageKey() {
  return `${STORAGE_KEYS.vaultPrefix}${state.settings.activeProfile}`;
}

function updateVaultUi() {
  const dict = getDict();
  const btn = document.getElementById('vault-lock-btn');
  if (!btn) return;
  const isLocked = !state.unlockedPin || vaultManager.isLocked();
  btn.textContent = isLocked ? dict.settings.unlockVault : dict.settings.lockVault;
}

async function persistSessionsToVault() {
  if (!state.unlockedPin || !isValidPin(state.unlockedPin)) return false;
  const pkg = await encryptVault({ sessions: state.sessions }, state.unlockedPin);
  safeStorageSet(getVaultStorageKey(), JSON.stringify(pkg));
  return true;
}

async function unlockVaultWithPin(pin) {
  const raw = safeStorageGet(getVaultStorageKey());
  if (!raw) {
    state.unlockedPin = pin;
    vaultManager.unlock();
    vaultManager.resetTimer();
    await persistSessionsToVault();
    updateVaultUi();
    return { ok: true };
  }
  try {
    const pkg = JSON.parse(raw);
    const res = await decryptVault(pkg, pin);
    if (!res.ok) return res;
    state.sessions = Array.isArray(res.data?.sessions) ? res.data.sessions : [];
    state.unlockedPin = pin;
    vaultManager.unlock();
    vaultManager.resetTimer();
    updateVaultUi();
    renderRadarView();
    return { ok: true };
  } catch {
    return { ok: false, error: 'INVALID_PACKAGE' };
  }
}

function switchView(viewName) {
  state.activeView = viewName;
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.hidden = sec.getAttribute('data-view') !== viewName;
  });
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('is-active', btn.getAttribute('data-nav') === viewName);
  });
  if (globalThis.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) {
    globalThis.navigator?.vibrate?.(12);
  }
  if (viewName === 'rooms') renderHomeHero();
  if (viewName === 'play') playController.render();
  if (viewName === 'radar') renderRadarView();
  if (viewName === 'bridge') renderBridgeView();
  if (viewName === 'settings') {
    populateSettingsForm();
    playController.render();
  }
}

function renderHomeHero() {
  const host = document.getElementById('home-hero-card');
  if (!host) return;
  const dict = getDict();
  const lang = state.settings.lang;
  const sharedXp = getSharedCoupleXp(state.gameState);
  const lvl = getLevelProgress(sharedXp);
  const activeName = getActiveProfileLabel();

  host.innerHTML = '';

  const top = document.createElement('div');
  top.className = 'home-hero-top';

  const left = document.createElement('div');
  const greeting = document.createElement('h2');
  greeting.className = 'home-hero-greeting';
  greeting.textContent = `${dict.homeHero.greetingPrefix}, ${activeName}`;
  const sub = document.createElement('p');
  sub.className = 'home-hero-sub';
  sub.textContent = dict.homeHero.subtitle;
  left.append(greeting, sub);

  const xpPill = document.createElement('span');
  xpPill.className = 'xp-pill-badge';
  xpPill.textContent = `${sharedXp} XP`;
  top.append(left, xpPill);

  const progBox = document.createElement('div');
  progBox.className = 'home-hero-progress';
  const meta = document.createElement('div');
  meta.className = 'home-hero-progress-meta';
  const lvlSpan = document.createElement('span');
  lvlSpan.textContent = t(lang, lvl.titleKey);
  const pctSpan = document.createElement('span');
  pctSpan.textContent = `${lvl.percent}%`;
  meta.append(lvlSpan, pctSpan);

  const track = document.createElement('div');
  track.className = 'xp-progress-track';
  const fill = document.createElement('div');
  fill.className = 'xp-progress-fill';
  fill.style.width = `${lvl.percent}%`;
  track.appendChild(fill);
  progBox.append(meta, track);

  const actions = document.createElement('div');
  actions.className = 'home-hero-actions';

  const flashBtn = document.createElement('button');
  flashBtn.type = 'button';
  flashBtn.className = 'btn btn-primary';
  flashBtn.id = 'hero-quick-flash-btn';
  flashBtn.textContent = dict.homeHero.quickFlashBtn;
  flashBtn.addEventListener('click', () => {
    const flashPack = registry.getPack('flash_mirror');
    if (flashPack) startRoomSession(flashPack);
  });

  const playBtn = document.createElement('button');
  playBtn.type = 'button';
  playBtn.className = 'btn btn-secondary';
  playBtn.id = 'hero-quick-play-btn';
  playBtn.textContent = dict.homeHero.quickPlayBtn;
  playBtn.addEventListener('click', () => switchView('play'));

  actions.append(flashBtn, playBtn);
  host.append(top, progBox, actions);
}

const ROOM_ICONS = Object.freeze({
  deep_mirror: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="3"></circle></svg>',
  flash_mirror: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
  couple_bridge: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17c0-4.5 3.6-8 8-8s8 3.5 8 8"></path><path d="M2 17h20M12 9v8"></path></svg>',
  resource_mirror: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21c4.5-3.5 7-7 7-11a7 7 0 0 0-14 0c0 4 2.5 7.5 7 11z"></path><path d="M12 8v6M9 11h6"></path></svg>',
  post_conflict_restart: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path></svg>'
});

function renderTexts() {
  const dict = getDict();
  const lang = state.settings.lang;
  document.documentElement.lang = lang;
  document.title = dict.appName;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el && typeof text === 'string') el.textContent = text;
  };

  setText('brand-title', dict.appName);
  setText('file-protocol-text', dict.warnings.fileProtocol);
  setText('rooms-heading', dict.rooms.sectionTitle);
  setText('nav-rooms-label', dict.nav.rooms);
  setText('nav-play-label', dict.nav.play);
  setText('nav-bridge-label', dict.nav.bridge);
  setText('nav-radar-label', dict.nav.radar);
  setText('nav-settings-label', dict.nav.settings);
  setText('bridge-heading', dict.bridge.title);
  setText('bridge-lead', dict.bridge.subtitle);
  setText('bridge-refresh-btn', dict.bridge.refreshList);
  setText('radar-heading', dict.radar.title);
  setText('radar-lead', dict.radar.subtitle);
  setText('settings-heading', dict.settings.title);
  setText('settings-template-heading', dict.templates.sectionTitle);
  setText('settings-template-desc', dict.templates.sectionDesc);
  setText('save-settings-btn', dict.settings.saveConnection);
  setText('test-connection-btn', dict.settings.testConnection);
  setText('copy-invite-btn', dict.settings.copyInviteLink);
  setText('footer-eu-ai-act', dict.legal.aiNotice);
  setText('footer-non-medical', dict.legal.nonMedicalNotice);
  setText('ai-response-disclosure', dict.legal.aiNotice);
  setText('profile-switch-btn', getActiveProfileLabel());

  updateVaultUi();
  renderHomeHero();
  renderRoomsList();
  playController.render();
}

function renderRoomsList() {
  const host = document.getElementById('rooms-list');
  if (!host) return;
  const dict = getDict();
  const lang = state.settings.lang;
  const packs = registry.listPacks();

  host.innerHTML = '';
  packs.forEach((pack) => {
    const unlocked = registry.isPackUnlocked(pack.id, entitlement);
    const tierText = pack.tier === 'pro'
      ? `${dict.rooms.proBadge} (${entitlement.getMode()})`
      : dict.rooms.freeBadge;

    const card = document.createElement('article');
    card.className = 'room-entry';

    const head = document.createElement('div');
    head.className = 'room-entry-head';

    const titleGroup = document.createElement('div');
    titleGroup.className = 'room-title-group';

    const emblem = document.createElement('span');
    emblem.className = `room-emblem ${pack.id === 'resource_mirror' || pack.id === 'couple_bridge' ? 'is-calm' : ''}`;
    emblem.innerHTML = ROOM_ICONS[pack.id] || ROOM_ICONS.deep_mirror;

    const title = document.createElement('h3');
    title.textContent = t(lang, pack.titleKey);
    titleGroup.append(emblem, title);

    const pills = document.createElement('div');
    pills.className = 'room-meta-pills';
    const stepPill = document.createElement('span');
    stepPill.className = 'room-step-pill';
    stepPill.textContent = `${pack.steps.length} ${dict.homeHero.stepsUnit}`;
    const tier = document.createElement('span');
    tier.className = 'room-tier-note';
    tier.textContent = tierText;
    pills.append(stepPill, tier);

    head.append(titleGroup, pills);

    const desc = document.createElement('p');
    desc.className = 'room-entry-desc';
    desc.textContent = t(lang, pack.descriptionKey);

    const actions = document.createElement('div');
    actions.className = 'room-entry-actions';
    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn btn-primary';
    startBtn.textContent = dict.rooms.startRoom;
    startBtn.disabled = !unlocked;
    startBtn.addEventListener('click', () => startRoomSession(pack));
    actions.appendChild(startBtn);

    card.append(head, desc, actions);
    host.appendChild(card);
  });
}

function saveDraft() {
  if (!state.activeRoom) return;
  safeStorageSet(STORAGE_KEYS.draft, JSON.stringify({
    roomId: state.activeRoom.id,
    stepIdx: state.stepIndex,
    answers: state.answers,
    moodBefore: state.moodBefore,
    moodAfter: state.moodAfter
  }));
}

function clearDraft() {
  safeStorageRemove(STORAGE_KEYS.draft);
}

function startRoomSession(pack) {
  state.activeRoom = pack;
  state.stepIndex = 0;
  state.answers = pack.steps.map(() => '');
  state.followUpShown = false;
  state.moodBefore = 5;
  state.moodAfter = 6;
  state.mirrorResultText = '';

  const rawDraft = safeStorageGet(STORAGE_KEYS.draft);
  if (rawDraft) {
    try {
      const draft = JSON.parse(rawDraft);
      if (draft?.roomId === pack.id && Array.isArray(draft.answers)) {
        state.answers = pack.steps.map((_, idx) => String(draft.answers[idx] || ''));
        state.stepIndex = Math.min(pack.steps.length - 1, Math.max(0, Number(draft.stepIdx) || 0));
        state.moodBefore = Number(draft.moodBefore) || 5;
        state.moodAfter = Number(draft.moodAfter) || 6;
      }
    } catch {
      // Ignore invalid draft
    }
  }

  document.getElementById('rooms-overview').hidden = true;
  document.getElementById('room-session').hidden = false;
  document.getElementById('session-step-card').hidden = false;
  document.getElementById('session-summary-card').hidden = true;
  document.getElementById('session-room-title').textContent = t(state.settings.lang, pack.titleKey);

  const helperHost = document.getElementById('helper-ritual-host');
  if (state.helperUnmount) {
    state.helperUnmount();
    state.helperUnmount = null;
  }
  if (pack.supportsHelperRitual && helperHost) {
    const mounted = mountHelperRitual({
      container: helperHost,
      mode: getActiveHelperMode(),
      profileId: state.settings.activeProfile,
      dict: getDict(),
      onInsertOpener: (text) => {
        const input = document.getElementById('step-answer-input');
        if (input) {
          input.value = text;
          state.answers[state.stepIndex] = text;
          saveDraft();
          input.focus();
        }
      },
      onModeChange: (newMode) => {
        if (state.settings.activeProfile === 'partner_b') {
          state.settings.helperModeB = newMode;
        } else {
          state.settings.helperModeA = newMode;
        }
        saveSettings();
      }
    });
    state.helperUnmount = mounted?.unmount || null;
  } else if (helperHost) {
    helperHost.innerHTML = '';
  }

  const beforeRange = document.getElementById('mood-before-range');
  const beforeOut = document.getElementById('mood-before-value');
  if (beforeRange && beforeOut) {
    beforeRange.value = String(state.moodBefore);
    beforeOut.textContent = String(state.moodBefore);
  }

  renderCurrentStep();
}

function renderCurrentStep() {
  const pack = state.activeRoom;
  if (!pack) return;
  const dict = getDict();
  const lang = state.settings.lang;
  const step = pack.steps[state.stepIndex];

  document.getElementById('session-progress-label').textContent = `${state.stepIndex + 1} / ${pack.steps.length}`;
  document.getElementById('step-prompt-text').textContent = t(lang, step.promptKey);

  const input = document.getElementById('step-answer-input');
  input.value = state.answers[state.stepIndex] || '';
  input.placeholder = t(lang, step.placeholderKey);

  const followBox = document.getElementById('gentle-followup-text');
  followBox.hidden = true;
  followBox.textContent = '';
  state.followUpShown = false;

  document.getElementById('gentle-followup-btn').disabled = false;
  document.getElementById('step-prev-btn').disabled = state.stepIndex === 0;
  document.getElementById('step-next-btn').textContent =
    state.stepIndex === pack.steps.length - 1 ? dict.rooms.finishRoom : dict.rooms.nextStep;
}

async function finishRoomSession() {
  const pack = state.activeRoom;
  if (!pack) return;
  const dict = getDict();

  document.getElementById('session-step-card').hidden = true;
  document.getElementById('session-summary-card').hidden = false;

  const mapHost = document.getElementById('pattern-map-host');
  if (mapHost) {
    mapHost.innerHTML = renderPatternMapSvg({
      surface: state.answers[0] || '',
      hiddenNeed: state.answers[1] || state.answers[2] || '',
      oldPattern: state.answers[2] || state.answers[0] || '',
      firstStep: state.answers[pack.steps.length - 1] || '',
      labels: dict.patternMap.nodes
    });
  }

  const out = document.getElementById('ai-mirror-output');
  out.textContent = '...';
  try {
    const adapter = getBackend();
    const lastIdx = pack.steps.length - 1;
    const lastStep = pack.steps[lastIdx];
    const stepRes = await adapter.aiStep({
      roomId: pack.id,
      stepId: lastStep.id,
      stepIndex: lastIdx,
      prompt: t(state.settings.lang, lastStep.promptKey),
      userText: state.answers[lastIdx] || state.answers.filter(Boolean).join('\n'),
      moodBefore: state.moodBefore,
      lang: state.settings.lang
    });
    const letterRes = await adapter.aiLetter({
      roomId: pack.id,
      answers: state.answers,
      moodBefore: state.moodBefore,
      moodAfter: state.moodAfter,
      lang: state.settings.lang
    });
    if (mapHost && letterRes?.patternMap) {
      mapHost.innerHTML = renderPatternMapSvg({
        surface: letterRes.patternMap.surface || state.answers[0] || '',
        hiddenNeed: letterRes.patternMap.hiddenNeed || state.answers[1] || '',
        oldPattern: letterRes.patternMap.oldPattern || state.answers[2] || '',
        firstStep: letterRes.patternMap.firstStep || state.answers[lastIdx] || '',
        labels: dict.patternMap.nodes
      });
    }
    const text = letterRes?.letter || stepRes?.reflection || state.answers.filter(Boolean).join('\n\n');
    state.mirrorResultText = text;
    out.textContent = text;
  } catch {
    const fallback = state.answers.filter(Boolean).join('\n\n');
    state.mirrorResultText = fallback;
    out.textContent = fallback;
  }
  const goalRes = completeGoal(state.gameState, state.settings.activeProfile, 'goal_mirror_session');
  if (goalRes.completed) {
    saveGameState(goalRes.state);
    playController.render();
  }
}

function renderRadarView() {
  const dict = getDict();
  const trendHost = document.getElementById('mood-trend-host');
  const points = state.sessions.map((s, idx) => ({
    before: s.moodBefore,
    after: s.moodAfter,
    label: s.dateLabel || `#${idx + 1}`
  }));

  if (trendHost) {
    trendHost.innerHTML = renderMoodTrendSvg(points, {
      empty: dict.radar.emptySessions,
      before: 'Előtte',
      after: 'Utána'
    });
    trendHost.querySelectorAll('.mood-point').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = Number(el.getAttribute('data-point-index'));
        const item = state.sessions[idx];
        const detail = document.getElementById('mood-point-detail');
        if (item && detail) {
          detail.textContent = `${item.roomTitle || item.roomId} — ${item.moodBefore} / ${item.moodAfter}`;
        }
      });
    });
  }

  const listHost = document.getElementById('saved-sessions-host');
  if (!listHost) return;
  listHost.innerHTML = '';
  if (state.sessions.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'section-lead';
    empty.textContent = dict.radar.emptySessions;
    listHost.appendChild(empty);
    return;
  }

  state.sessions.slice().reverse().forEach((session) => {
    const card = document.createElement('article');
    card.className = 'surface-block';
    const title = document.createElement('h3');
    title.textContent = session.roomTitle || session.roomId;
    const meta = document.createElement('p');
    meta.className = 'ai-status-line';
    meta.textContent = `${session.dateLabel || ''} (${session.moodBefore} / ${session.moodAfter})`;
    const body = document.createElement('p');
    body.textContent = session.reflection || '';
    card.append(title, meta, body);
    listHost.appendChild(card);
  });
}

function renderBridgeView() {
  const dict = getDict();
  const lang = state.settings.lang;
  const pack = registry.getPack('couple_bridge');
  const info = document.getElementById('bridge-profile-info');
  if (info) {
    info.textContent = `${getActiveProfileLabel()} (${state.settings.activeProfile})`;
  }
  const submitBtn = document.getElementById('bridge-submit-btn');
  if (submitBtn) {
    submitBtn.textContent = state.settings.activeProfile === 'partner_b'
      ? dict.bridge.submitB
      : dict.bridge.submitA;
  }

  const host = document.getElementById('bridge-questions-host');
  if (host && pack) {
    host.innerHTML = '';
    pack.steps.forEach((step, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'field-group';
      const label = document.createElement('label');
      label.setAttribute('for', `bridge-q-${idx}`);
      label.textContent = `${idx + 1}. ${t(lang, step.promptKey)}`;
      const ta = document.createElement('textarea');
      ta.id = `bridge-q-${idx}`;
      ta.rows = 2;
      ta.placeholder = t(lang, step.placeholderKey);
      wrap.append(label, ta);
      host.appendChild(wrap);
    });
  }
}

async function refreshBridgeList() {
  const dict = getDict();
  const host = document.getElementById('bridge-results-host');
  const statusEl = document.getElementById('bridge-status-msg');
  if (!host) return;
  try {
    const res = await getBackend().bridgeList({});
    const items = Array.isArray(res?.bridges) ? res.bridges : [];
    state.bridgeItems = items;
    host.innerHTML = '';
    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'surface-block';
      const h = document.createElement('h3');
      h.textContent = dict.bridge.letterTitle;
      const letter = document.createElement('p');
      letter.textContent = item.sharedLetter || dict.bridge.waitingPartner;
      card.append(h, letter);
      if (Array.isArray(item.weeklySteps) && item.weeklySteps.length > 0) {
        const ul = document.createElement('ul');
        item.weeklySteps.forEach((s) => {
          const li = document.createElement('li');
          li.textContent = s;
          ul.appendChild(li);
        });
        card.appendChild(ul);
      }
      host.appendChild(card);
    });
    if (statusEl) statusEl.textContent = '';
  } catch {
    if (statusEl) statusEl.textContent = dict.aiStatus.offlineLocal;
  }
}

function populateSettingsForm() {
  document.getElementById('setting-url').value = state.settings.url || '';
  document.getElementById('setting-secret').value = state.settings.secret || '';
  document.getElementById('setting-name-a').value = state.settings.nameA || 'Partner A';
  document.getElementById('setting-name-b').value = state.settings.nameB || 'Partner B';
  document.getElementById('setting-helper-a').value = state.settings.helperModeA || 'lelassulas';
  document.getElementById('setting-helper-b').value = state.settings.helperModeB || 'kimondas';
  document.getElementById('setting-lang').value = state.settings.lang || 'hu';
  document.getElementById('setting-lock-mode').value = state.settings.lockMode || 'immediate';
  document.getElementById('setting-theme').value = state.colorScheme || 'light dark';
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function toggleDictation() {
  const SpeechRec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
  const btn = document.getElementById('dictate-btn');
  const dict = getDict();
  if (!SpeechRec) {
    if (btn) btn.disabled = true;
    return;
  }
  if (state.dictating && state.recognition) {
    state.recognition.stop();
    state.dictating = false;
    if (btn) btn.textContent = dict.rooms.dictateButton;
    return;
  }
  const rec = new SpeechRec();
  rec.lang = state.settings.lang === 'en' ? 'en-US' : 'hu-HU';
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    const input = document.getElementById('step-answer-input');
    if (input && transcript) {
      input.value = input.value ? `${input.value} ${transcript}` : transcript;
      state.answers[state.stepIndex] = input.value;
      saveDraft();
    }
  };
  rec.onend = () => {
    state.dictating = false;
    if (btn) btn.textContent = dict.rooms.dictateButton;
  };
  state.recognition = rec;
  state.dictating = true;
  if (btn) btn.textContent = dict.rooms.dictateStop;
  rec.start();
}

function bindEvents() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchView(btn.getAttribute('data-nav'));
    });
  });

  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleColorScheme);

  document.getElementById('skin-cycle-btn')?.addEventListener('click', () => {
    const idx = VALID_TEMPLATE_IDS.indexOf(state.settings.template);
    const nextTpl = VALID_TEMPLATE_IDS[(idx + 1) % VALID_TEMPLATE_IDS.length];
    applyTemplate(nextTpl);
  });

  document.getElementById('profile-switch-btn')?.addEventListener('click', () => {
    state.settings.activeProfile = state.settings.activeProfile === 'partner_a' ? 'partner_b' : 'partner_a';
    state.unlockedPin = null;
    state.sessions = [];
    saveSettings();
    renderTexts();
    renderRadarView();
    if (state.activeView === 'bridge') renderBridgeView();
  });

  const pinDialog = document.getElementById('vault-pin-dialog');
  const resetDialog = document.getElementById('pin-reset-dialog');
  setupLightDismissFallback(pinDialog);
  setupLightDismissFallback(resetDialog);

  document.getElementById('vault-lock-btn')?.addEventListener('click', () => {
    if (state.unlockedPin && !vaultManager.isLocked()) {
      vaultManager.lockNow();
    } else {
      pinDialog?.showModal();
    }
  });

  document.getElementById('open-pin-dialog-btn')?.addEventListener('click', () => pinDialog?.showModal());
  document.getElementById('vault-dialog-close-btn')?.addEventListener('click', () => pinDialog?.close());
  document.getElementById('open-reset-dialog-btn')?.addEventListener('click', () => resetDialog?.showModal());
  document.getElementById('reset-dialog-close-btn')?.addEventListener('click', () => resetDialog?.close());

  document.getElementById('vault-pin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pin = document.getElementById('vault-pin-input')?.value.trim() || '';
    const errEl = document.getElementById('vault-pin-error');
    if (!isValidPin(pin)) {
      if (errEl) errEl.textContent = 'A PIN pontosan 4 számjegy legyen.';
      return;
    }
    const res = await unlockVaultWithPin(pin);
    if (!res.ok) {
      if (errEl) errEl.textContent = 'Hibás PIN vagy sérült trezor.';
      return;
    }
    if (errEl) errEl.textContent = '';
    document.getElementById('vault-pin-input').value = '';
    pinDialog?.close();
  });

  document.getElementById('pin-reset-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const dict = getDict();
    const a = document.getElementById('reset-confirm-a')?.value || '';
    const b = document.getElementById('reset-confirm-b')?.value || '';
    const errEl = document.getElementById('reset-pin-error');
    if (!validatePinResetConfirmation(a, b, dict.settings.resetConfirmPhrase || 'TÖRLÉS')) {
      if (errEl) errEl.textContent = dict.settings.resetConfirmHelp;
      return;
    }
    safeStorageRemove(getVaultStorageKey());
    state.sessions = [];
    state.unlockedPin = null;
    updateVaultUi();
    renderRadarView();
    if (errEl) errEl.textContent = '';
    resetDialog?.close();
  });

  document.getElementById('session-back-btn')?.addEventListener('click', () => {
    if (state.helperUnmount) {
      state.helperUnmount();
      state.helperUnmount = null;
    }
    document.getElementById('room-session').hidden = true;
    document.getElementById('rooms-overview').hidden = false;
  });

  document.getElementById('mood-before-range')?.addEventListener('input', (e) => {
    state.moodBefore = Number(e.target.value);
    document.getElementById('mood-before-value').textContent = String(state.moodBefore);
    saveDraft();
  });

  document.getElementById('mood-after-range')?.addEventListener('input', (e) => {
    state.moodAfter = Number(e.target.value);
    document.getElementById('mood-after-value').textContent = String(state.moodAfter);
    saveDraft();
  });

  document.getElementById('step-answer-input')?.addEventListener('input', (e) => {
    state.answers[state.stepIndex] = e.target.value;
    saveDraft();
  });

  document.getElementById('dictate-btn')?.addEventListener('click', toggleDictation);

  document.getElementById('gentle-followup-btn')?.addEventListener('click', () => {
    if (!state.activeRoom || state.followUpShown) return;
    const step = state.activeRoom.steps[state.stepIndex];
    const box = document.getElementById('gentle-followup-text');
    box.textContent = t(state.settings.lang, step.followUpKey);
    box.hidden = false;
    state.followUpShown = true;
    document.getElementById('gentle-followup-btn').disabled = true;
  });

  document.getElementById('step-prev-btn')?.addEventListener('click', () => {
    if (state.stepIndex > 0) {
      state.stepIndex -= 1;
      saveDraft();
      renderCurrentStep();
    }
  });

  document.getElementById('step-next-btn')?.addEventListener('click', () => {
    if (!state.activeRoom) return;
    if (state.stepIndex < state.activeRoom.steps.length - 1) {
      state.stepIndex += 1;
      saveDraft();
      renderCurrentStep();
    } else {
      finishRoomSession();
    }
  });

  document.getElementById('save-session-btn')?.addEventListener('click', async () => {
    if (!state.activeRoom) return;
    const entry = {
      id: `${Date.now()}`,
      roomId: state.activeRoom.id,
      roomTitle: t(state.settings.lang, state.activeRoom.titleKey),
      dateLabel: new Date().toISOString().slice(0, 10),
      moodBefore: state.moodBefore,
      moodAfter: state.moodAfter,
      answers: [...state.answers],
      reflection: state.mirrorResultText
    };
    state.sessions.push(entry);
    clearDraft();
    if (state.unlockedPin) {
      await persistSessionsToVault();
    } else {
      pinDialog?.showModal();
    }
    switchView('radar');
  });

  document.getElementById('new-session-btn')?.addEventListener('click', () => {
    if (state.activeRoom) startRoomSession(state.activeRoom);
  });

  document.getElementById('bridge-submit-btn')?.addEventListener('click', async () => {
    const pack = registry.getPack('couple_bridge');
    if (!pack) return;
    const answers = pack.steps.map((_, idx) => document.getElementById(`bridge-q-${idx}`)?.value || '');
    const statusEl = document.getElementById('bridge-status-msg');
    try {
      const res = await getBackend().bridgeSubmit({
        bridgeId: state.activeBridgeId || 'default_bridge',
        profileId: state.settings.activeProfile,
        answers,
        lang: state.settings.lang
      });
      if (!res || res.ok !== true) {
        if (statusEl) statusEl.textContent = `Hiba a beküldéskor: ${res?.error || res?.status || 'ISMERETLEN_HIBA'}`;
        return;
      }
      await refreshBridgeList();
      if (statusEl) statusEl.textContent = 'Beküldve.';
    } catch {
      if (statusEl) statusEl.textContent = 'Hálózati hiba a beküldéskor.';
    }
  });

  document.getElementById('bridge-refresh-btn')?.addEventListener('click', refreshBridgeList);

  document.getElementById('export-txt-btn')?.addEventListener('click', () => {
    const lines = state.sessions.map((s) => `${s.dateLabel} | ${s.roomTitle} (${s.moodBefore} -> ${s.moodAfter})\n${s.reflection}\n`);
    downloadFile('mi-lelki-tukor-export.txt', lines.join('\n---\n'), 'text/plain;charset=utf-8');
  });

  document.getElementById('export-md-btn')?.addEventListener('click', () => {
    const lines = state.sessions.map((s) => `## ${s.roomTitle} (${s.dateLabel})\n\nHőmérő: ${s.moodBefore} / ${s.moodAfter}\n\n${s.reflection}\n`);
    downloadFile('mi-lelki-tukor-export.md', lines.join('\n'), 'text/markdown;charset=utf-8');
  });

  document.getElementById('export-json-btn')?.addEventListener('click', () => {
    downloadFile(
      'mi-lelki-tukor-export.json',
      JSON.stringify({ version: '3.2', sessions: state.sessions, gameState: state.gameState }, null, 2),
      'application/json'
    );
  });

  document.getElementById('import-json-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const statusEl = document.getElementById('radar-status-msg');
    try {
      const parsed = JSON.parse(await file.text());
      if (Array.isArray(parsed?.sessions)) {
        state.sessions = parsed.sessions;
        if (parsed?.gameState && typeof parsed.gameState === 'object') {
          saveGameState(parsed.gameState);
          playController.render();
        }
        if (state.unlockedPin) await persistSessionsToVault();
        renderRadarView();
        if (statusEl) statusEl.textContent = 'Importálás sikeres.';
      }
    } catch {
      if (statusEl) statusEl.textContent = 'Érvénytelen JSON fájl.';
    }
  });

  document.getElementById('vault-pull-btn')?.addEventListener('click', async () => {
    const statusEl = document.getElementById('radar-status-msg');
    if (!state.unlockedPin || !isValidPin(state.unlockedPin)) {
      if (statusEl) statusEl.textContent = 'A szinkron letöltéséhez előbb oldd fel a PIN-trezort.';
      pinDialog?.showModal();
      return;
    }
    const res = await getBackend().vaultPull({ profileId: state.settings.activeProfile });
    if (!res?.ok) {
      if (statusEl) statusEl.textContent = `Szinkron hiba: ${res?.error || res?.status || 'ISMERETLEN_HIBA'}`;
      return;
    }
    if (res.pkg) {
      const dec = await decryptVault(res.pkg, state.unlockedPin);
      if (!dec.ok) {
        if (statusEl) statusEl.textContent = 'A letöltött trezorcsomag nem fejthető vissza ezzel a PIN-nel.';
        return;
      }
      state.sessions = Array.isArray(dec.data?.sessions) ? dec.data.sessions : [];
      await persistSessionsToVault();
      renderRadarView();
      if (statusEl) statusEl.textContent = 'Titkosított trezor sikeresen letöltve.';
    }
  });

  document.getElementById('vault-push-btn')?.addEventListener('click', async () => {
    const statusEl = document.getElementById('radar-status-msg');
    if (!state.unlockedPin || !isValidPin(state.unlockedPin)) {
      if (statusEl) statusEl.textContent = 'A szinkron feltöltéséhez előbb oldd fel a PIN-trezort.';
      pinDialog?.showModal();
      return;
    }
    const pkg = await encryptVault({ sessions: state.sessions }, state.unlockedPin);
    const res = await getBackend().vaultPush({ profileId: state.settings.activeProfile, pkg });
    if (statusEl) {
      statusEl.textContent = res?.ok
        ? 'Titkosított trezor sikeresen feltöltve.'
        : `Feltöltési hiba: ${res?.error || res?.status || 'ISMERETLEN_HIBA'}`;
    }
  });

  document.getElementById('settings-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.url = document.getElementById('setting-url').value.trim();
    state.settings.secret = document.getElementById('setting-secret').value.trim();
    state.settings.nameA = document.getElementById('setting-name-a').value.trim() || 'Partner A';
    state.settings.nameB = document.getElementById('setting-name-b').value.trim() || 'Partner B';
    state.settings.helperModeA = normalizeHelperMode(document.getElementById('setting-helper-a').value, 'partner_a');
    state.settings.helperModeB = normalizeHelperMode(document.getElementById('setting-helper-b').value, 'partner_b');
    state.settings.lang = document.getElementById('setting-lang').value === 'en' ? 'en' : 'hu';
    state.settings.lockMode = document.getElementById('setting-lock-mode').value || 'immediate';
    applyColorScheme(document.getElementById('setting-theme').value);
    saveSettings();
    renderTexts();
    refreshAiStatus();
    const statusEl = document.getElementById('settings-status-msg');
    if (statusEl) statusEl.textContent = 'Beállítások elmentve.';
  });

  document.getElementById('test-connection-btn')?.addEventListener('click', async () => {
    const statusEl = document.getElementById('settings-status-msg');
    if (statusEl) statusEl.textContent = '...';
    const res = await getBackend().ping({});
    const dict = getDict();
    if (statusEl) statusEl.textContent = resolveAiStatusText(res, dict);
    await refreshAiStatus();
  });

  document.getElementById('copy-invite-btn')?.addEventListener('click', async () => {
    const fragment = encodeSetupFragment({
      url: state.settings.url,
      secret: state.settings.secret,
      nameA: state.settings.nameA,
      nameB: state.settings.nameB,
      helperModeA: state.settings.helperModeA,
      helperModeB: state.settings.helperModeB,
      lang: state.settings.lang,
      template: state.settings.template
    });
    const base = `${globalThis.location.origin}${globalThis.location.pathname}`;
    const inviteUrl = `${base}${fragment}`;
    const statusEl = document.getElementById('settings-status-msg');
    try {
      await globalThis.navigator?.clipboard?.writeText(inviteUrl);
      if (statusEl) statusEl.textContent = 'Meghívó link a vágólapon.';
    } catch {
      if (statusEl) statusEl.textContent = inviteUrl;
    }
  });

  globalThis.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEYS.colorScheme) {
      applyColorScheme(event.newValue || 'light dark');
    }
    if (event.key === STORAGE_KEYS.template && event.newValue) {
      applyTemplate(event.newValue);
    }
  });

  globalThis.addEventListener('hashchange', () => {
    if (applySetupFragmentIfPresent()) {
      applyTemplate(state.settings.template);
      renderTexts();
      refreshAiStatus();
    }
  });

  globalThis.addEventListener('online', refreshAiStatus);
  globalThis.addEventListener('offline', refreshAiStatus);
}

function init() {
  loadSettings();
  applySetupFragmentIfPresent();
  applyColorScheme(state.colorScheme);
  applyTemplate(state.settings.template);

  const fileBanner = document.getElementById('file-protocol-banner');
  if (fileBanner && globalThis.location?.protocol === 'file:') {
    fileBanner.hidden = false;
  }

  if ('serviceWorker' in globalThis.navigator && globalThis.location?.protocol !== 'file:') {
    globalThis.navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  vaultManager.attach();
  bindEvents();
  renderTexts();
  refreshAiStatus();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}
