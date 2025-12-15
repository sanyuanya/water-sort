"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ActionBar } from "@/components/ActionBar";
import {
  BottleGrid,
  type HintPair,
  type PourAnim,
} from "@/components/BottleGrid";
import { TopBar } from "@/components/TopBar";
import { WinDialog } from "@/components/WinDialog";
import { getColorName } from "@/lib/colors";
import { getNextLevelId } from "@/lib/levels";
import { calculateStars } from "@/lib/scoring";
import {
  getDefaultSettings,
  getLevelProgress,
  loadSettings,
  type SettingsState,
  setLastPlayedLevel,
  upsertLevelResult,
} from "@/lib/storage";
import {
  applyPour,
  createInitialState,
  getLegalMoves,
  getPourAmount,
  getPourBlockReason,
  pickHintMove,
  undo,
} from "@/lib/waterSortRules";
import type { BottleId, GameState, LevelSpec, Move } from "@/types/waterSort";

function vibrateOnce(enabled: boolean) {
  if (!enabled) return;
  if (typeof navigator === "undefined") return;
  if (!("vibrate" in navigator)) return;
  navigator.vibrate(20);
}

export default function GameScreen({ level }: { level: LevelSpec }) {
  const router = useRouter();

  const [settings, setSettings] = useState<SettingsState>(() =>
    typeof window === "undefined" ? getDefaultSettings() : loadSettings(),
  );

  const [state, setState] = useState<GameState>(() =>
    createInitialState(level),
  );
  const [selectedId, setSelectedId] = useState<BottleId | null>(null);
  const [hint, setHint] = useState<HintPair | null>(null);
  const [pourAnim, setPourAnim] = useState<PourAnim | null>(null);
  const [shakeId, setShakeId] = useState<BottleId | null>(null);

  const [winOpen, setWinOpen] = useState(false);
  const [winStars, setWinStars] = useState(0);
  const [bestSteps, setBestSteps] = useState<number | null>(() =>
    typeof window === "undefined" ? null : getLevelProgress(level.id).bestSteps,
  );

  const winKeyRef = useRef<string | null>(null);

  useEffect(() => {
    setSettings(loadSettings());
    setState(createInitialState(level));
    setSelectedId(null);
    setHint(null);
    setPourAnim(null);
    setShakeId(null);
    setWinOpen(false);
    setWinStars(0);
    setBestSteps(getLevelProgress(level.id).bestSteps);
    winKeyRef.current = null;

    setLastPlayedLevel(level.id);
  }, [level]);

  const canUndo = state.undoStack.length > 0;

  const legalMoves = useMemo(
    () => getLegalMoves(state.bottles),
    [state.bottles],
  );
  const canReceiveIds = useMemo(() => {
    if (!selectedId) return new Set<BottleId>();
    return new Set(
      legalMoves.filter((m) => m.fromId === selectedId).map((m) => m.toId),
    );
  }, [legalMoves, selectedId]);

  const isStuck = legalMoves.length === 0 && state.status !== "won";

  function triggerShake(id: BottleId) {
    setShakeId(id);
    window.setTimeout(() => setShakeId(null), 340);
    vibrateOnce(settings.hapticsEnabled);
  }

  function clearSelection() {
    setSelectedId(null);
    setHint(null);
  }

  function getBottleNo(id: BottleId) {
    const idx = state.bottles.findIndex((b) => b.id === id);
    if (idx < 0) return null;
    return idx + 1;
  }

  function performPour(fromId: BottleId, toId: BottleId) {
    const from = state.bottles.find((b) => b.id === fromId);
    const to = state.bottles.find((b) => b.id === toId);
    if (!from || !to) return false;

    const amount = getPourAmount(from, to);
    if (amount <= 0) return false;

    setPourAnim({
      fromId,
      toId,
      amount,
      fromBeforeLen: from.layers.length,
      toBeforeLen: to.layers.length,
      startedAt: Date.now(),
    });
    window.setTimeout(() => setPourAnim(null), 360);

    setState((prev) => applyPour(prev, fromId, toId));
    return true;
  }

  function tryAutoPour(fromId: BottleId, moves: Move[]) {
    if (moves.length !== 1) return false;
    const move = moves[0];
    performPour(fromId, move.toId);
    clearSelection();
    return true;
  }

  function onBottleClick(id: BottleId) {
    const clicked = state.bottles.find((b) => b.id === id);
    if (!clicked) return;

    setHint(null);

    if (!selectedId) {
      if (clicked.layers.length === 0) {
        toast.error("这个瓶子是空的");
        triggerShake(id);
        return;
      }
      setSelectedId(id);
      return;
    }

    if (selectedId === id) {
      clearSelection();
      return;
    }

    const from = state.bottles.find((b) => b.id === selectedId);
    const to = clicked;
    if (!from) return;

    const reason = getPourBlockReason(from, to);
    if (reason) {
      toast.error(reason);
      triggerShake(id);
      return;
    }

    performPour(selectedId, id);
    clearSelection();
  }

  function onBottleDoubleClick(id: BottleId) {
    const bottle = state.bottles.find((b) => b.id === id);
    if (!bottle || bottle.layers.length === 0) return;
    const moves = legalMoves.filter((m) => m.fromId === id);
    if (tryAutoPour(id, moves)) return;
    if (moves.length > 1) toast.message("该瓶有多个可倒目标，请手动选择");
  }

  function onUndo() {
    setState((prev) => undo(prev));
    clearSelection();
    setPourAnim(null);
  }

  function onRetry() {
    setState(createInitialState(level));
    clearSelection();
    setWinOpen(false);
    setPourAnim(null);
    winKeyRef.current = null;
  }

  function onHint() {
    const move = pickHintMove(state.bottles);
    if (!move) {
      toast.error("当前没有合法动作");
      vibrateOnce(settings.hapticsEnabled);
      return;
    }

    const pair: HintPair = { fromId: move.fromId, toId: move.toId };
    setHint(pair);
    setSelectedId(move.fromId);
    const fromNo = getBottleNo(move.fromId);
    const toNo = getBottleNo(move.toId);
    const colorName = getColorName(move.color);
    const fromText = fromNo ? `第 ${fromNo} 瓶` : move.fromId;
    const toText = toNo ? `第 ${toNo} 瓶` : move.toId;
    toast.message(
      `建议：${fromText} → ${toText}（${colorName} ×${move.amount}）`,
    );
  }

  useEffect(() => {
    if (state.status !== "won") return;

    const key = `${level.id}:${state.steps}`;
    if (winKeyRef.current === key) return;
    winKeyRef.current = key;

    const stars = calculateStars(state.steps, level.parSteps);
    setWinStars(stars);
    upsertLevelResult(level.id, state.steps, stars);
    setBestSteps(getLevelProgress(level.id).bestSteps);
    setWinOpen(true);
    toast.success("通关啦！");
    vibrateOnce(settings.hapticsEnabled);
  }, [
    level.id,
    level.parSteps,
    settings.hapticsEnabled,
    state.status,
    state.steps,
  ]);

  function onNextLevel() {
    const nextId = getNextLevelId(level.id);
    if (!nextId) {
      router.push("/levels");
      return;
    }
    router.push(`/game/${nextId}`);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-4 px-4 py-6">
      <TopBar
        levelId={level.id}
        steps={state.steps}
        parSteps={level.parSteps}
      />

      {isStuck && (
        <div className="rounded-xl border bg-destructive/10 p-3 text-sm text-destructive">
          当前无可行动作：试试「撤销 / 重试 / 提示」。
        </div>
      )}

      <BottleGrid
        bottles={state.bottles}
        selectedId={selectedId}
        canReceiveIds={canReceiveIds}
        hint={hint}
        pourAnim={pourAnim}
        shakeId={shakeId}
        colorBlindMode={settings.colorBlindMode}
        onBottleClick={onBottleClick}
        onBottleDoubleClick={onBottleDoubleClick}
        onBlankClick={clearSelection}
      />

      <ActionBar
        canUndo={canUndo}
        onUndo={onUndo}
        onRetry={onRetry}
        onHint={onHint}
      />

      <div className="text-xs text-muted-foreground">
        操作：先点来源瓶，再点目标瓶；点击空白取消选择。桌面端双击某瓶：若只有一个可倒目标会自动倒过去。
      </div>

      <WinDialog
        open={winOpen}
        onOpenChange={setWinOpen}
        levelId={level.id}
        steps={state.steps}
        stars={winStars}
        bestSteps={bestSteps}
        onNext={onNextLevel}
        onRetry={onRetry}
        onBackToLevels={() => router.push("/levels")}
      />
    </main>
  );
}
