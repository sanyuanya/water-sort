import { Star } from "lucide-react";

import { cn } from "@/lib/cn";

export function Stars({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(3, value));

  return (
    <div className={cn("inline-flex items-center gap-1", className)}>
      {Array.from({ length: 3 }).map((_, idx) => {
        const filled = idx < clamped;
        return (
          <Star
            // biome-ignore lint/suspicious/noArrayIndexKey: 固定长度展示，不会重排
            key={idx}
            className={cn(
              "h-4 w-4",
              filled ? "text-yellow-500" : "text-muted-foreground/40",
            )}
            fill={filled ? "currentColor" : "none"}
            aria-hidden="true"
          />
        );
      })}
      <span className="sr-only">{clamped} 星</span>
    </div>
  );
}
