import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

export function TopBar({
  levelId,
  steps,
  parSteps,
  className,
}: {
  levelId: string;
  steps: number;
  parSteps?: number[];
  className?: string;
}) {
  return (
    <header
      className={cn("flex items-center justify-between gap-3", className)}
    >
      <Button asChild variant="ghost" size="sm">
        <Link href="/levels" aria-label="返回选关">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          选关
        </Link>
      </Button>

      <div className="min-w-0 text-center">
        <div className="truncate text-sm font-semibold">第 {levelId} 关</div>
        {parSteps && parSteps.length >= 3 && (
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            目标步数：{parSteps[0]}/{parSteps[1]}/{parSteps[2]}
          </div>
        )}
      </div>

      <div className="text-right">
        <div className="text-sm font-semibold tabular-nums">{steps} 步</div>
        <div className="mt-0.5 text-[11px] text-muted-foreground">
          无限制撤销
        </div>
      </div>
    </header>
  );
}
