# Water Sort（倒水分色闯关）— 前端单机版

技术栈：Next.js（App Router）+ TypeScript + Tailwind v4 + shadcn/ui（组件拷贝版）  
范围：仅前端单机版，不做后端/登录/联网排行榜。

## 快速开始

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

## 质量门禁

```bash
npm run lint      # biome check .
npm run test      # vitest run
npm run build     # next build --webpack
```

目标：Biome 0 error 0 warning；TypeScript 无 deprecated 警告；构建通过。

## 目录结构（节选）

- `app/`：路由页面（Home/Levels/Game/Settings）
- `components/`：BottleGrid、Bottle、TopBar、ActionBar、WinDialog
- `components/ui/`：shadcn/ui 风格基础组件
- `lib/`：规则/关卡/存档（纯函数）
- `types/`：LevelSpec、GameState 等类型
- `__tests__/`：vitest 单测

## 规格文档

- PRD：`docs/water-sort-prd.md`
- 关卡格式：`docs/level-spec.md`
- 规则/算法：`docs/rules.md`
