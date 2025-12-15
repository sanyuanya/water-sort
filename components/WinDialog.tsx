import { Trophy } from "lucide-react";

import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/cn";

export function WinDialog({
  open,
  onOpenChange,
  levelId,
  steps,
  stars,
  bestSteps,
  onNext,
  onRetry,
  onBackToLevels,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  levelId: string;
  steps: number;
  stars: number;
  bestSteps: number | null;
  onNext: () => void;
  onRetry: () => void;
  onBackToLevels: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-600">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </span>
            通关！第 {levelId} 关
          </DialogTitle>
          <DialogDescription>
            本局已记录到本地存档（仅本机）。
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 grid gap-3 rounded-xl border bg-card/50 p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">本局步数</div>
            <div className="text-base font-semibold tabular-nums">{steps}</div>
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">获得星级</div>
            <Stars value={stars} />
          </div>
          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">最佳步数</div>
            <div
              className={cn(
                "text-base font-semibold tabular-nums",
                bestSteps !== null && steps <= bestSteps
                  ? "text-emerald-600"
                  : null,
              )}
            >
              {bestSteps ?? "—"}
            </div>
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button variant="outline" onClick={onBackToLevels}>
            返回选关
          </Button>
          <Button variant="secondary" onClick={onRetry}>
            再来一次
          </Button>
          <Button onClick={onNext}>下一关</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
