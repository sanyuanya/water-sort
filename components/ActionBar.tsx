import { Lightbulb, RotateCcw, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function ActionBar({
  canUndo,
  onUndo,
  onRetry,
  onHint,
  className,
}: {
  canUndo: boolean;
  onUndo: () => void;
  onRetry: () => void;
  onHint: () => void;
  className?: string;
}) {
  return (
    <div className={cn("grid grid-cols-3 gap-2", className)}>
      <Button
        variant="secondary"
        onClick={onUndo}
        disabled={!canUndo}
        className="h-11"
      >
        <Undo2 className="h-4 w-4" aria-hidden="true" />
        撤销
      </Button>

      <Button variant="default" onClick={onHint} className="h-11">
        <Lightbulb className="h-4 w-4" aria-hidden="true" />
        提示
      </Button>

      <Button variant="outline" onClick={onRetry} className="h-11">
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        重试
      </Button>
    </div>
  );
}
