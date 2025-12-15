"use client";

import { ArrowRight, Gamepad2, Settings } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LEVELS } from "@/lib/levels";
import { getTotalStars, loadProgress } from "@/lib/storage";

export default function HomePage() {
  const [lastPlayedLevelId, setLastPlayedLevelId] = useState<string | null>(
    null,
  );
  const [totalStars, setTotalStars] = useState(0);

  const maxStars = LEVELS.length * 3;

  useEffect(() => {
    const progress = loadProgress();
    setLastPlayedLevelId(progress.lastPlayedLevelId);
    setTotalStars(getTotalStars(LEVELS));
  }, []);

  const continueHref = lastPlayedLevelId
    ? `/game/${lastPlayedLevelId}`
    : `/game/${LEVELS[0]?.id ?? "1"}`;

  return (
    <div className="min-h-screen">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_0%,hsl(var(--primary)/0.14)_0%,transparent_60%)]" />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-10">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
              Water Sort
            </h1>
            <p className="mt-2 text-pretty text-sm text-muted-foreground sm:text-base">
              选来源瓶 → 选目标瓶。把所有非空瓶整理成「单色且满」即可通关。
            </p>
          </div>

          <Button asChild variant="ghost" size="sm">
            <Link href="/settings" aria-label="打开设置">
              <Settings className="h-4 w-4" aria-hidden="true" />
              设置
            </Link>
          </Button>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Gamepad2 className="h-5 w-5" aria-hidden="true" />
              </span>
              开始闯关
            </CardTitle>
            <CardDescription>
              本地存档：星级与最佳步数都会保存在 localStorage（仅本机）。
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border bg-card/50 p-4">
              <div className="text-sm text-muted-foreground">总星级</div>
              <div className="mt-1 flex items-center gap-3">
                <div className="text-2xl font-semibold tabular-nums">
                  {totalStars}
                  <span className="text-muted-foreground">/{maxStars}</span>
                </div>
                <Stars
                  value={Math.round((totalStars / Math.max(1, maxStars)) * 3)}
                />
              </div>
              <div className="mt-2 text-xs text-muted-foreground">
                共 {LEVELS.length} 关，容量 4 + 空瓶 2
              </div>
            </div>

            <div className="grid gap-2">
              <Button asChild className="h-11">
                <Link href={continueHref}>
                  继续游戏
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="secondary" className="h-11">
                <Link href="/levels">选关</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="rounded-xl border bg-card/40 p-4 text-sm text-muted-foreground">
          小提示：非法操作会抖动并提示原因；双击某瓶（桌面端）若只有一个可倒目标会自动倒过去。
        </div>
      </main>
    </div>
  );
}
