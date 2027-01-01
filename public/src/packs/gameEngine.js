/**
 * Önismereti kvíz-, cél-, egyedi cél-, páros kihíváspakli-, társasjáték-, tudástár-
 * és 4-sablonos megjelenés-motor — MI - a lelki tükör v3.3 Prémium Kiadás
 * (0-PII, 0 Ft, build-mentes ES modul).
 */

export const SKIN_TEMPLATES = Object.freeze([
  { id: 'editorial', titleKey: 'templates.editorial.title', descKey: 'templates.editorial.desc' },
  { id: 'playful', titleKey: 'templates.playful.title', descKey: 'templates.playful.desc' },
  { id: 'bento', titleKey: 'templates.bento.title', descKey: 'templates.bento.desc' },
  { id: 'zen', titleKey: 'templates.zen.title', descKey: 'templates.zen.desc' }
]);

export const VALID_TEMPLATE_IDS = Object.freeze(SKIN_TEMPLATES.map((item) => item.id));

export function normalizeTemplateId(value) {
  return VALID_TEMPLATE_IDS.includes(value) ? value : 'editorial';
}

export const LEVELS = Object.freeze([
  { level: 1, minXp: 0, titleKey: 'play.levels.1' },
  { level: 2, minXp: 80, titleKey: 'play.levels.2' },
  { level: 3, minXp: 180, titleKey: 'play.levels.3' },
  { level: 4, minXp: 320, titleKey: 'play.levels.4' },
  { level: 5, minXp: 500, titleKey: 'play.levels.5' }
]);

export function getLevelProgress(rawXp) {
  const xp = Math.max(0, Math.floor(Number(rawXp) || 0));
  let current = LEVELS[0];
  let next = LEVELS[1] || null;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] || null;
    }
  }
  if (!next) {
    return {
      xp,
      level: current.level,
      titleKey: current.titleKey,
      nextLevelXp: current.minXp,
      percent: 100,
      xpToNext: 0
    };
  }
  const span = Math.max(1, next.minXp - current.minXp);
  const gained = xp - current.minXp;
  return {
    xp,
    level: current.level,
    titleKey: current.titleKey,
    nextLevelXp: next.minXp,
    percent: Math.min(100, Math.round((gained / span) * 100)),
    xpToNext: Math.max(0, next.minXp - xp)
  };
}

export const QUIZ_PACKS = Object.freeze([
  {
    id: 'love_language',
    category: 'connection',
    rewardXp: 25,
    questionXp: 15,
    titleKey: 'play.quizzes.love_language.title',
    descKey: 'play.quizzes.love_language.desc',
    questions: [
      { id: 'll_1', points: [15, 15, 15] },
      { id: 'll_2', points: [15, 15, 15] },
      { id: 'll_3', points: [15, 15, 15] },
      { id: 'll_4', points: [15, 15, 15] }
    ]
  },
  {
    id: 'comm_reflex',
    category: 'communication',
    rewardXp: 30,
    questionXp: 15,
    titleKey: 'play.quizzes.comm_reflex.title',
    descKey: 'play.quizzes.comm_reflex.desc',
    questions: [
      { id: 'cr_1', bestIndex: 1, points: [10, 20, 12] },
      { id: 'cr_2', bestIndex: 2, points: [10, 12, 20] },
      { id: 'cr_3', bestIndex: 0, points: [20, 12, 10] },
      { id: 'cr_4', bestIndex: 1, points: [12, 20, 10] }
    ]
  },
  {
    id: 'self_growth',
    category: 'self',
    rewardXp: 25,
    questionXp: 15,
    titleKey: 'play.quizzes.self_growth.title',
    descKey: 'play.quizzes.self_growth.desc',
    questions: [
      { id: 'sg_1', bestIndex: 0, points: [20, 12, 14] },
      { id: 'sg_2', bestIndex: 2, points: [12, 14, 20] },
      { id: 'sg_3', bestIndex: 1, points: [14, 20, 12] },
      { id: 'sg_4', bestIndex: 0, points: [20, 14, 12] }
    ]
  },
  {
    id: 'couple_sync',
    category: 'couple',
    rewardXp: 35,
    questionXp: 15,
    titleKey: 'play.quizzes.couple_sync.title',
    descKey: 'play.quizzes.couple_sync.desc',
    questions: [
      { id: 'cs_1', points: [15, 15, 15] },
      { id: 'cs_2', points: [15, 15, 15] },
      { id: 'cs_3', points: [15, 15, 15] },
      { id: 'cs_4', points: [15, 15, 15] }
    ]
  },
  {
    id: 'daily_rituals',
    category: 'couple',
    rewardXp: 30,
    questionXp: 15,
    titleKey: 'play.quizzes.daily_rituals.title',
    descKey: 'play.quizzes.daily_rituals.desc',
    questions: [
      { id: 'dr_1', points: [15, 15, 15] },
      { id: 'dr_2', points: [15, 15, 15] },
      { id: 'dr_3', points: [15, 15, 15] },
      { id: 'dr_4', points: [15, 15, 15] }
    ]
  },
  {
    id: 'trust_repair',
    category: 'communication',
    rewardXp: 35,
    questionXp: 15,
    titleKey: 'play.quizzes.trust_repair.title',
    descKey: 'play.quizzes.trust_repair.desc',
    questions: [
      { id: 'tr_1', bestIndex: 0, points: [20, 12, 12] },
      { id: 'tr_2', bestIndex: 1, points: [12, 20, 12] },
      { id: 'tr_3', bestIndex: 2, points: [12, 12, 20] },
      { id: 'tr_4', bestIndex: 0, points: [20, 14, 12] }
    ]
  }
]);

export const COUPLE_CHALLENGES = Object.freeze([
  { id: 'ch_1', xp: 20, category: 'connection' },
  { id: 'ch_2', xp: 20, category: 'communication' },
  { id: 'ch_3', xp: 25, category: 'play' },
  { id: 'ch_4', xp: 20, category: 'calm' },
  { id: 'ch_5', xp: 25, category: 'connection' },
  { id: 'ch_6', xp: 20, category: 'communication' },
  { id: 'ch_7', xp: 25, category: 'play' },
  { id: 'ch_8', xp: 20, category: 'calm' },
  { id: 'ch_9', xp: 25, category: 'connection' },
  { id: 'ch_10', xp: 20, category: 'communication' },
  { id: 'ch_11', xp: 25, category: 'play' },
  { id: 'ch_12', xp: 30, category: 'connection' }
]);

export const DAILY_GOALS = Object.freeze([
  { id: 'goal_first_quiz', xp: 30, autoTrigger: 'quiz', titleKey: 'play.goals.goal_first_quiz.title', descKey: 'play.goals.goal_first_quiz.desc' },
  { id: 'goal_board_turn', xp: 25, autoTrigger: 'board', titleKey: 'play.goals.goal_board_turn.title', descKey: 'play.goals.goal_board_turn.desc' },
  { id: 'goal_partner_appreciation', xp: 20, autoTrigger: 'manual', titleKey: 'play.goals.goal_partner_appreciation.title', descKey: 'play.goals.goal_partner_appreciation.desc' },
  { id: 'goal_30s_helper', xp: 20, autoTrigger: 'helper', titleKey: 'play.goals.goal_30s_helper.title', descKey: 'play.goals.goal_30s_helper.desc' },
  { id: 'goal_mirror_session', xp: 35, autoTrigger: 'room', titleKey: 'play.goals.goal_mirror_session.title', descKey: 'play.goals.goal_mirror_session.desc' },
  { id: 'goal_knowledge_card', xp: 15, autoTrigger: 'knowledge', titleKey: 'play.goals.goal_knowledge_card.title', descKey: 'play.goals.goal_knowledge_card.desc' }
]);

export const BOARD_TILES = Object.freeze([
  { index: 0, type: 'start', xp: 10, key: 't0' },
  { index: 1, type: 'question', xp: 15, key: 't1' },
  { index: 2, type: 'quiz', xp: 20, key: 't2' },
  { index: 3, type: 'challenge', xp: 20, key: 't3' },
  { index: 4, type: 'knowledge', xp: 15, key: 't4' },
  { index: 5, type: 'question', xp: 15, key: 't5' },
  { index: 6, type: 'bonus', xp: 30, key: 't6' },
  { index: 7, type: 'challenge', xp: 20, key: 't7' },
  { index: 8, type: 'quiz', xp: 20, key: 't8' },
  { index: 9, type: 'knowledge', xp: 15, key: 't9' },
  { index: 10, type: 'question', xp: 15, key: 't10' },
  { index: 11, type: 'challenge', xp: 25, key: 't11' },
  { index: 12, type: 'bonus', xp: 30, key: 't12' },
  { index: 13, type: 'quiz', xp: 20, key: 't13' },
  { index: 14, type: 'knowledge', xp: 15, key: 't14' },
  { index: 15, type: 'challenge', xp: 25, key: 't15' }
]);

export const KNOWLEDGE_CARDS = Object.freeze([
  { id: 'k_emk', category: 'communication', xp: 15 },
  { id: 'k_i_statement', category: 'communication', xp: 15 },
  { id: 'k_active_listening', category: 'communication', xp: 15 },
  { id: 'k_love_languages', category: 'connection', xp: 15 },
  { id: 'k_emotional_bank', category: 'connection', xp: 15 },
  { id: 'k_shared_vision', category: 'connection', xp: 15 },
  { id: 'k_attachment', category: 'self', xp: 15 },
  { id: 'k_boundaries', category: 'self', xp: 15 },
  { id: 'k_90sec_wave', category: 'calm', xp: 15 },
  { id: 'k_repair_attempt', category: 'calm', xp: 15 }
]);

export const KNOWLEDGE_CATEGORIES = Object.freeze(['all', 'communication', 'connection', 'self', 'calm']);

export const CUSTOM_GOAL_XP_OPTIONS = Object.freeze([20, 35, 50]);

export function createInitialGameState() {
  return {
    version: 2,
    xp: {
      partner_a: 0,
      partner_b: 0,
      coopBonus: 0
    },
    completedQuizzes: {
      partner_a: [],
      partner_b: []
    },
    completedGoals: {
      partner_a: [],
      partner_b: []
    },
    customGoals: [],
    completedChallenges: [],
    activeChallengeId: COUPLE_CHALLENGES[0].id,
    readKnowledge: [],
    board: {
      posA: 0,
      posB: 0,
      laps: 0,
      lastRoll: null,
      lastPlayer: 'partner_a',
      pendingTileIndex: null,
      pendingPlayer: null,
      turnsCompleted: 0
    }
  };
}

export function normalizeGameState(raw) {
  const base = createInitialGameState();
  if (!raw || typeof raw !== 'object') return base;
  const tileCount = BOARD_TILES.length;
  const clampPos = (v) => {
    const n = Math.floor(Number(v) || 0);
    return ((n % tileCount) + tileCount) % tileCount;
  };
  const validChallengeIds = new Set(COUPLE_CHALLENGES.map((c) => c.id));
  const cleanCustomGoals = Array.isArray(raw.customGoals)
    ? raw.customGoals
        .filter((g) => g && typeof g === 'object' && typeof g.id === 'string' && typeof g.title === 'string' && g.title.trim())
        .slice(0, 30)
        .map((g) => ({
          id: g.id,
          title: g.title.trim().slice(0, 120),
          xp: CUSTOM_GOAL_XP_OPTIONS.includes(Number(g.xp)) ? Number(g.xp) : 20,
          done: Boolean(g.done),
          createdBy: g.createdBy === 'partner_b' ? 'partner_b' : 'partner_a'
        }))
    : [];

  return {
    version: 2,
    xp: {
      partner_a: Math.max(0, Math.floor(Number(raw.xp?.partner_a) || 0)),
      partner_b: Math.max(0, Math.floor(Number(raw.xp?.partner_b) || 0)),
      coopBonus: Math.max(0, Math.floor(Number(raw.xp?.coopBonus) || 0))
    },
    completedQuizzes: {
      partner_a: Array.isArray(raw.completedQuizzes?.partner_a) ? [...new Set(raw.completedQuizzes.partner_a)] : [],
      partner_b: Array.isArray(raw.completedQuizzes?.partner_b) ? [...new Set(raw.completedQuizzes.partner_b)] : []
    },
    completedGoals: {
      partner_a: Array.isArray(raw.completedGoals?.partner_a) ? [...new Set(raw.completedGoals.partner_a)] : [],
      partner_b: Array.isArray(raw.completedGoals?.partner_b) ? [...new Set(raw.completedGoals.partner_b)] : []
    },
    customGoals: cleanCustomGoals,
    completedChallenges: Array.isArray(raw.completedChallenges)
      ? [...new Set(raw.completedChallenges.filter((id) => validChallengeIds.has(id)))]
      : [],
    activeChallengeId: validChallengeIds.has(raw.activeChallengeId)
      ? raw.activeChallengeId
      : COUPLE_CHALLENGES[0].id,
    readKnowledge: Array.isArray(raw.readKnowledge) ? [...new Set(raw.readKnowledge)] : [],
    board: {
      posA: clampPos(raw.board?.posA),
      posB: clampPos(raw.board?.posB),
      laps: Math.max(0, Math.floor(Number(raw.board?.laps) || 0)),
      lastRoll: raw.board?.lastRoll >= 1 && raw.board?.lastRoll <= 6 ? Math.floor(raw.board.lastRoll) : null,
      lastPlayer: raw.board?.lastPlayer === 'partner_b' ? 'partner_b' : 'partner_a',
      pendingTileIndex: Number.isInteger(raw.board?.pendingTileIndex) && raw.board.pendingTileIndex >= 0 && raw.board.pendingTileIndex < tileCount
        ? raw.board.pendingTileIndex
        : null,
      pendingPlayer: raw.board?.pendingPlayer === 'partner_a' || raw.board?.pendingPlayer === 'partner_b'
        ? raw.board.pendingPlayer
        : null,
      turnsCompleted: Math.max(0, Math.floor(Number(raw.board?.turnsCompleted) || 0))
    }
  };
}

export function getSharedCoupleXp(gameState) {
  const s = normalizeGameState(gameState);
  return s.xp.partner_a + s.xp.partner_b + s.xp.coopBonus;
}

export function getQuizById(quizId) {
  return QUIZ_PACKS.find((q) => q.id === quizId) || null;
}

export function scoreQuizAnswers(quizId, selectedIndices = []) {
  const quiz = getQuizById(quizId);
  if (!quiz) return { ok: false, error: 'UNKNOWN_QUIZ', earnedXp: 0 };
  let answerXp = 0;
  let bestMatches = 0;
  let hasBestKey = false;
  quiz.questions.forEach((q, idx) => {
    const choice = Number(selectedIndices[idx]);
    const pts = Array.isArray(q.points) && choice >= 0 && choice < q.points.length
      ? q.points[choice]
      : quiz.questionXp;
    answerXp += pts;
    if (typeof q.bestIndex === 'number') {
      hasBestKey = true;
      if (choice === q.bestIndex) bestMatches += 1;
    }
  });
  return {
    ok: true,
    quizId: quiz.id,
    answerXp,
    bonusXp: quiz.rewardXp,
    earnedXp: answerXp + quiz.rewardXp,
    bestMatches,
    hasBestKey,
    totalQuestions: quiz.questions.length
  };
}

export function applyQuizCompletion(gameState, profileId, quizId, selectedIndices = []) {
  const next = normalizeGameState(gameState);
  const pid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  const scored = scoreQuizAnswers(quizId, selectedIndices);
  if (!scored.ok) return { state: next, scored, newlyCompletedGoal: null };

  const alreadyDone = next.completedQuizzes[pid].includes(quizId);
  const awardedXp = alreadyDone ? Math.round(scored.earnedXp * 0.5) : scored.earnedXp;
  next.xp[pid] += awardedXp;
  if (quizId === 'couple_sync' || quizId === 'daily_rituals') {
    next.xp.coopBonus += 15;
  }
  if (!alreadyDone) {
    next.completedQuizzes[pid].push(quizId);
  }

  let newlyCompletedGoal = null;
  if (!next.completedGoals[pid].includes('goal_first_quiz')) {
    const goal = DAILY_GOALS.find((g) => g.id === 'goal_first_quiz');
    next.completedGoals[pid].push('goal_first_quiz');
    next.xp[pid] += goal ? goal.xp : 30;
    newlyCompletedGoal = 'goal_first_quiz';
  }

  return {
    state: next,
    scored: { ...scored, awardedXp, repeatRun: alreadyDone },
    newlyCompletedGoal
  };
}

export function rollDice(rng = Math.random) {
  const v = typeof rng === 'function' ? rng() : Math.random();
  const normalized = Number.isFinite(v) ? Math.abs(v) % 1 : 0;
  return Math.floor(normalized * 6) + 1;
}

export function applyBoardRoll(gameState, profileId, rng = Math.random) {
  const next = normalizeGameState(gameState);
  const pid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  const roll = rollDice(rng);
  const tileCount = BOARD_TILES.length;
  const prevPos = pid === 'partner_b' ? next.board.posB : next.board.posA;
  const rawTarget = prevPos + roll;
  const lapCompleted = rawTarget >= tileCount;
  const newPos = rawTarget % tileCount;

  if (pid === 'partner_b') {
    next.board.posB = newPos;
  } else {
    next.board.posA = newPos;
  }
  if (lapCompleted) {
    next.board.laps += 1;
    next.xp.coopBonus += 50;
  }
  next.board.lastRoll = roll;
  next.board.lastPlayer = pid;
  next.board.pendingTileIndex = newPos;
  next.board.pendingPlayer = pid;

  return {
    state: next,
    roll,
    prevPos,
    newPos,
    lapCompleted,
    tile: BOARD_TILES[newPos]
  };
}

export function completePendingBoardTile(gameState) {
  const next = normalizeGameState(gameState);
  if (next.board.pendingTileIndex === null) {
    return { state: next, awardedXp: 0, tile: null, newlyCompletedGoal: null };
  }
  const tile = BOARD_TILES[next.board.pendingTileIndex];
  const pid = next.board.pendingPlayer === 'partner_b' ? 'partner_b' : 'partner_a';
  const awardedXp = tile ? tile.xp : 15;
  next.xp[pid] += awardedXp;
  next.xp.coopBonus += 10;
  next.board.turnsCompleted += 1;
  next.board.pendingTileIndex = null;
  next.board.pendingPlayer = null;

  let newlyCompletedGoal = null;
  if (!next.completedGoals[pid].includes('goal_board_turn')) {
    const goal = DAILY_GOALS.find((g) => g.id === 'goal_board_turn');
    next.completedGoals[pid].push('goal_board_turn');
    next.xp[pid] += goal ? goal.xp : 25;
    newlyCompletedGoal = 'goal_board_turn';
  }

  return { state: next, awardedXp, tile, newlyCompletedGoal };
}

export function drawNextCoupleChallenge(gameState, rng = Math.random) {
  const next = normalizeGameState(gameState);
  const pool = COUPLE_CHALLENGES.filter((c) => c.id !== next.activeChallengeId);
  const uncompleted = pool.filter((c) => !next.completedChallenges.includes(c.id));
  const candidates = uncompleted.length > 0 ? uncompleted : pool;
  const r = typeof rng === 'function' ? Math.abs(Number(rng()) || 0) % 1 : Math.random();
  const picked = candidates[Math.floor(r * candidates.length)] || COUPLE_CHALLENGES[0];
  next.activeChallengeId = picked.id;
  return { state: next, challenge: picked };
}

export function completeActiveCoupleChallenge(gameState, profileId) {
  const next = normalizeGameState(gameState);
  const pid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  const ch = COUPLE_CHALLENGES.find((c) => c.id === next.activeChallengeId) || COUPLE_CHALLENGES[0];
  const firstTime = !next.completedChallenges.includes(ch.id);
  const awardedXp = firstTime ? ch.xp : Math.round(ch.xp * 0.5);
  if (firstTime) {
    next.completedChallenges.push(ch.id);
  }
  next.xp[pid] += awardedXp;
  next.xp.coopBonus += 10;
  return { state: next, challenge: ch, awardedXp, firstTime };
}

export function addCustomGoal(gameState, profileId, title, xp = 20) {
  const next = normalizeGameState(gameState);
  const cleanTitle = String(title || '').trim().slice(0, 120);
  if (!cleanTitle) {
    return { state: next, ok: false, error: 'EMPTY_TITLE', goal: null };
  }
  const safeXp = CUSTOM_GOAL_XP_OPTIONS.includes(Number(xp)) ? Number(xp) : 20;
  const pid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  const goal = {
    id: `cg_${Date.now().toString(36)}_${Math.floor(Math.random() * 10000).toString(36)}`,
    title: cleanTitle,
    xp: safeXp,
    done: false,
    createdBy: pid
  };
  next.customGoals = [goal, ...next.customGoals].slice(0, 30);
  return { state: next, ok: true, goal };
}

export function completeCustomGoal(gameState, profileId, customGoalId) {
  const next = normalizeGameState(gameState);
  const pid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  const target = next.customGoals.find((g) => g.id === customGoalId);
  if (!target || target.done) {
    return { state: next, completed: false, awardedXp: 0 };
  }
  target.done = true;
  next.xp[pid] += target.xp;
  next.xp.coopBonus += 10;
  return { state: next, completed: true, awardedXp: target.xp };
}

export function deleteCustomGoal(gameState, customGoalId) {
  const next = normalizeGameState(gameState);
  const before = next.customGoals.length;
  next.customGoals = next.customGoals.filter((g) => g.id !== customGoalId);
  return { state: next, deleted: next.customGoals.length < before };
}

export function completeGoal(gameState, profileId, goalId) {
  const next = normalizeGameState(gameState);
  const pid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  const goal = DAILY_GOALS.find((g) => g.id === goalId);
  if (!goal) return { state: next, awardedXp: 0, completed: false };
  if (next.completedGoals[pid].includes(goalId)) {
    return { state: next, awardedXp: 0, completed: false };
  }
  next.completedGoals[pid].push(goalId);
  next.xp[pid] += goal.xp;
  if (goalId === 'goal_partner_appreciation') {
    next.xp.coopBonus += 10;
  }
  return { state: next, awardedXp: goal.xp, completed: true };
}

export function markKnowledgeCardRead(gameState, profileId, cardId) {
  const next = normalizeGameState(gameState);
  const pid = profileId === 'partner_b' ? 'partner_b' : 'partner_a';
  const card = KNOWLEDGE_CARDS.find((c) => c.id === cardId);
  if (!card) return { state: next, awardedXp: 0, newlyRead: false };
  const newlyRead = !next.readKnowledge.includes(cardId);
  let awardedXp = 0;
  if (newlyRead) {
    next.readKnowledge.push(cardId);
    next.xp[pid] += card.xp;
    awardedXp = card.xp;
  }
  if (!next.completedGoals[pid].includes('goal_knowledge_card')) {
    const goal = DAILY_GOALS.find((g) => g.id === 'goal_knowledge_card');
    next.completedGoals[pid].push('goal_knowledge_card');
    next.xp[pid] += goal ? goal.xp : 15;
    awardedXp += goal ? goal.xp : 15;
  }
  return { state: next, awardedXp, newlyRead };
}
