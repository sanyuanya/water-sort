import type { LevelSpec } from "@/types/waterSort";

export type LevelProgress = {
  bestSteps: number | null;
  bestStars: number | null;
};

export type ProgressState = {
  version: 1;
  lastPlayedLevelId: string | null;
  levels: Record<string, LevelProgress>;
};

export type SettingsState = {
  version: 1;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  colorBlindMode: boolean;
};

const PROGRESS_KEY = "water_sort_progress_v1";
const SETTINGS_KEY = "water_sort_settings_v1";

function canUseLocalStorage() {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
}

function safeParseJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function getDefaultProgressState(): ProgressState {
  return {
    version: 1,
    lastPlayedLevelId: null,
    levels: {},
  };
}

export function loadProgress(): ProgressState {
  if (!canUseLocalStorage()) return getDefaultProgressState();
  const raw = window.localStorage.getItem(PROGRESS_KEY);
  if (!raw) return getDefaultProgressState();
  const parsed = safeParseJson<ProgressState>(raw);
  if (!parsed || parsed.version !== 1) return getDefaultProgressState();
  return parsed;
}

export function saveProgress(state: ProgressState) {
  if (!canUseLocalStorage()) return;
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
}

export function setLastPlayedLevel(levelId: string) {
  const state = loadProgress();
  saveProgress({ ...state, lastPlayedLevelId: levelId });
}

export function getLevelProgress(levelId: string): LevelProgress {
  const state = loadProgress();
  return state.levels[levelId] ?? { bestSteps: null, bestStars: null };
}

export function upsertLevelResult(
  levelId: string,
  steps: number,
  stars: number,
) {
  const state = loadProgress();
  const prev = state.levels[levelId] ?? { bestSteps: null, bestStars: null };

  const bestSteps =
    prev.bestSteps === null ? steps : Math.min(prev.bestSteps, steps);
  const bestStars =
    prev.bestStars === null ? stars : Math.max(prev.bestStars, stars);

  saveProgress({
    ...state,
    levels: {
      ...state.levels,
      [levelId]: { bestSteps, bestStars },
    },
  });
}

export function getTotalStars(levels: LevelSpec[]) {
  const state = loadProgress();
  return levels.reduce((sum, level) => {
    const stars = state.levels[level.id]?.bestStars ?? 0;
    return sum + Math.max(0, Math.min(3, stars));
  }, 0);
}

export function resetProgress() {
  if (!canUseLocalStorage()) return;
  window.localStorage.removeItem(PROGRESS_KEY);
}

export function getDefaultSettings(): SettingsState {
  return {
    version: 1,
    soundEnabled: true,
    hapticsEnabled: true,
    colorBlindMode: false,
  };
}

export function loadSettings(): SettingsState {
  if (!canUseLocalStorage()) return getDefaultSettings();
  const raw = window.localStorage.getItem(SETTINGS_KEY);
  if (!raw) return getDefaultSettings();
  const parsed = safeParseJson<SettingsState>(raw);
  if (!parsed || parsed.version !== 1) return getDefaultSettings();
  return parsed;
}

export function saveSettings(state: SettingsState) {
  if (!canUseLocalStorage()) return;
  window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(state));
}

export function resetSettings() {
  if (!canUseLocalStorage()) return;
  window.localStorage.removeItem(SETTINGS_KEY);
}
