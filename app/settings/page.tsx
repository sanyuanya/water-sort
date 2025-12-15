"use client";

import { Home, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  getDefaultSettings,
  loadSettings,
  resetProgress,
  resetSettings,
  type SettingsState,
  saveSettings,
} from "@/lib/storage";

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(() =>
    getDefaultSettings(),
  );

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  function patchSettings(patch: Partial<SettingsState>) {
    const next = { ...settings, ...patch };
    setSettings(next);
    saveSettings(next);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-8">
      <header className="flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/" aria-label="返回首页">
            <Home className="h-4 w-4" aria-hidden="true" />
            首页
          </Link>
        </Button>

        <div className="text-center">
          <div className="text-sm font-semibold">设置</div>
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            前端单机版（无登录、无联网）
          </div>
        </div>

        <div className="w-18" aria-hidden="true" />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>体验</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex items-center justify-between gap-3">
            <div className="grid gap-1">
              <Label htmlFor="sound">音效</Label>
              <div className="text-xs text-muted-foreground">
                v1 仅做开关占位（未接入音频资源）
              </div>
            </div>
            <Switch
              id="sound"
              checked={settings.soundEnabled}
              onCheckedChange={(checked) =>
                patchSettings({ soundEnabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="grid gap-1">
              <Label htmlFor="haptics">震动反馈</Label>
              <div className="text-xs text-muted-foreground">
                仅在支持振动的设备上生效
              </div>
            </div>
            <Switch
              id="haptics"
              checked={settings.hapticsEnabled}
              onCheckedChange={(checked) =>
                patchSettings({ hapticsEnabled: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="grid gap-1">
              <Label htmlFor="colorBlind">色盲辅助</Label>
              <div className="text-xs text-muted-foreground">
                在水层上显示颜色文字，降低辨识压力
              </div>
            </div>
            <Switch
              id="colorBlind"
              checked={settings.colorBlindMode}
              onCheckedChange={(checked) =>
                patchSettings({ colorBlindMode: checked })
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>存档</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="h-11">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                清空进度（星级/最佳步数）
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>确认清空进度？</AlertDialogTitle>
                <AlertDialogDescription>
                  将删除 localStorage 中的关卡星级与最佳步数，且不可恢复。
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>取消</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    resetProgress();
                    toast.success("已清空进度");
                  }}
                >
                  确认清空
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button
            variant="outline"
            className="h-11"
            onClick={() => {
              resetSettings();
              setSettings(getDefaultSettings());
              toast.success("已恢复默认设置");
            }}
          >
            恢复默认设置
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
