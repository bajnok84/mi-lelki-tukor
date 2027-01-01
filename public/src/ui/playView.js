/**
 * Játékos Önfejlesztés, 6 Kvíz, 12 Kártyás Páros Kihíváspakli, Közös Út SVG Társasjáték,
 * Saját + Beépített Célok, 10 Kártyás Tudástár és 4-Sablonos Vizuális Skin Választó
 * MI - a lelki tükör v3.3 Prémium Kiadás (0-PII, 0 tiltott AI-klisé, build-mentes ES modul).
 */

import {
  SKIN_TEMPLATES,
  QUIZ_PACKS,
  COUPLE_CHALLENGES,
  DAILY_GOALS,
  BOARD_TILES,
  KNOWLEDGE_CARDS,
  KNOWLEDGE_CATEGORIES,
  CUSTOM_GOAL_XP_OPTIONS,
  getLevelProgress,
  getSharedCoupleXp,
  getQuizById,
  applyQuizCompletion,
  applyBoardRoll,
  completePendingBoardTile,
  drawNextCoupleChallenge,
  completeActiveCoupleChallenge,
  addCustomGoal,
  completeCustomGoal,
  deleteCustomGoal,
  completeGoal,
  markKnowledgeCardRead
} from '../packs/gameEngine.js';
import { getDictionary, t } from '../i18n/index.js';
import { renderCoupleBoardSvg, renderDiceSvg } from './gameBoardSvg.js';

function createTemplatePreviewWireframe(templateId) {
  const wrap = document.createElement('span');
  wrap.className = `tpl-mini tpl-mini-${templateId}`;
  wrap.setAttribute('aria-hidden', 'true');
  wrap.innerHTML = `
    <span class="tpl-mini-bar"></span>
    <span class="tpl-mini-grid">
      <span class="tpl-mini-box tpl-mini-hero"></span>
      <span class="tpl-mini-box"></span>
      <span class="tpl-mini-box"></span>
    </span>
  `;
  return wrap;
}

export function createPlayViewController({
  getSettings,
  getGameState,
  setGameState,
  onSelectTemplate,
  onSwitchProfile,
  onSelectProfile
}) {
  let activeSubTab = 'quizzes';
  let activeQuizId = null;
  let activeQuizStep = 0;
  let activeQuizAnswers = [];
  let lastQuizSummary = null;
  let activeKnowledgeCategory = 'all';
  let boardBannerMsg = '';
  let challengeFeedbackMsg = '';
  let selectedCustomXp = 20;
  let customGoalDraft = '';

  function getLang() {
    return getSettings()?.lang === 'en' ? 'en' : 'hu';
  }

  function getDict() {
    return getDictionary(getLang());
  }

  function getPartnerName(profileId) {
    const s = getSettings() || {};
    return profileId === 'partner_b'
      ? (s.nameB || 'Partner B')
      : (s.nameA || 'Partner A');
  }

  function renderTemplatePicker(hostEl) {
    if (!hostEl) return;
    const settings = getSettings() || {};
    const current = settings.template || 'editorial';
    const lang = getLang();
    hostEl.innerHTML = '';

    SKIN_TEMPLATES.forEach((tpl) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `template-card ${tpl.id === current ? 'is-selected' : ''}`;
      btn.setAttribute('data-template-choice', tpl.id);
      btn.setAttribute('aria-pressed', tpl.id === current ? 'true' : 'false');

      const preview = createTemplatePreviewWireframe(tpl.id);

      const title = document.createElement('strong');
      title.className = 'template-card-title';
      title.textContent = t(lang, tpl.titleKey);

      const desc = document.createElement('span');
      desc.className = 'template-card-desc';
      desc.textContent = t(lang, tpl.descKey);

      btn.append(preview, title, desc);
      btn.addEventListener('click', () => {
        if (typeof onSelectTemplate === 'function') {
          onSelectTemplate(tpl.id);
        }
      });
      hostEl.appendChild(btn);
    });
  }

  function renderXpSummary(hostEl) {
    if (!hostEl) return;
    const dict = getDict();
    const lang = getLang();
    const settings = getSettings() || {};
    const game = getGameState();
    const activePid = settings.activeProfile === 'partner_b' ? 'partner_b' : 'partner_a';
    const otherPid = activePid === 'partner_b' ? 'partner_a' : 'partner_b';

    const sharedXp = getSharedCoupleXp(game);
    const sharedLvl = getLevelProgress(sharedXp);
    const activeXp = game.xp[activePid] || 0;
    const otherXp = game.xp[otherPid] || 0;

    hostEl.innerHTML = '';

    const topRow = document.createElement('div');
    topRow.className = 'xp-header-row';
    const titleWrap = document.createElement('div');
    const titleEl = document.createElement('h3');
    titleEl.className = 'xp-level-title';
    titleEl.textContent = t(lang, sharedLvl.titleKey);
    const subEl = document.createElement('p');
    subEl.className = 'xp-subtitle';
    subEl.textContent = sharedLvl.xpToNext > 0
      ? `${dict.play.xpBar.coupleTitle}: ${sharedXp} XP (${dict.play.xpBar.nextLevel}: ${sharedLvl.xpToNext} XP)`
      : `${dict.play.xpBar.coupleTitle}: ${sharedXp} XP (${dict.play.xpBar.maxLevel})`;
    titleWrap.append(titleEl, subEl);

    const badge = document.createElement('span');
    badge.className = 'xp-pill-badge';
    badge.textContent = `${sharedXp} XP`;
    topRow.append(titleWrap, badge);

    const barTrack = document.createElement('div');
    barTrack.className = 'xp-progress-track';
    barTrack.setAttribute('role', 'progressbar');
    barTrack.setAttribute('aria-valuemin', '0');
    barTrack.setAttribute('aria-valuemax', '100');
    barTrack.setAttribute('aria-valuenow', String(sharedLvl.percent));
    const barFill = document.createElement('div');
    barFill.className = 'xp-progress-fill';
    barFill.style.width = `${sharedLvl.percent}%`;
    barTrack.appendChild(barFill);

    const partnerRow = document.createElement('div');
    partnerRow.className = 'xp-partners-row';

    const pillA = document.createElement('span');
    pillA.className = 'xp-partner-chip is-active';
    pillA.textContent = `${getPartnerName(activePid)}: ${activeXp} XP`;

    const pillB = document.createElement('span');
    pillB.className = 'xp-partner-chip';
    pillB.textContent = `${getPartnerName(otherPid)}: ${otherXp} XP`;

    partnerRow.append(pillA, pillB);
    hostEl.append(topRow, barTrack, partnerRow);
  }

  function renderQuizzesPane(hostEl) {
    const dict = getDict();
    const lang = getLang();
    const settings = getSettings() || {};
    const game = getGameState();
    const pid = settings.activeProfile === 'partner_b' ? 'partner_b' : 'partner_a';

    hostEl.innerHTML = '';

    if (activeQuizId) {
      const quiz = getQuizById(activeQuizId);
      if (!quiz) {
        activeQuizId = null;
        renderQuizzesPane(hostEl);
        return;
      }

      const panel = document.createElement('article');
      panel.className = 'surface-block quiz-runner';

      const topBar = document.createElement('div');
      topBar.className = 'session-topbar';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'btn btn-ghost btn-compact';
      backBtn.textContent = dict.play.quizUi.backBtn;
      backBtn.addEventListener('click', () => {
        activeQuizId = null;
        lastQuizSummary = null;
        render();
      });
      const stepBadge = document.createElement('span');
      stepBadge.className = 'session-progress';
      stepBadge.textContent = lastQuizSummary
        ? `${quiz.questions.length} / ${quiz.questions.length}`
        : `${activeQuizStep + 1} / ${quiz.questions.length}`;
      topBar.append(backBtn, stepBadge);

      const qTitle = document.createElement('h3');
      qTitle.textContent = t(lang, quiz.titleKey);
      panel.append(topBar, qTitle);

      if (lastQuizSummary) {
        const resBox = document.createElement('div');
        resBox.className = 'quiz-result-box';
        const h4 = document.createElement('h4');
        h4.textContent = `${dict.play.quizUi.resultTitle} (+${lastQuizSummary.awardedXp} XP)`;
        resBox.appendChild(h4);

        const insightsList = document.createElement('ul');
        insightsList.className = 'quiz-insights-list';
        quiz.questions.forEach((q, idx) => {
          const chosen = activeQuizAnswers[idx] ?? 0;
          const insightText = dict.play.quizzes[quiz.id]?.questions?.[q.id]?.insights?.[chosen] || '';
          if (insightText) {
            const li = document.createElement('li');
            li.textContent = insightText;
            insightsList.appendChild(li);
          }
        });
        resBox.appendChild(insightsList);

        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'btn btn-primary';
        doneBtn.textContent = dict.play.quizUi.backBtn;
        doneBtn.addEventListener('click', () => {
          activeQuizId = null;
          lastQuizSummary = null;
          render();
        });
        resBox.appendChild(doneBtn);
        panel.appendChild(resBox);
      } else {
        const qDef = quiz.questions[activeQuizStep];
        const qText = dict.play.quizzes[quiz.id]?.questions?.[qDef.id];
        const promptEl = document.createElement('p');
        promptEl.className = 'step-prompt';
        promptEl.textContent = qText?.prompt || '';
        panel.appendChild(promptEl);

        const optsWrap = document.createElement('div');
        optsWrap.className = 'quiz-options-list';
        const chosenIdx = activeQuizAnswers[activeQuizStep];

        (qText?.options || []).forEach((optText, optIdx) => {
          const optBtn = document.createElement('button');
          optBtn.type = 'button';
          optBtn.className = `quiz-option-btn ${chosenIdx === optIdx ? 'is-picked' : ''}`;
          optBtn.setAttribute('data-quiz-option', String(optIdx));
          optBtn.textContent = optText;
          optBtn.addEventListener('click', () => {
            activeQuizAnswers[activeQuizStep] = optIdx;
            render();
          });
          optsWrap.appendChild(optBtn);
        });
        panel.appendChild(optsWrap);

        if (typeof chosenIdx === 'number') {
          const insightBox = document.createElement('div');
          insightBox.className = 'quiz-live-insight';
          const lbl = document.createElement('strong');
          lbl.textContent = `${dict.play.quizUi.insightLabel}: `;
          const span = document.createElement('span');
          span.textContent = qText?.insights?.[chosenIdx] || '';
          insightBox.append(lbl, span);
          panel.appendChild(insightBox);

          const navRow = document.createElement('div');
          navRow.className = 'step-nav';
          const nextBtn = document.createElement('button');
          nextBtn.type = 'button';
          nextBtn.className = 'btn btn-primary';
          const isLast = activeQuizStep === quiz.questions.length - 1;
          nextBtn.textContent = isLast ? dict.play.quizUi.finishBtn : dict.rooms.nextStep;
          nextBtn.addEventListener('click', () => {
            if (!isLast) {
              activeQuizStep += 1;
              render();
              return;
            }
            const outcome = applyQuizCompletion(getGameState(), pid, quiz.id, activeQuizAnswers);
            setGameState(outcome.state);
            lastQuizSummary = outcome.scored;
            render();
          });
          navRow.appendChild(nextBtn);
          panel.appendChild(navRow);
        }
      }

      hostEl.appendChild(panel);
      return;
    }

    const grid = document.createElement('div');
    grid.className = 'play-cards-grid';
    QUIZ_PACKS.forEach((quiz) => {
      const done = game.completedQuizzes[pid].includes(quiz.id);
      const card = document.createElement('article');
      card.className = `play-card ${done ? 'is-completed' : ''}`;

      const head = document.createElement('div');
      head.className = 'room-entry-head';
      const title = document.createElement('h3');
      title.textContent = t(lang, quiz.titleKey);
      const badge = document.createElement('span');
      badge.className = `play-badge ${done ? 'is-done' : ''}`;
      badge.textContent = done
        ? dict.play.quizUi.completedBadge
        : `+${quiz.rewardXp + quiz.questions.length * quiz.questionXp} XP`;
      head.append(title, badge);

      const desc = document.createElement('p');
      desc.className = 'room-entry-desc';
      desc.textContent = t(lang, quiz.descKey);

      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'btn btn-primary';
      startBtn.setAttribute('data-start-quiz', quiz.id);
      startBtn.textContent = done ? dict.play.quizUi.replayBtn : dict.play.quizUi.startBtn;
      startBtn.addEventListener('click', () => {
        activeQuizId = quiz.id;
        activeQuizStep = 0;
        activeQuizAnswers = [];
        lastQuizSummary = null;
        render();
      });

      card.append(head, desc, startBtn);
      grid.appendChild(card);
    });
    hostEl.appendChild(grid);
  }

  function renderBoardPane(hostEl) {
    const dict = getDict();
    const settings = getSettings() || {};
    const game = getGameState();
    const activePid = settings.activeProfile === 'partner_b' ? 'partner_b' : 'partner_a';

    hostEl.innerHTML = '';

    const card = document.createElement('article');
    card.className = 'surface-block board-shell';

    const title = document.createElement('h3');
    title.textContent = dict.play.boardUi.title;
    const sub = document.createElement('p');
    sub.className = 'section-lead';
    sub.textContent = dict.play.boardUi.subtitle;

    const playerSwitch = document.createElement('div');
    playerSwitch.className = 'player-segment-row';
    playerSwitch.setAttribute('role', 'group');
    playerSwitch.setAttribute('aria-label', dict.play.boardUi.switchPlayerHint);

    ['partner_a', 'partner_b'].forEach((pid) => {
      const pBtn = document.createElement('button');
      pBtn.type = 'button';
      pBtn.className = `chip-btn ${activePid === pid ? 'is-active' : ''}`;
      pBtn.setAttribute('data-board-player', pid);
      pBtn.textContent = getPartnerName(pid);
      pBtn.addEventListener('click', () => {
        if (pid === activePid) return;
        if (typeof onSelectProfile === 'function') {
          onSelectProfile(pid);
        } else if (typeof onSwitchProfile === 'function') {
          onSwitchProfile();
        }
      });
      playerSwitch.appendChild(pBtn);
    });

    const statsRow = document.createElement('div');
    statsRow.className = 'board-stats-row';
    const statLaps = document.createElement('span');
    statLaps.className = 'board-stat-chip';
    statLaps.textContent = `${dict.play.boardUi.lapLabel}: ${game.board.laps}`;

    const statTurns = document.createElement('span');
    statTurns.className = 'board-stat-chip';
    statTurns.textContent = `${dict.play.boardUi.turnsLabel}: ${game.board.turnsCompleted}`;

    statsRow.append(playerSwitch, statLaps, statTurns);

    const svgHost = document.createElement('div');
    svgHost.className = 'svg-host board-svg-host';
    svgHost.innerHTML = renderCoupleBoardSvg({
      posA: game.board.posA,
      posB: game.board.posB,
      activeProfile: activePid,
      nameA: getPartnerName('partner_a'),
      nameB: getPartnerName('partner_b'),
      tiles: BOARD_TILES,
      centerTitle: dict.play.tabs.board,
      centerSubtitle: game.board.lastRoll
        ? `${dict.play.boardUi.lastRollLabel}: ${game.board.lastRoll}`
        : '1–6'
    });

    const controls = document.createElement('div');
    controls.className = 'board-controls-row';

    const diceWrap = document.createElement('div');
    diceWrap.className = 'board-dice-wrap';
    diceWrap.innerHTML = renderDiceSvg(game.board.lastRoll || 6);

    const rollBtn = document.createElement('button');
    rollBtn.type = 'button';
    rollBtn.className = 'btn btn-primary board-roll-cta';
    rollBtn.id = 'board-roll-btn';
    rollBtn.disabled = game.board.pendingTileIndex !== null;
    rollBtn.textContent = `${dict.play.boardUi.rollBtn} (${getPartnerName(activePid)})`;
    rollBtn.addEventListener('click', () => {
      const outcome = applyBoardRoll(getGameState(), activePid);
      setGameState(outcome.state);
      boardBannerMsg = outcome.lapCompleted ? dict.play.boardUi.lapBonusMsg : '';
      render();
    });
    controls.append(diceWrap, rollBtn);

    card.append(title, sub, statsRow, svgHost, controls);

    if (boardBannerMsg) {
      const banner = document.createElement('p');
      banner.className = 'status-feedback board-lap-banner';
      banner.textContent = boardBannerMsg;
      card.appendChild(banner);
    }

    const shownTileIdx = game.board.pendingTileIndex !== null
      ? game.board.pendingTileIndex
      : (activePid === 'partner_b' ? game.board.posB : game.board.posA);
    const tileDef = BOARD_TILES[shownTileIdx] || BOARD_TILES[0];
    const tileCopy = dict.play.boardUi.tiles[tileDef.key] || { title: '', body: '' };
    const typeLabel = dict.play.boardUi.tileTypes[tileDef.type] || '';

    const taskCard = document.createElement('div');
    taskCard.className = 'board-task-card';
    const taskMeta = document.createElement('span');
    taskMeta.className = 'play-badge';
    taskMeta.textContent = `${shownTileIdx + 1}. ${typeLabel} (+${tileDef.xp} XP)`;
    const taskTitle = document.createElement('h4');
    taskTitle.textContent = tileCopy.title;
    const taskBody = document.createElement('p');
    taskBody.textContent = tileCopy.body;
    taskCard.append(taskMeta, taskTitle, taskBody);

    if (game.board.pendingTileIndex !== null) {
      const claimBtn = document.createElement('button');
      claimBtn.type = 'button';
      claimBtn.className = 'btn btn-primary';
      claimBtn.id = 'board-complete-turn-btn';
      claimBtn.textContent = dict.play.boardUi.completeTurnBtn;
      claimBtn.addEventListener('click', () => {
        const res = completePendingBoardTile(getGameState());
        setGameState(res.state);
        boardBannerMsg = '';
        render();
      });
      taskCard.appendChild(claimBtn);
    }

    card.appendChild(taskCard);
    hostEl.appendChild(card);

    // Mai Páros Kihívás-kártya pakli (12 kártya)
    const activeChallenge = COUPLE_CHALLENGES.find((c) => c.id === game.activeChallengeId) || COUPLE_CHALLENGES[0];
    const chCopy = dict.play.challenges.cards[activeChallenge.id] || { title: '', body: '' };
    const chDone = game.completedChallenges.includes(activeChallenge.id);

    const chCard = document.createElement('article');
    chCard.className = 'surface-block challenge-deck-card';

    const chHead = document.createElement('div');
    chHead.className = 'room-entry-head';
    const chTitle = document.createElement('h3');
    chTitle.textContent = dict.play.challenges.heading;
    const chCount = document.createElement('span');
    chCount.className = 'play-badge is-done';
    chCount.textContent = `${game.completedChallenges.length} / ${COUPLE_CHALLENGES.length}`;
    chHead.append(chTitle, chCount);

    const chSub = document.createElement('p');
    chSub.className = 'section-lead';
    chSub.textContent = dict.play.challenges.subtitle;

    const chInner = document.createElement('div');
    chInner.className = 'challenge-active-box';
    const chBadge = document.createElement('span');
    chBadge.className = `play-badge ${chDone ? 'is-done' : ''}`;
    chBadge.textContent = chDone ? dict.play.goalsUi.doneBadge : `+${activeChallenge.xp} XP`;
    const chCardTitle = document.createElement('h4');
    chCardTitle.textContent = chCopy.title;
    const chCardBody = document.createElement('p');
    chCardBody.textContent = chCopy.body;
    chInner.append(chBadge, chCardTitle, chCardBody);

    const chActions = document.createElement('div');
    chActions.className = 'challenge-actions-row';

    const completeChBtn = document.createElement('button');
    completeChBtn.type = 'button';
    completeChBtn.className = 'btn btn-primary';
    completeChBtn.id = 'challenge-complete-btn';
    completeChBtn.textContent = `${dict.play.challenges.completeBtn} (+${activeChallenge.xp} XP)`;
    completeChBtn.addEventListener('click', () => {
      const res = completeActiveCoupleChallenge(getGameState(), activePid);
      setGameState(res.state);
      challengeFeedbackMsg = `+${res.awardedXp} XP (+10 XP)`;
      render();
    });

    const drawChBtn = document.createElement('button');
    drawChBtn.type = 'button';
    drawChBtn.className = 'btn btn-secondary';
    drawChBtn.id = 'challenge-draw-btn';
    drawChBtn.textContent = dict.play.challenges.drawBtn;
    drawChBtn.addEventListener('click', () => {
      const res = drawNextCoupleChallenge(getGameState());
      setGameState(res.state);
      challengeFeedbackMsg = '';
      render();
    });

    chActions.append(completeChBtn, drawChBtn);
    chCard.append(chHead, chSub, chInner, chActions);
    if (challengeFeedbackMsg) {
      const fb = document.createElement('p');
      fb.className = 'status-feedback board-lap-banner';
      fb.textContent = challengeFeedbackMsg;
      chCard.appendChild(fb);
    }
    hostEl.appendChild(chCard);
  }

  function renderGoalsPane(hostEl) {
    const dict = getDict();
    const lang = getLang();
    const settings = getSettings() || {};
    const game = getGameState();
    const pid = settings.activeProfile === 'partner_b' ? 'partner_b' : 'partner_a';
    const doneSet = new Set(game.completedGoals[pid] || []);

    hostEl.innerHTML = '';

    // 1. Saját, kézzel hozzáadható közös és egyéni célok
    const customBox = document.createElement('article');
    customBox.className = 'surface-block custom-goals-card';

    const cgTitle = document.createElement('h3');
    cgTitle.textContent = dict.play.customGoalsUi.heading;
    const cgSub = document.createElement('p');
    cgSub.className = 'section-lead';
    cgSub.textContent = dict.play.customGoalsUi.subtitle;

    const form = document.createElement('form');
    form.className = 'custom-goal-form';
    form.id = 'custom-goal-form';

    const input = document.createElement('input');
    input.type = 'text';
    input.id = 'custom-goal-input';
    input.maxLength = 120;
    input.value = customGoalDraft;
    input.placeholder = dict.play.customGoalsUi.placeholder;
    input.setAttribute('aria-label', dict.play.customGoalsUi.heading);
    input.addEventListener('input', () => {
      customGoalDraft = input.value;
    });

    const formFooter = document.createElement('div');
    formFooter.className = 'custom-goal-controls';

    const xpGroup = document.createElement('div');
    xpGroup.className = 'custom-xp-chips';
    xpGroup.setAttribute('role', 'group');
    xpGroup.setAttribute('aria-label', dict.play.customGoalsUi.xpLabel);

    CUSTOM_GOAL_XP_OPTIONS.forEach((xpVal) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `chip-btn ${selectedCustomXp === xpVal ? 'is-active' : ''}`;
      chip.textContent = `+${xpVal} XP`;
      chip.addEventListener('click', () => {
        selectedCustomXp = xpVal;
        render();
      });
      xpGroup.appendChild(chip);
    });

    const addBtn = document.createElement('button');
    addBtn.type = 'submit';
    addBtn.className = 'btn btn-primary';
    addBtn.id = 'custom-goal-add-btn';
    addBtn.textContent = dict.play.customGoalsUi.addBtn;

    formFooter.append(xpGroup, addBtn);
    form.append(input, formFooter);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = addCustomGoal(getGameState(), pid, input.value, selectedCustomXp);
      if (res.ok) {
        customGoalDraft = '';
        setGameState(res.state);
        render();
      }
    });

    customBox.append(cgTitle, cgSub, form);

    const customList = document.createElement('div');
    customList.className = 'custom-goals-list';
    if (game.customGoals.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'status-feedback';
      empty.textContent = dict.play.customGoalsUi.emptyText;
      customList.appendChild(empty);
    } else {
      game.customGoals.forEach((cg) => {
        const row = document.createElement('div');
        row.className = `custom-goal-row ${cg.done ? 'is-completed' : ''}`;

        const info = document.createElement('div');
        info.className = 'custom-goal-info';
        const nameEl = document.createElement('strong');
        nameEl.textContent = cg.title;
        const badge = document.createElement('span');
        badge.className = `play-badge ${cg.done ? 'is-done' : ''}`;
        badge.textContent = cg.done ? dict.play.customGoalsUi.doneBadge : `+${cg.xp} XP`;
        info.append(nameEl, badge);

        const acts = document.createElement('div');
        acts.className = 'custom-goal-actions';
        if (!cg.done) {
          const okBtn = document.createElement('button');
          okBtn.type = 'button';
          okBtn.className = 'btn btn-secondary btn-compact';
          okBtn.setAttribute('data-complete-custom-goal', cg.id);
          okBtn.textContent = dict.play.goalsUi.markDoneBtn;
          okBtn.addEventListener('click', () => {
            const r = completeCustomGoal(getGameState(), pid, cg.id);
            setGameState(r.state);
            render();
          });
          acts.appendChild(okBtn);
        }
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-ghost btn-compact';
        delBtn.setAttribute('data-delete-custom-goal', cg.id);
        delBtn.textContent = dict.play.customGoalsUi.deleteBtn;
        delBtn.addEventListener('click', () => {
          const r = deleteCustomGoal(getGameState(), cg.id);
          setGameState(r.state);
          render();
        });
        acts.appendChild(delBtn);

        row.append(info, acts);
        customList.appendChild(row);
      });
    }
    customBox.appendChild(customList);
    hostEl.appendChild(customBox);

    // 2. Beépített célok és küldetések
    const header = document.createElement('article');
    header.className = 'surface-block';
    const h3 = document.createElement('h3');
    h3.textContent = `${dict.play.goalsUi.title} (${doneSet.size} / ${DAILY_GOALS.length})`;
    const p = document.createElement('p');
    p.className = 'section-lead';
    p.textContent = dict.play.goalsUi.subtitle;
    header.append(h3, p);
    hostEl.appendChild(header);

    const list = document.createElement('div');
    list.className = 'play-cards-grid';
    DAILY_GOALS.forEach((goal) => {
      const isDone = doneSet.has(goal.id);
      const card = document.createElement('article');
      card.className = `play-card goal-card ${isDone ? 'is-completed' : ''}`;

      const head = document.createElement('div');
      head.className = 'room-entry-head';
      const title = document.createElement('h4');
      title.textContent = t(lang, goal.titleKey);
      const badge = document.createElement('span');
      badge.className = `play-badge ${isDone ? 'is-done' : ''}`;
      badge.textContent = isDone ? dict.play.goalsUi.doneBadge : `+${goal.xp} XP`;
      head.append(title, badge);

      const desc = document.createElement('p');
      desc.className = 'room-entry-desc';
      desc.textContent = t(lang, goal.descKey);

      card.append(head, desc);

      if (!isDone) {
        const doneBtn = document.createElement('button');
        doneBtn.type = 'button';
        doneBtn.className = 'btn btn-secondary';
        doneBtn.setAttribute('data-complete-goal', goal.id);
        doneBtn.textContent = `${dict.play.goalsUi.markDoneBtn} (+${goal.xp} XP)`;
        doneBtn.addEventListener('click', () => {
          const outcome = completeGoal(getGameState(), pid, goal.id);
          setGameState(outcome.state);
          render();
        });
        card.appendChild(doneBtn);
      }

      list.appendChild(card);
    });
    hostEl.appendChild(list);
  }

  function renderKnowledgePane(hostEl) {
    const dict = getDict();
    const settings = getSettings() || {};
    const game = getGameState();
    const pid = settings.activeProfile === 'partner_b' ? 'partner_b' : 'partner_a';
    const readSet = new Set(game.readKnowledge || []);

    hostEl.innerHTML = '';

    const headBlock = document.createElement('article');
    headBlock.className = 'surface-block';
    const h3 = document.createElement('h3');
    h3.textContent = `${dict.play.knowledgeUi.title} (${readSet.size} / ${KNOWLEDGE_CARDS.length})`;
    const p = document.createElement('p');
    p.className = 'section-lead';
    p.textContent = dict.play.knowledgeUi.subtitle;

    const filterRow = document.createElement('div');
    filterRow.className = 'knowledge-filter-row';
    filterRow.setAttribute('role', 'group');
    KNOWLEDGE_CATEGORIES.forEach((cat) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `chip-btn ${activeKnowledgeCategory === cat ? 'is-active' : ''}`;
      chip.textContent = dict.play.knowledgeUi.categories[cat] || cat;
      chip.addEventListener('click', () => {
        activeKnowledgeCategory = cat;
        render();
      });
      filterRow.appendChild(chip);
    });

    headBlock.append(h3, p, filterRow);
    hostEl.appendChild(headBlock);

    const grid = document.createElement('div');
    grid.className = 'play-cards-grid';
    KNOWLEDGE_CARDS
      .filter((c) => activeKnowledgeCategory === 'all' || c.category === activeKnowledgeCategory)
      .forEach((cardDef) => {
        const copy = dict.play.knowledge[cardDef.id];
        if (!copy) return;
        const isRead = readSet.has(cardDef.id);

        const card = document.createElement('article');
        card.className = `play-card knowledge-card ${isRead ? 'is-completed' : ''}`;

        const top = document.createElement('div');
        top.className = 'room-entry-head';
        const title = document.createElement('h4');
        title.textContent = copy.title;
        const badge = document.createElement('span');
        badge.className = `play-badge ${isRead ? 'is-done' : ''}`;
        badge.textContent = isRead
          ? dict.play.knowledgeUi.readBadge
          : (dict.play.knowledgeUi.categories[cardDef.category] || '');
        top.append(title, badge);

        const summary = document.createElement('p');
        summary.className = 'room-entry-desc';
        summary.textContent = copy.summary;

        const stepsTitle = document.createElement('strong');
        stepsTitle.className = 'knowledge-steps-heading';
        stepsTitle.textContent = dict.play.knowledgeUi.stepsHeading;

        const ol = document.createElement('ol');
        ol.className = 'knowledge-steps-list';
        (copy.steps || []).forEach((st) => {
          const li = document.createElement('li');
          li.textContent = st;
          ol.appendChild(li);
        });

        card.append(top, summary, stepsTitle, ol);

        if (!isRead) {
          const readBtn = document.createElement('button');
          readBtn.type = 'button';
          readBtn.className = 'btn btn-secondary';
          readBtn.setAttribute('data-read-knowledge', cardDef.id);
          readBtn.textContent = dict.play.knowledgeUi.readBtn;
          readBtn.addEventListener('click', () => {
            const outcome = markKnowledgeCardRead(getGameState(), pid, cardDef.id);
            setGameState(outcome.state);
            render();
          });
          card.appendChild(readBtn);
        }

        grid.appendChild(card);
      });

    hostEl.appendChild(grid);
  }

  function render() {
    const dict = getDict();
    const headingEl = document.getElementById('play-heading');
    const leadEl = document.getElementById('play-lead');
    if (headingEl) headingEl.textContent = dict.play.heading;
    if (leadEl) leadEl.textContent = dict.play.lead;

    const tplTitleEl = document.getElementById('play-template-heading');
    if (tplTitleEl) tplTitleEl.textContent = dict.templates.sectionTitle;

    renderXpSummary(document.getElementById('play-xp-summary'));
    renderTemplatePicker(document.getElementById('play-template-picker'));
    renderTemplatePicker(document.getElementById('settings-template-picker'));

    const subTabsHost = document.getElementById('play-subtabs');
    if (subTabsHost) {
      subTabsHost.innerHTML = '';
      ['quizzes', 'board', 'goals', 'knowledge'].forEach((tabId) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `play-subtab-btn ${activeSubTab === tabId ? 'is-active' : ''}`;
        btn.setAttribute('data-play-subtab', tabId);
        btn.textContent = dict.play.tabs[tabId];
        btn.addEventListener('click', () => {
          activeSubTab = tabId;
          render();
        });
        subTabsHost.appendChild(btn);
      });
    }

    const contentHost = document.getElementById('play-content-host');
    if (!contentHost) return;
    if (activeSubTab === 'quizzes') renderQuizzesPane(contentHost);
    else if (activeSubTab === 'board') renderBoardPane(contentHost);
    else if (activeSubTab === 'goals') renderGoalsPane(contentHost);
    else renderKnowledgePane(contentHost);
  }

  return {
    render,
    setSubTab(tabId) {
      if (['quizzes', 'board', 'goals', 'knowledge'].includes(tabId)) {
        activeSubTab = tabId;
        render();
      }
    }
  };
}
