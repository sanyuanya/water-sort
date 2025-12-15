import type {
  Bottle,
  BottleId,
  ColorId,
  GameState,
  LevelSpec,
  Move,
} from "@/types/waterSort";

function getBottleById(bottles: Bottle[], id: BottleId) {
  return bottles.find((b) => b.id === id) ?? null;
}

export function createInitialState(level: LevelSpec): GameState {
  const bottles: Bottle[] = level.bottles.map((spec) => ({
    id: spec.id,
    capacity: spec.capacity ?? level.capacity,
    layers: [...spec.layers],
    locked: "locked" in spec ? spec.locked : undefined,
    frozenTurns: "frozenTurns" in spec ? spec.frozenTurns : undefined,
    oneWay: "oneWay" in spec ? spec.oneWay : undefined,
  }));

  return {
    levelId: level.id,
    bottles,
    steps: 0,
    status: checkWin(bottles) ? "won" : "playing",
    undoStack: [],
  };
}

export function getTopColor(bottle: Bottle): ColorId | null {
  return bottle.layers.length ? bottle.layers[bottle.layers.length - 1] : null;
}

export function getTopRunLength(bottle: Bottle) {
  const top = getTopColor(bottle);
  if (!top) return 0;

  let run = 0;
  for (let i = bottle.layers.length - 1; i >= 0; i -= 1) {
    if (bottle.layers[i] !== top) break;
    run += 1;
  }
  return run;
}

export function getFreeSpace(bottle: Bottle) {
  return Math.max(0, bottle.capacity - bottle.layers.length);
}

export function isBottleComplete(bottle: Bottle) {
  if (bottle.layers.length === 0) return true;
  if (bottle.layers.length !== bottle.capacity) return false;
  const first = bottle.layers[0];
  return bottle.layers.every((c) => c === first);
}

export function getPourBlockReason(from: Bottle, to: Bottle): string | null {
  if (from.id === to.id) return "不能倒回同一个瓶子";

  if (from.layers.length === 0) return "来源瓶是空的";
  if (to.layers.length >= to.capacity) return "目标瓶已满";

  // v1 占位：特殊瓶不做复杂逻辑，但要提前拦截，避免规则不一致
  if (from.locked) return "来源瓶被锁定（v1 占位）";
  if (to.locked) return "目标瓶被锁定（v1 占位）";

  // 待办(v2)：frozenTurns 应随回合减少，此处仅做阻止倒出/倒入的占位规则
  if (from.frozenTurns && from.frozenTurns > 0)
    return "来源瓶被冻结（v1 占位）";
  if (to.frozenTurns && to.frozenTurns > 0) return "目标瓶被冻结（v1 占位）";

  // 待办(v2)：oneWay 需明确语义；v1 先按直觉处理
  if (from.oneWay === "in") return "来源瓶只能进不能出（v1 占位）";
  if (to.oneWay === "out") return "目标瓶只能出不能进（v1 占位）";

  const fromTop = getTopColor(from);
  const toTop = getTopColor(to);
  if (!fromTop) return "来源瓶是空的";
  if (!toTop) return null;

  if (toTop !== fromTop) return "目标瓶顶部颜色不一致";
  return null;
}

export function canPour(from: Bottle, to: Bottle) {
  return getPourBlockReason(from, to) === null;
}

export function getPourAmount(from: Bottle, to: Bottle) {
  if (!canPour(from, to)) return 0;
  return Math.min(getTopRunLength(from), getFreeSpace(to));
}

export function applyPour(
  state: GameState,
  fromId: BottleId,
  toId: BottleId,
): GameState {
  const from = getBottleById(state.bottles, fromId);
  const to = getBottleById(state.bottles, toId);
  if (!from || !to) return state;

  const amount = getPourAmount(from, to);
  if (amount <= 0) return state;

  const moved = from.layers.slice(from.layers.length - amount);
  const nextBottles = state.bottles.map((b) => {
    if (b.id === fromId) {
      return { ...b, layers: b.layers.slice(0, b.layers.length - amount) };
    }
    if (b.id === toId) {
      return { ...b, layers: [...b.layers, ...moved] };
    }
    return b;
  });

  const nextSteps = state.steps + 1;
  const nextUndo = [
    ...state.undoStack,
    { bottles: state.bottles, steps: state.steps },
  ];

  return {
    ...state,
    bottles: nextBottles,
    steps: nextSteps,
    undoStack: nextUndo,
    status: checkWin(nextBottles) ? "won" : "playing",
  };
}

export function undo(state: GameState): GameState {
  if (state.undoStack.length === 0) return state;
  const last = state.undoStack[state.undoStack.length - 1];
  return {
    ...state,
    bottles: last.bottles,
    steps: last.steps,
    status: checkWin(last.bottles) ? "won" : "playing",
    undoStack: state.undoStack.slice(0, -1),
  };
}

export function checkWin(bottles: Bottle[]) {
  return bottles.every((b) => {
    if (b.layers.length === 0) return true;
    if (b.layers.length !== b.capacity) return false;
    const first = b.layers[0];
    return b.layers.every((c) => c === first);
  });
}

export function getLegalMoves(bottles: Bottle[]): Move[] {
  const moves: Move[] = [];
  for (const from of bottles) {
    for (const to of bottles) {
      if (from.id === to.id) continue;
      const amount = getPourAmount(from, to);
      if (amount <= 0) continue;
      const color = getTopColor(from);
      if (!color) continue;
      moves.push({ fromId: from.id, toId: to.id, amount, color });
    }
  }
  return moves;
}

function countTotalRuns(bottles: Bottle[]) {
  let runs = 0;
  for (const b of bottles) {
    let prev: ColorId | null = null;
    for (const c of b.layers) {
      if (c !== prev) runs += 1;
      prev = c;
    }
  }
  return runs;
}

function applyMoveToBottles(bottles: Bottle[], move: Move) {
  const from = getBottleById(bottles, move.fromId);
  const to = getBottleById(bottles, move.toId);
  if (!from || !to) return bottles;
  if (!canPour(from, to)) return bottles;

  const moved = from.layers.slice(from.layers.length - move.amount);
  return bottles.map((b) => {
    if (b.id === move.fromId) {
      return { ...b, layers: b.layers.slice(0, b.layers.length - move.amount) };
    }
    if (b.id === move.toId) {
      return { ...b, layers: [...b.layers, ...moved] };
    }
    return b;
  });
}

export function pickHintMove(bottles: Bottle[]): Move | null {
  const moves = getLegalMoves(bottles);
  if (moves.length === 0) return null;

  const beforeRuns = countTotalRuns(bottles);

  let best: Move | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (const move of moves) {
    const from = getBottleById(bottles, move.fromId);
    const to = getBottleById(bottles, move.toId);
    if (!from || !to) continue;

    const next = applyMoveToBottles(bottles, move);
    const afterRuns = countTotalRuns(next);

    const nextFrom = getBottleById(next, move.fromId);
    const nextTo = getBottleById(next, move.toId);
    if (!nextFrom || !nextTo) continue;

    const toRunBefore =
      getTopColor(to) === move.color ? getTopRunLength(to) : 0;
    const toRunAfter = getTopRunLength(nextTo);

    const completesTarget =
      isBottleComplete(nextTo) && nextTo.layers.length > 0;
    const emptiesSource = nextFrom.layers.length === 0;
    const poursOntoSameColor = to.layers.length > 0;
    const breaksCompleteBottle =
      isBottleComplete(from) && from.layers.length > 0;

    let score = 0;
    score += move.amount * 2;
    score += (toRunAfter - toRunBefore) * 20;
    score += (beforeRuns - afterRuns) * 10;
    if (poursOntoSameColor) score += 30;
    if (emptiesSource) score += 80;
    if (completesTarget) score += 1000;
    if (breaksCompleteBottle) score -= 600;

    if (score > bestScore) {
      bestScore = score;
      best = move;
    }
  }

  return best;
}
