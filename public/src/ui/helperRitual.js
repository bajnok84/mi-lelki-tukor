import { escapeXml } from './svgCharts.js';

export const HELPER_MODES = ['lelassulas', 'kimondas', 'ki'];

const KIMONDAS_TEXTS_HU = [
  'Fújd ki nyugodtan — most biztonságos megszólalni.',
  'Ne tedd el későbbre: az a legjobb, ha akkor mondod ki, amikor éppen benned van.',
  'Fogalmazd meg egy higgadt mondattal, mi érintett meg most.'
];

const KIMONDAS_OPENERS_HU = [
  'Most történt valami, ami megérintett, és szeretném még most, nyugodtan elmondani, hogy ne gyűljön bennem.',
  'Nem hibáztatni akarlak, csak fontos nekem, hogy most rögtön jelezzem, ez most rosszul esett.',
  'Álljunk meg egy percre, mert most érzek valamit, amit jobb együtt, higgadtan kimondani, mint később.'
];

export function normalizeHelperMode(mode, profileId = 'partner_a') {
  if (mode === 'lelassulas' || mode === 'kimondas' || mode === 'ki') {
    return mode;
  }
  return profileId === 'partner_b' ? 'kimondas' : 'lelassulas';
}

export function getLelassulasPhase(elapsedSec = 0) {
  const safe = Math.max(0, Number(elapsedSec) || 0);
  const cycleSec = 14;
  const pos = safe % cycleSec;
  if (pos < 4) {
    return {
      phaseIndex: 0,
      phaseKey: 'inhale',
      phaseElapsed: Number(pos.toFixed(2)),
      phaseDuration: 4,
      progress: Number((pos / 4).toFixed(3))
    };
  }
  if (pos < 8) {
    const pe = pos - 4;
    return {
      phaseIndex: 1,
      phaseKey: 'hold',
      phaseElapsed: Number(pe.toFixed(2)),
      phaseDuration: 4,
      progress: Number((pe / 4).toFixed(3))
    };
  }
  const pe = pos - 8;
  return {
    phaseIndex: 2,
    phaseKey: 'exhale',
    phaseElapsed: Number(pe.toFixed(2)),
    phaseDuration: 6,
    progress: Number((pe / 6).toFixed(3))
  };
}

export function getKimondasPhase(elapsedSec = 0) {
  const safe = Math.max(0, Number(elapsedSec) || 0);
  const clamped = Math.min(29.999, safe);
  const phaseIndex = Math.min(2, Math.floor(clamped / 10));
  const phaseElapsed = Number((clamped - phaseIndex * 10).toFixed(2));
  return {
    phaseIndex,
    phaseElapsed,
    phaseDuration: 10,
    textKey: `helper.kimondas.phases.${phaseIndex}`,
    defaultText: KIMONDAS_TEXTS_HU[phaseIndex]
  };
}

export function createHelperRitualController({
  mode,
  profileId = 'partner_a',
  durationSec = 30,
  onTick,
  onComplete
} = {}) {
  let currentMode = normalizeHelperMode(mode, profileId);
  let elapsedSec = 0;
  let running = false;
  let paused = false;
  let completed = currentMode === 'ki';
  let timerId = null;

  const getState = () => {
    const remainingSec = Math.max(0, Number((durationSec - elapsedSec).toFixed(1)));
    const phase = currentMode === 'kimondas'
      ? getKimondasPhase(elapsedSec)
      : currentMode === 'lelassulas'
        ? getLelassulasPhase(elapsedSec)
        : null;
    return {
      mode: currentMode,
      profileId,
      durationSec,
      elapsedSec,
      remainingSec,
      running,
      paused,
      completed,
      phase
    };
  };

  const stopTimer = () => {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const notify = () => {
    onTick?.(getState());
  };

  const tick = (deltaSec = 1) => {
    if (!running || paused || completed || currentMode === 'ki') {
      return getState();
    }
    elapsedSec = Math.min(durationSec, elapsedSec + Math.max(0, Number(deltaSec) || 0));
    if (elapsedSec >= durationSec) {
      completed = true;
      running = false;
      stopTimer();
      const state = getState();
      onTick?.(state);
      onComplete?.(state);
      return state;
    }
    const state = getState();
    onTick?.(state);
    return state;
  };

  const start = () => {
    if (currentMode === 'ki') {
      completed = true;
      running = false;
      notify();
      return getState();
    }
    elapsedSec = 0;
    running = true;
    paused = false;
    completed = false;
    stopTimer();
    if (typeof globalThis.setInterval === 'function') {
      timerId = globalThis.setInterval(() => tick(0.25), 250);
    }
    notify();
    return getState();
  };

  const pause = () => {
    if (!running || paused) return getState();
    paused = true;
    notify();
    return getState();
  };

  const resume = () => {
    if (!running || !paused) return getState();
    paused = false;
    notify();
    return getState();
  };

  const skip = () => {
    stopTimer();
    running = false;
    paused = false;
    completed = true;
    const state = getState();
    onTick?.(state);
    onComplete?.(state);
    return state;
  };

  const setMode = (nextMode) => {
    stopTimer();
    currentMode = normalizeHelperMode(nextMode, profileId);
    elapsedSec = 0;
    running = false;
    paused = false;
    completed = currentMode === 'ki';
    notify();
    return getState();
  };

  const destroy = () => {
    stopTimer();
    running = false;
  };

  return {
    getState,
    setMode,
    start,
    pause,
    resume,
    skip,
    tick,
    destroy
  };
}

export function mountHelperRitual({
  container,
  mode,
  profileId = 'partner_a',
  dict = {},
  onInsertOpener,
  onComplete,
  onSkip,
  onModeChange
} = {}) {
  if (!container) return null;

  const helperDict = dict.helper || {};
  const lelassulasDict = helperDict.lelassulas || {};
  const lelassulasPhases = Array.isArray(lelassulasDict.phases) ? lelassulasDict.phases : ['4 mp be', '4 mp bent', '6 mp ki'];
  const lelassulasLabels = {
    title: lelassulasDict.title || 'Lassíts le',
    subtitle: lelassulasDict.subtitle || '30 másodperces nyugodt légzésgyűrű a válasz előtt',
    inhale: lelassulasPhases[0] || '4 mp be',
    hold: lelassulasPhases[1] || '4 mp bent',
    exhale: lelassulasPhases[2] || '6 mp ki'
  };
  const kimondasLabels = helperDict.kimondas || {
    title: 'Mondd ki most, nyugodtan — Segítő mondó',
    subtitle: '30 másodperces bátorító ráhangolódás',
    phases: KIMONDAS_TEXTS_HU,
    openersTitle: 'Egy érintéssel beilleszthető nyitómondatok',
    openers: KIMONDAS_OPENERS_HU
  };
  const controlsLabels = {
    start: helperDict.startButton || '30 mp indítása',
    pause: helperDict.pauseButton || 'Szünet',
    resume: helperDict.resumeButton || 'Folytatás',
    skip: helperDict.skipButton || 'Átugrás',
    modeLelassulas: lelassulasLabels.title || 'Lassíts le',
    modeKimondas: 'Mondd ki most',
    modeOff: 'Ki',
    insertOpener: 'Beillesztés',
    copyOpener: 'Másolás'
  };

  const radius = 52;
  const circumference = Number((2 * Math.PI * radius).toFixed(2));

  let lastShellKey = '';
  let lastPhaseText = '';

  const getPhaseLine = (state) => {
    if (state.mode === 'lelassulas' && state.phase) {
      return lelassulasLabels[state.phase.phaseKey] || state.phase.phaseKey;
    }
    if (state.mode === 'kimondas' && state.phase) {
      const phases = Array.isArray(kimondasLabels.phases) ? kimondasLabels.phases : KIMONDAS_TEXTS_HU;
      return phases[state.phase.phaseIndex] || state.phase.defaultText;
    }
    return '';
  };

  const getScale = (state) => {
    const prefersReduced = Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    if (prefersReduced || state.mode !== 'lelassulas' || !state.phase) {
      return 1;
    }
    return state.phase.phaseKey === 'inhale'
      ? 0.88 + 0.14 * state.phase.progress
      : state.phase.phaseKey === 'hold'
        ? 1.02
        : 1.02 - 0.14 * state.phase.progress;
  };

  const updateTickDom = (state) => {
    const ring = container.querySelector('.helper-ring-progress');
    const core = container.querySelector('.helper-breath-core');
    const timerText = container.querySelector('.helper-timer-text');
    const phaseEl = container.querySelector('.helper-phase-text');

    const ratio = state.durationSec > 0 ? Math.min(1, state.elapsedSec / state.durationSec) : 0;
    const dashOffset = Number((circumference * (1 - ratio)).toFixed(2));
    const scale = getScale(state);

    if (ring) ring.setAttribute('stroke-dashoffset', String(dashOffset));
    if (core) core.style.transform = `scale(${scale.toFixed(3)})`;
    if (timerText) timerText.textContent = `${Math.ceil(state.remainingSec)} mp`;

    const phaseLine = getPhaseLine(state);
    if (phaseEl && phaseLine !== lastPhaseText) {
      lastPhaseText = phaseLine;
      phaseEl.textContent = phaseLine;
    }
  };

  const render = (state) => {
    const shellKey = `${state.mode}|${state.running}|${state.paused}|${state.completed}`;
    if (shellKey === lastShellKey) {
      updateTickDom(state);
      return;
    }
    lastShellKey = shellKey;

    const isOff = state.mode === 'ki';
    const isKimondas = state.mode === 'kimondas';
    const title = isKimondas ? kimondasLabels.title : lelassulasLabels.title;
    const subtitle = isKimondas ? kimondasLabels.subtitle : lelassulasLabels.subtitle;
    const phaseLine = getPhaseLine(state);
    lastPhaseText = phaseLine;

    const ratio = state.durationSec > 0 ? Math.min(1, state.elapsedSec / state.durationSec) : 0;
    const dashOffset = Number((circumference * (1 - ratio)).toFixed(2));
    const scale = getScale(state);

    const openers = Array.isArray(kimondasLabels.openers) ? kimondasLabels.openers : KIMONDAS_OPENERS_HU;
    const openersHtml = isKimondas
      ? `<div class="helper-openers">
          <p class="helper-openers-title">${escapeXml(kimondasLabels.openersTitle || 'Nyitómondatok')}</p>
          <div class="helper-openers-list">
            ${openers.map((text, idx) => `
              <div class="helper-opener-item">
                <p class="helper-opener-text">${escapeXml(text)}</p>
                <div class="helper-opener-actions">
                  <button type="button" class="btn btn-secondary btn-compact" data-action="insert-opener" data-opener-index="${idx}">${escapeXml(controlsLabels.insertOpener || 'Beillesztés')}</button>
                  <button type="button" class="btn btn-ghost btn-compact" data-action="copy-opener" data-opener-index="${idx}">${escapeXml(controlsLabels.copyOpener || 'Másolás')}</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>`
      : '';

    container.innerHTML = `
      <section class="helper-ritual-card">
        <div class="helper-header">
          <div>
            <h3 class="helper-title">${escapeXml(isOff ? (controlsLabels.modeOff || 'Ki') : title)}</h3>
            ${isOff ? '' : `<p class="helper-subtitle">${escapeXml(subtitle)}</p>`}
          </div>
          <div class="helper-mode-switch" role="group" aria-label="Segítő mód">
            <button type="button" class="chip-btn ${state.mode === 'lelassulas' ? 'is-active' : ''}" data-mode="lelassulas">${escapeXml(controlsLabels.modeLelassulas)}</button>
            <button type="button" class="chip-btn ${state.mode === 'kimondas' ? 'is-active' : ''}" data-mode="kimondas">${escapeXml(controlsLabels.modeKimondas)}</button>
            <button type="button" class="chip-btn ${state.mode === 'ki' ? 'is-active' : ''}" data-mode="ki">${escapeXml(controlsLabels.modeOff)}</button>
          </div>
        </div>

        ${isOff ? '' : `
          <div class="helper-ring-wrap">
            <svg class="helper-ring-svg" viewBox="0 0 132 132" width="132" height="132" aria-hidden="true">
              <circle cx="66" cy="66" r="${radius}" fill="none" stroke="var(--border-subtle)" stroke-width="8" />
              <circle class="helper-ring-progress" cx="66" cy="66" r="${radius}" fill="none"
                stroke="${isKimondas ? 'var(--accent-warm)' : 'var(--accent-calm)'}"
                stroke-width="8" stroke-linecap="round"
                stroke-dasharray="${circumference}" stroke-dashoffset="${dashOffset}"
                transform="rotate(-90 66 66)" />
              <circle class="helper-breath-core" cx="66" cy="66" r="28"
                fill="${isKimondas ? 'var(--accent-warm-soft)' : 'var(--accent-calm-soft)'}"
                style="transform-origin: 66px 66px; transform: scale(${scale.toFixed(3)})" />
              <text class="helper-timer-text" x="66" y="72" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="22" font-weight="600" fill="var(--text-primary)">${Math.ceil(state.remainingSec)} mp</text>
            </svg>
            <p class="helper-phase-text" aria-live="polite">${escapeXml(phaseLine)}</p>
          </div>

          <div class="helper-controls">
            ${!state.running
              ? `<button type="button" class="btn btn-primary" data-action="start">${escapeXml(controlsLabels.start)}</button>`
              : state.paused
                ? `<button type="button" class="btn btn-primary" data-action="resume">${escapeXml(controlsLabels.resume)}</button>`
                : `<button type="button" class="btn btn-secondary" data-action="pause">${escapeXml(controlsLabels.pause)}</button>`
            }
            <button type="button" class="btn btn-ghost" data-action="skip">${escapeXml(controlsLabels.skip)}</button>
          </div>
          ${openersHtml}
        `}
      </section>
    `;
  };

  const controller = createHelperRitualController({
    mode,
    profileId,
    durationSec: 30,
    onTick: (state) => render(state),
    onComplete: (state) => {
      render(state);
      onComplete?.(state);
    }
  });

  const handleClick = async (event) => {
    const modeBtn = event.target.closest('[data-mode]');
    if (modeBtn) {
      const next = modeBtn.getAttribute('data-mode');
      const st = controller.setMode(next);
      onModeChange?.(st.mode);
      return;
    }

    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    if (action === 'start') controller.start();
    if (action === 'pause') controller.pause();
    if (action === 'resume') controller.resume();
    if (action === 'skip') {
      const st = controller.skip();
      onSkip?.(st);
    }
    if (action === 'insert-opener') {
      const idx = Number(actionBtn.getAttribute('data-opener-index'));
      const openers = Array.isArray(kimondasLabels.openers) ? kimondasLabels.openers : KIMONDAS_OPENERS_HU;
      if (openers[idx]) onInsertOpener?.(openers[idx]);
    }
    if (action === 'copy-opener') {
      const idx = Number(actionBtn.getAttribute('data-opener-index'));
      const openers = Array.isArray(kimondasLabels.openers) ? kimondasLabels.openers : KIMONDAS_OPENERS_HU;
      if (openers[idx] && globalThis.navigator?.clipboard?.writeText) {
        try {
          await globalThis.navigator.clipboard.writeText(openers[idx]);
        } catch (_) {}
      }
    }
  };

  container.addEventListener('click', handleClick);
  render(controller.getState());

  return {
    controller,
    unmount() {
      container.removeEventListener('click', handleClick);
      controller.destroy();
    }
  };
}
