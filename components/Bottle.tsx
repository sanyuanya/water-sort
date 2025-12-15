import { ArrowDownUp, Lock, Snowflake } from "lucide-react";
import type { MouseEventHandler } from "react";
import { cn } from "@/lib/cn";
import { getColorHex, getColorName } from "@/lib/colors";
import { getTopRunLength } from "@/lib/waterSortRules";
import type { Bottle as BottleModel } from "@/types/waterSort";

type PourAnim = {
  fromId: string;
  toId: string;
  amount: number;
  fromBeforeLen: number;
  toBeforeLen: number;
  startedAt: number;
} | null;

export type BottleViewProps = {
  bottle: BottleModel;
  index: number;
  selected: boolean;
  canReceive: boolean;
  hintRole: "none" | "from" | "to";
  pourAnim: PourAnim;
  shake: boolean;
  colorBlindMode: boolean;
  onClick: MouseEventHandler<HTMLButtonElement>;
  onDoubleClick?: MouseEventHandler<HTMLButtonElement>;
};

export function Bottle({
  bottle,
  index,
  selected,
  canReceive,
  hintRole,
  pourAnim,
  shake,
  colorBlindMode,
  onClick,
  onDoubleClick,
}: BottleViewProps) {
  const runLength = getTopRunLength(bottle);
  const runStart = bottle.layers.length - runLength;
  const fillCount = bottle.layers.length;

  const hintRing =
    hintRole === "from"
      ? "ring-2 ring-yellow-400"
      : hintRole === "to"
        ? "ring-2 ring-yellow-400/80"
        : null;

  const stateRing = selected
    ? "ring-2 ring-primary"
    : canReceive
      ? "ring-2 ring-primary/60"
      : null;

  const badgeText = bottle.locked
    ? "锁"
    : bottle.frozenTurns && bottle.frozenTurns > 0
      ? "冻"
      : bottle.oneWay
        ? bottle.oneWay === "in"
          ? "仅进"
          : "仅出"
        : null;

  return (
    <button
      type="button"
      className={cn(
        "group w-full select-none touch-manipulation outline-none",
        shake && "ws-shake",
      )}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      aria-pressed={selected}
      aria-label={`瓶子 ${index + 1}，${fillCount}/${bottle.capacity}`}
    >
      <div
        className={cn(
          "relative mx-auto w-full max-w-[132px] rounded-2xl border bg-card/70 p-2 shadow-sm transition-transform",
          "active:scale-[0.99]",
          selected && "translate-y-[-2px]",
          hintRing,
          stateRing,
        )}
      >
        <div className="absolute left-2 top-2 text-xs font-medium text-muted-foreground">
          {index + 1}
        </div>

        {badgeText && (
          <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full border bg-background/80 px-2 py-0.5 text-[10px] text-muted-foreground">
            {bottle.locked ? (
              <Lock className="h-3 w-3" aria-hidden="true" />
            ) : bottle.frozenTurns && bottle.frozenTurns > 0 ? (
              <Snowflake className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ArrowDownUp className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{badgeText}</span>
          </div>
        )}

        <div className="mt-6">
          <div className="relative mx-auto aspect-[3/5] w-full overflow-hidden rounded-xl border bg-muted/20 p-2 shadow-inner">
            <div
              className="grid h-full gap-1"
              style={{
                gridTemplateRows: `repeat(${bottle.capacity}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: bottle.capacity }).map((_, row) => {
                const pos = bottle.capacity - 1 - row;
                const colorId = bottle.layers[pos] ?? null;
                const filled = colorId !== null;
                const inTopRun =
                  filled && pos >= runStart && pos < bottle.layers.length;

                const drop =
                  !!pourAnim &&
                  pourAnim.toId === bottle.id &&
                  filled &&
                  pos >= pourAnim.toBeforeLen &&
                  pos < pourAnim.toBeforeLen + pourAnim.amount;

                const pop =
                  !!pourAnim &&
                  pourAnim.fromId === bottle.id &&
                  !filled &&
                  pos >= bottle.layers.length &&
                  pos < pourAnim.fromBeforeLen;

                return (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: 固定长度展示，不会重排
                    key={row}
                    className={cn(
                      "relative rounded-md border transition-colors duration-300",
                      drop && "ws-drop",
                      pop && "ws-pop",
                      filled
                        ? "border-black/5"
                        : "border-dashed border-muted-foreground/20 bg-transparent",
                      selected && inTopRun && "ring-2 ring-white/70",
                    )}
                    style={
                      filled
                        ? { backgroundColor: getColorHex(colorId) }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    {filled && colorBlindMode && (
                      <div className="absolute inset-0 grid place-items-center text-[10px] font-semibold text-white/90 drop-shadow">
                        {getColorName(colorId)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {fillCount}/{bottle.capacity}
            </span>
            {selected && (
              <span className="font-medium text-foreground">
                可倒 {runLength}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
