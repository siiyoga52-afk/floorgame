import { loadCategories, shuffle } from './categories.js';

const PLAYER_TIME = 45;
const PASS_DURATION_MS = 3000;
const CORRECT_REVEAL_MS = 2000;

export function createInitialState() {
  return {
    phase: 'lobby',
    board: [],
    teams: {
      A: { name: 'Команда A', score: 0, players: [] },
      B: { name: 'Команда B', score: 0, players: [] },
    },
    lobbyPlayers: [],
    turn: 'A',
    selection: { cellIndex: null, challengerId: null, opponentId: null },
    swapSelection: [],
    duel: null,
    duelResult: null,
    winner: null,
  };
}

export function startGame(state) {
  const all = loadCategories();
  if (all.length < 25) {
    throw new Error(`Нужно минимум 25 категорий, есть ${all.length}`);
  }
  const picked = shuffle(all).slice(0, 25);
  state.board = picked.map((cat) => ({
    categoryId: cat.id,
    categoryName: cat.name,
    state: 'open',
    winner: null,
  }));
  state.phase = 'startChoice';
  state.turn = 'A';
  state.selection = { cellIndex: null, challengerId: null, opponentId: null };
  state.duel = null;
  state.duelResult = null;
  state.winner = null;
  state.teams.A.score = 0;
  state.teams.B.score = 0;
}

export function hostChooseFirstTeam(state, team) {
  if (state.phase !== 'startChoice') return { error: 'Не та фаза' };
  if (!['A', 'B'].includes(team)) return { error: 'Неверная команда' };
  state.turn = team;
  state.phase = 'choosing';
  return {};
}

function getCategoryItems(categoryId) {
  const all = loadCategories();
  const cat = all.find((c) => c.id === categoryId);
  if (!cat) return [];
  return cat.items.map((it) => {
    if (typeof it === 'string') {
      return { file: it, answer: it.replace(/\.[^.]+$/, ''), prompt: null };
    }
    return {
      file: it.file ?? null,
      prompt: it.prompt ?? null,
      answer: it.answer ?? (it.file ? it.file.replace(/\.[^.]+$/, '') : ''),
    };
  });
}

export function pickCell(state, index) {
  if (state.phase !== 'choosing') return { error: 'Сейчас нельзя выбрать клетку' };
  const cell = state.board[index];
  if (!cell || cell.state !== 'open') return { error: 'Клетка недоступна' };
  state.selection.cellIndex = index;
  state.phase = 'pickChallenger';
  return {};
}

export function pickChallenger(state, playerId) {
  if (state.phase !== 'pickChallenger') return { error: 'Не та фаза' };
  const team = state.teams[state.turn];
  const player = team.players.find((p) => p.id === playerId);
  if (!player) return { error: 'Игрок не в команде, которая выбирает' };
  state.selection.challengerId = playerId;
  state.phase = 'pickOpponent';
  return {};
}

export function pickOpponent(state, playerId) {
  if (state.phase !== 'pickOpponent') return { error: 'Не та фаза' };
  const otherTeam = state.turn === 'A' ? 'B' : 'A';
  const team = state.teams[otherTeam];
  const player = team.players.find((p) => p.id === playerId);
  if (!player) return { error: 'Игрок не из противоположной команды' };

  state.selection.opponentId = playerId;

  const cell = state.board[state.selection.cellIndex];
  const items = shuffle(getCategoryItems(cell.categoryId));
  const challenger = state.teams[state.turn].players.find(
    (p) => p.id === state.selection.challengerId
  );

  const firstTeam = otherTeam;

  state.duel = {
    categoryId: cell.categoryId,
    categoryName: cell.categoryName,
    players: {
      [state.turn]: { id: challenger.id, name: challenger.name },
      [otherTeam]: { id: player.id, name: player.name },
    },
    activeTeam: firstTeam,
    timeLeft: { A: PLAYER_TIME, B: PLAYER_TIME },
    passUntil: null,
    freezeUntil: null,
    paused: false,
    ready: true,
    countdownUntil: null,
    revealedAnswer: null,
    currentItem: null,
    history: [],
    queue: items,
    lastTickAt: Date.now(),
    cellIndex: state.selection.cellIndex,
  };
  state.phase = 'duel';
  return {};
}

export function startDuelCountdown(state) {
  if (state.phase !== 'duel' || !state.duel) return { error: 'Не дуэль' };
  const d = state.duel;
  if (!d.ready) return { error: 'Дуэль уже запущена' };
  d.ready = false;
  d.countdownUntil = Date.now() + 3000;
  d.currentItem = d.queue.shift() ?? null;
  d.lastTickAt = Date.now();
  return {};
}

export function tickDuel(state) {
  if (state.phase !== 'duel' || !state.duel) return;
  const d = state.duel;
  const now = Date.now();

  if (d.ready) return;

  if (d.countdownUntil) {
    if (now < d.countdownUntil) {
      d.lastTickAt = now;
      return;
    }
    d.countdownUntil = null;
    d.lastTickAt = now;
  }

  if (d.freezeUntil) {
    if (now >= d.freezeUntil) {
      d.freezeUntil = null;
      d.revealedAnswer = null;
      d.currentItem = d.queue.shift() ?? null;
      d.lastTickAt = now;
      if (!d.currentItem) finishDuel(state);
    } else {
      d.lastTickAt = now;
    }
    return;
  }

  const dt = (now - d.lastTickAt) / 1000;
  d.lastTickAt = now;
  if (dt <= 0) return;

  if (d.paused) return;

  d.timeLeft[d.activeTeam] = Math.max(0, d.timeLeft[d.activeTeam] - dt);

  if (d.passUntil && now >= d.passUntil) {
    d.passUntil = null;
    d.revealedAnswer = null;
    d.currentItem = d.queue.shift() ?? null;
    if (!d.currentItem) finishDuel(state);
    return;
  }

  if (d.timeLeft[d.activeTeam] <= 0) {
    finishDuel(state);
    return;
  }
  if (!d.currentItem && !d.passUntil) {
    finishDuel(state);
  }
}

export function hostCorrect(state) {
  if (state.phase !== 'duel' || !state.duel) return { error: 'Не дуэль' };
  const d = state.duel;
  if (d.ready) return { error: 'Дуэль не запущена' };
  if (d.countdownUntil) return { error: 'Идёт отсчёт' };
  if (d.paused) return { error: 'Пауза' };
  if (d.passUntil) return { error: 'Идёт пасс' };
  if (d.freezeUntil) return { error: 'Идёт показ ответа' };

  d.history.push({
    item: d.currentItem,
    timeLeft: { ...d.timeLeft },
    activeTeam: d.activeTeam,
  });

  d.revealedAnswer = d.currentItem?.answer ?? null;
  d.freezeUntil = Date.now() + CORRECT_REVEAL_MS;
  d.activeTeam = d.activeTeam === 'A' ? 'B' : 'A';
  return {};
}

export function hostPass(state) {
  if (state.phase !== 'duel' || !state.duel) return { error: 'Не дуэль' };
  const d = state.duel;
  if (d.ready) return { error: 'Дуэль не запущена' };
  if (d.countdownUntil) return { error: 'Идёт отсчёт' };
  if (d.paused) return { error: 'Пауза' };
  if (d.passUntil) return { error: 'Уже идёт пасс' };
  if (d.freezeUntil) return { error: 'Идёт показ ответа' };

  d.history.push({
    item: d.currentItem,
    timeLeft: { ...d.timeLeft },
    activeTeam: d.activeTeam,
  });

  d.revealedAnswer = d.currentItem?.answer ?? null;
  d.queue.shift();
  d.passUntil = Date.now() + PASS_DURATION_MS;
  d.currentItem = null;
  return {};
}

export function hostTogglePause(state) {
  if (state.phase !== 'duel' || !state.duel) return { error: 'Не дуэль' };
  const d = state.duel;
  d.paused = !d.paused;
  d.lastTickAt = Date.now();
  return {};
}

export function hostChangeTime(state, team, delta) {
  if (state.phase !== 'duel' || !state.duel) return { error: 'Не дуэль' };
  const d = state.duel;
  if (!['A', 'B'].includes(team)) return { error: 'Неверная команда' };
  const s = Math.max(1, Math.min(10, Math.abs(Number(delta) || 1)));
  const sign = Number(delta) < 0 ? -1 : 1;
  d.timeLeft[team] = Math.max(0, Math.min(PLAYER_TIME, d.timeLeft[team] + sign * s));
  return {};
}

export function hostUndoCard(state) {
  if (state.phase !== 'duel' || !state.duel) return { error: 'Не дуэль' };
  const d = state.duel;
  if (d.passUntil) return { error: 'Идёт пасс' };
  if (d.freezeUntil) return { error: 'Идёт показ ответа' };
  if (d.history.length === 0) return { error: 'Нет предыдущих картинок' };

  const prev = d.history.pop();
  if (d.currentItem) d.queue.unshift(d.currentItem);
  d.currentItem = prev.item;
  d.timeLeft = { ...prev.timeLeft };
  d.activeTeam = prev.activeTeam;
  d.revealedAnswer = null;
  d.lastTickAt = Date.now();
  return {};
}

export function hostSwapPlayers(state, playerIdA, playerIdB) {
  const players = state.teams;
  let foundA = null, foundB = null;
  let teamA = null, teamB = null;
  let idxA = -1, idxB = -1;

  for (const t of ['A', 'B']) {
    players[t].players.forEach((p, i) => {
      if (p.id === playerIdA) { foundA = p; teamA = t; idxA = i; }
      if (p.id === playerIdB) { foundB = p; teamB = t; idxB = i; }
    });
  }

  if (!foundA || !foundB) return { error: 'Игрок не найден' };
  if (teamA === teamB) return { error: 'Игроки должны быть из разных команд' };

  players[teamA].players[idxA] = foundB;
  players[teamB].players[idxB] = foundA;
  state.swapSelection = [];
  return {};
}

export function hostSetSwapSelection(state, ids) {
  if (!Array.isArray(ids)) return { error: 'Неверный формат' };
  state.swapSelection = ids.slice(0, 2);
  return {};
}

export function hostAssignPlayer(state, playerId, toTeam) {
  if (!state.lobbyPlayers) state.lobbyPlayers = [];
  const lobbyIdx = state.lobbyPlayers.findIndex((p) => p.id === playerId);
  if (lobbyIdx < 0) return { error: 'Игрок не в лобби' };
  const player = state.lobbyPlayers[lobbyIdx];

  let fromTeam = null, fromIdx = -1;
  for (const t of ['A', 'B']) {
    const idx = state.teams[t].players.findIndex((p) => p.id === playerId);
    if (idx >= 0) { fromTeam = t; fromIdx = idx; break; }
  }

  if (toTeam === 'lobby') {
    if (!fromTeam) return { error: 'Игрок уже в лобби' };
    state.teams[fromTeam].players.splice(fromIdx, 1);
    state.lobbyPlayers.push(player);
    return {};
  }

  if (!['A', 'B'].includes(toTeam)) return { error: 'Неверная команда' };
  if (state.teams[toTeam].players.length >= 3) return { error: 'В команде уже 3 игрока' };

  if (fromTeam) {
    state.teams[fromTeam].players.splice(fromIdx, 1);
  } else {
    state.lobbyPlayers.splice(lobbyIdx, 1);
  }
  state.teams[toTeam].players.push(player);
  return {};
}

export function hostRenamePlayer(state, playerId, newName) {
  const name = String(newName || '').trim().slice(0, 24);
  if (!name) return { error: 'Пустое имя' };
  for (const t of ['A', 'B']) {
    const p = state.teams[t].players.find((x) => x.id === playerId);
    if (p) { p.name = name; return {}; }
  }
  if (state.lobbyPlayers) {
    const p = state.lobbyPlayers.find((x) => x.id === playerId);
    if (p) { p.name = name; return {}; }
  }
  return { error: 'Игрок не найден' };
}

export function hostRenameTeam(state, team, newName) {
  if (!['A', 'B'].includes(team)) return { error: 'Неверная команда' };
  const name = String(newName || '').trim().slice(0, 32);
  if (!name) return { error: 'Пустое имя' };
  state.teams[team].name = name;
  return {};
}

export function hostResetDuel(state) {
  if (state.phase !== 'duel' || !state.duel) return { error: 'Не дуэль' };
  state.duel = null;
  state.duelResult = null;
  state.selection = { cellIndex: null, challengerId: null, opponentId: null };
  state.phase = 'choosing';
  return {};
}

export function hostClearDuelResult(state) {
  state.duelResult = null;
  if (state.phase === 'duelEnd') {
    if (state.board.every((c) => c.state === 'closed')) {
      state.phase = 'finished';
      state.winner = state.teams.A.score > state.teams.B.score ? 'A' : 'B';
    } else {
      state.phase = 'choosing';
    }
  }
  return {};
}

function finishDuel(state) {
  const d = state.duel;
  if (!d) return;
  const cell = state.board[d.cellIndex];

  let winner;
  if (d.timeLeft.A <= 0 && d.timeLeft.B <= 0) {
    winner = d.timeLeft.A >= d.timeLeft.B ? 'A' : 'B';
  } else if (d.timeLeft.A <= 0) {
    winner = 'B';
  } else if (d.timeLeft.B <= 0) {
    winner = 'A';
  } else {
    winner = d.timeLeft.A > d.timeLeft.B ? 'A'
      : d.timeLeft.B > d.timeLeft.A ? 'B'
      : 'A';
  }

  cell.state = 'closed';
  cell.winner = winner;
  state.teams[winner].score += 1;

  const winnerPlayer = d.players[winner];

  state.duelResult = {
    winnerTeam: winner,
    winnerName: winnerPlayer?.name ?? '—',
    categoryName: d.categoryName,
    categoryId: d.categoryId,
    players: d.players,
    timeLeft: { ...d.timeLeft },
    cellIndex: d.cellIndex,
  };

  state.turn = state.turn === 'A' ? 'B' : 'A';
  state.selection = { cellIndex: null, challengerId: null, opponentId: null };
  state.duel = null;
  state.phase = 'duelEnd';
}