# AGENTS.md — Water Sort 前端项目协作规则（只做前端单机版）

> 目的：指导 Codex/协作者在本仓库内高质量交付代码，避免返工。
> 原则：AGENTS.md 只放**协作规则 + 质量门禁 + 输出流程 + 文档索引**；具体实现细节在 `docs/`。

---

## 1) 语言与沟通规则（强制）
- **只允许中文输出**：解释、注释、文档、提交说明全部中文。
- 代码可用英文命名，但要语义清晰、统一风格；注释必须中文。

---

## 2) 项目范围（强制）
- 仅做**前端单机版** Water Sort（倒水分色闯关）。
- 不做后端、不做登录、不做联网排行榜（可留入口/占位但不实现）。
- 规则必须以**纯函数**形式集中实现，UI 只负责渲染与触发动作。

---

## 3) 质量门禁（必须全部为 0）
- **Biome**：`biome check .` 必须 **0 error、0 warning**；VSCode Problems 面板必须为 0。
- **TypeScript**：不得出现 deprecated 警告（例如 `ts(6385)`）。
- **构建**：`npm run build` 必须通过。
- 禁止用大面积 ignore/disable 逃避检查；确需单行忽略必须写清原因与范围。

---

## 4) 安全与隐私（强制）
- 不写入任何密钥、token、个人隐私到仓库与文档。
- localStorage 仅用于游戏进度与设置，不存敏感信息。

---

## 5) 规格文档索引（修改前必须先读）
- PRD：`docs/water-sort-prd.md`
- 关卡格式：`docs/level-spec.md`
- 规则/算法：`docs/rules.md`

---

## 6) 强制输出流程（不得跳步）
每次接到任务必须按顺序输出：
1) 复述相关规格文档中的关键硬约束（规则/胜利条件/门禁/存档）。
2) 变更计划：列出要改的文件路径 + 每个文件改什么。
3) 逐文件输出代码（可复制粘贴运行）。
4) 验收 checklist（>=5 条，含移动端）。

---

## 7) 推荐目录（仅建议，不硬性）
- `app/`：路由页面（Home/Levels/Game/Settings）
- `components/`：BottleGrid、Bottle、TopBar、ActionBar、WinDialog
- `lib/`：`waterSortRules.ts`（纯函数规则）+ `levels.ts`（关卡数据）+ `storage.ts`（存档）
- `types/`：LevelSpec、GameState 类型
- `__tests__/`：vitest 单测

---

## 8) 快速命令
- 安装：`npm install`
- 开发：`npm run dev`
- 构建：`npm run build`
- 类型检查：`tsc --noEmit`（或项目脚本）
- Biome：`biome check .`
