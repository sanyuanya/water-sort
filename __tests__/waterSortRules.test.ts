import { describe, expect, it } from "vitest";
import {
  applyPour,
  canPour,
  checkWin,
  createInitialState,
  getLegalMoves,
  getPourAmount,
  pickHintMove,
  undo,
} from "@/lib/waterSortRules";
import type { Bottle, GameState } from "@/types/waterSort";

describe("waterSortRules", () => {
  it("canPour：来源为空时不可倒", () => {
    const from: Bottle = { id: "a", capacity: 4, layers: [] };
    const to: Bottle = { id: "b", capacity: 4, layers: [] };
    expect(canPour(from, to)).toBe(false);
  });

  it("canPour：目标满时不可倒", () => {
    const from: Bottle = { id: "a", capacity: 4, layers: ["red"] };
    const to: Bottle = {
      id: "b",
      capacity: 4,
      layers: ["blue", "blue", "blue", "blue"],
    };
    expect(canPour(from, to)).toBe(false);
  });

  it("canPour：目标为空时可倒", () => {
    const from: Bottle = { id: "a", capacity: 4, layers: ["red"] };
    const to: Bottle = { id: "b", capacity: 4, layers: [] };
    expect(canPour(from, to)).toBe(true);
  });

  it("canPour：目标顶部异色时不可倒", () => {
    const from: Bottle = { id: "a", capacity: 4, layers: ["red"] };
    const to: Bottle = { id: "b", capacity: 4, layers: ["blue"] };
    expect(canPour(from, to)).toBe(false);
  });

  it("getPourAmount：按顶部连续同色段与空位取 min", () => {
    const from: Bottle = {
      id: "a",
      capacity: 4,
      layers: ["red", "blue", "blue", "blue"],
    };
    const to: Bottle = { id: "b", capacity: 4, layers: ["blue"] };
    expect(getPourAmount(from, to)).toBe(3);
  });

  it("applyPour：转移 layers + steps+1 + undo 入栈", () => {
    const state: GameState = {
      levelId: "1",
      steps: 0,
      status: "playing",
      undoStack: [],
      bottles: [
        { id: "a", capacity: 4, layers: ["red", "blue", "blue"] },
        { id: "b", capacity: 4, layers: ["blue"] },
        { id: "c", capacity: 4, layers: [] },
      ],
    };

    const next = applyPour(state, "a", "b");
    expect(next.steps).toBe(1);
    expect(next.undoStack.length).toBe(1);
    expect(next.bottles.find((x) => x.id === "a")?.layers).toEqual(["red"]);
    expect(next.bottles.find((x) => x.id === "b")?.layers).toEqual([
      "blue",
      "blue",
      "blue",
    ]);
  });

  it("undo：可回退到上一步", () => {
    const state: GameState = {
      levelId: "1",
      steps: 0,
      status: "playing",
      undoStack: [],
      bottles: [
        { id: "a", capacity: 4, layers: ["red", "blue", "blue"] },
        { id: "b", capacity: 4, layers: ["blue"] },
      ],
    };

    const next = applyPour(state, "a", "b");
    const back = undo(next);
    expect(back.steps).toBe(0);
    expect(back.bottles).toEqual(state.bottles);
  });

  it("checkWin：单色满瓶或空瓶即胜利", () => {
    const bottles: Bottle[] = [
      { id: "r", capacity: 4, layers: ["red", "red", "red", "red"] },
      { id: "b", capacity: 4, layers: ["blue", "blue", "blue", "blue"] },
      { id: "e1", capacity: 4, layers: [] },
      { id: "e2", capacity: 4, layers: [] },
    ];
    expect(checkWin(bottles)).toBe(true);
  });

  it("getLegalMoves：可枚举合法动作", () => {
    const bottles: Bottle[] = [
      { id: "a", capacity: 4, layers: ["red"] },
      { id: "b", capacity: 4, layers: [] },
    ];
    const moves = getLegalMoves(bottles);
    expect(moves.length).toBe(1);
    expect(moves[0]).toMatchObject({
      fromId: "a",
      toId: "b",
      amount: 1,
      color: "red",
    });
  });

  it("pickHintMove：优先选择能完成单色满瓶的动作", () => {
    const bottles: Bottle[] = [
      { id: "a", capacity: 4, layers: ["red"] },
      { id: "b", capacity: 4, layers: ["red", "red", "red"] },
      { id: "c", capacity: 4, layers: [] },
    ];
    const hint = pickHintMove(bottles);
    expect(hint).not.toBeNull();
    if (!hint) return;

    const state: GameState = {
      levelId: "1",
      steps: 0,
      status: "playing",
      undoStack: [],
      bottles,
    };
    const next = applyPour(state, hint.fromId, hint.toId);
    expect(next.steps).toBe(1);

    const isFullMono = (bottle: Bottle | undefined) => {
      if (!bottle) return false;
      if (bottle.layers.length !== bottle.capacity) return false;
      const first = bottle.layers[0];
      return bottle.layers.every((c) => c === first);
    };

    const nextA = next.bottles.find((x) => x.id === "a");
    const nextB = next.bottles.find((x) => x.id === "b");
    expect(isFullMono(nextA) || isFullMono(nextB)).toBe(true);
  });

  it("createInitialState：从 LevelSpec 生成初始 GameState", () => {
    const level = {
      id: "x",
      capacity: 4,
      target: "fullMono" as const,
      bottles: [
        { id: "b1", layers: ["red"] },
        { id: "b2", layers: [] },
      ],
    };

    const state = createInitialState(level);
    expect(state.levelId).toBe("x");
    expect(state.steps).toBe(0);
    expect(state.bottles.length).toBe(2);
  });
});
