"use client";

import { Home, Settings } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Stars } from "@/components/Stars";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LEVELS } from "@/lib/levels";
import {
  getDefaultProgressState,
  loadProgress,
  type ProgressState,
} from "@/lib/storage";

export default function LevelsPage() {
  const [progress, setProgress] = useState<ProgressState>(() =>
    getDefaultProgressState(),
  );

  useEffect(() => {
    setProgress(loadProgress());
  }, []);

  const totalStars = LEVELS.reduce((sum, level) => {
    const stars = progress.levels[level.id]?.bestStars ?? 0;
    return sum + Math.max(0, Math.min(3, stars));
  }, 0);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-8">
      <header className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/" aria-label="返回首页">
            <Home className="h-4 w-4" aria-hidden="true" />
            首页
          </Link>
        </Button>

        <div className="text-center">
          <div className="text-sm font-semibold">关卡选择</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            总星级：{totalStars}/{LEVELS.length * 3}
          </div>
        </div>

        <Button asChild variant="ghost" size="sm">
          <Link href="/settings" aria-label="打开设置">
            <Settings className="h-4 w-4" aria-hidden="true" />
            设置
          </Link>
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LEVELS.map((level) => {
          const p = progress.levels[level.id];
          const stars = p?.bestStars ?? 0;
          const bestSteps = p?.bestSteps ?? null;
          const par = level.parSteps ?? null;

          return (
            <Card key={level.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between">
                  <span>第 {level.id} 关</span>
                  <Stars value={stars} />
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-lg border bg-card/40 p-2">
                    <div className="text-[11px] text-muted-foreground">
                      最佳步数
                    </div>
                    <div className="mt-0.5 font-semibold tabular-nums">
                      {bestSteps ?? "—"}
                    </div>
                  </div>
                  <div className="rounded-lg border bg-card/40 p-2">
                    <div className="text-[11px] text-muted-foreground">
                      目标
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground">
                      {par && par.length >= 3 ? (
                        <span className="tabular-nums">
                          {par[0]}/{par[1]}/{par[2]}
                        </span>
                      ) : (
                        "—"
                      )}
                    </div>
                  </div>
                </div>

                <Button asChild className="h-10">
                  <Link href={`/game/${level.id}`}>进入关卡</Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
