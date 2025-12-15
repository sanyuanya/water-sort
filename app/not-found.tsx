import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-4 px-4 py-10 text-center">
      <h1 className="text-2xl font-semibold">页面不存在</h1>
      <p className="text-sm text-muted-foreground">
        你访问的页面不存在，可能是关卡编号错误。
      </p>
      <div className="flex items-center gap-2">
        <Button asChild variant="secondary">
          <Link href="/">返回首页</Link>
        </Button>
        <Button asChild>
          <Link href="/levels">去选关</Link>
        </Button>
      </div>
    </main>
  );
}
