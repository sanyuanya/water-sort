import { Bottle } from "@/components/Bottle";
import { cn } from "@/lib/cn";
import type { BottleId, Bottle as BottleModel } from "@/types/waterSort";

export type HintPair = { fromId: BottleId; toId: BottleId };

export type PourAnim = {
  fromId: BottleId;
  toId: BottleId;
  amount: number;
  fromBeforeLen: number;
  toBeforeLen: number;
  startedAt: number;
};

export type BottleGridProps = {
  bottles: BottleModel[];
  selectedId: BottleId | null;
  canReceiveIds: Set<BottleId>;
  hint: HintPair | null;
  pourAnim: PourAnim | null;
  shakeId: BottleId | null;
  colorBlindMode: boolean;
  onBottleClick: (id: BottleId) => void;
  onBottleDoubleClick: (id: BottleId) => void;
  onBlankClick: () => void;
};

export function BottleGrid({
  bottles,
  selectedId,
  canReceiveIds,
  hint,
  pourAnim,
  shakeId,
  colorBlindMode,
  onBottleClick,
  onBottleDoubleClick,
  onBlankClick,
}: BottleGridProps) {
  return (
    <div
      className={cn(
        "w-full overflow-x-hidden rounded-2xl border bg-card/40 p-3",
        "sm:p-4",
      )}
      onPointerDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest("button")) return;
        onBlankClick();
      }}
      role="presentation"
    >
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(86px,1fr))] gap-3 sm:grid-cols-[repeat(auto-fit,minmax(104px,1fr))]">
        {bottles.map((bottle, idx) => {
          const selected = selectedId === bottle.id;
          const canReceive = canReceiveIds.has(bottle.id);
          const hintRole =
            hint?.fromId === bottle.id
              ? "from"
              : hint?.toId === bottle.id
                ? "to"
                : "none";

          return (
            <Bottle
              key={bottle.id}
              bottle={bottle}
              index={idx}
              selected={selected}
              canReceive={canReceive}
              hintRole={hintRole}
              pourAnim={pourAnim}
              shake={shakeId === bottle.id}
              colorBlindMode={colorBlindMode}
              onClick={() => onBottleClick(bottle.id)}
              onDoubleClick={() => onBottleDoubleClick(bottle.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
