# Codex 中文提示词（UI + 可玩交互壳）

> 直接复制给 Codex 使用。

```text
你是页面设计大师 + 资深前端工程师。请用 Next.js（App Router，最新版）+ TypeScript + Tailwind v4 + shadcn/ui 实现“倒水分色闯关”网页游戏的 UI + 可玩交互壳（前端单机版）。不要做后端，不做登录，不做联网。

强制质量门禁：
- Biome：0 error 0 warning（VSCode Problems 面板为 0）
- TypeScript：无 deprecated 警告（禁止 React.ElementRef）
- npm run build 通过

功能范围（v1 必须）：
1) 页面：Home、Level Select、Game、Settings（路由清晰）
2) 关卡：使用 LevelSpec JSON（你先写 20 关示例），支持容量 4、空瓶 2
3) 倒水规则：只能倒来源顶部连续同色段；目标为空或同色且有空位；一次尽可能倒满
4) 交互：选中来源瓶高亮；自动高亮可倒入目标；非法操作抖动+提示
5) 撤销：无限撤销；重试；通关弹窗；记录步数与星级（parSteps）
6) 存档：localStorage 保存星级与最佳步数
7) 提示（简单版）：给出一步推荐（从合法动作中按启发式挑选）
8) 响应式：瓶子网格自适应列数，不溢出，不出现横向滚动条

非目标（不要做）：
- 不做每日挑战排行榜
- 不做复杂特殊瓶（锁/冻/单向先留类型与占位，不实现逻辑也行，但要写好待办）
- 不做重动画（只要顺滑倒水动画 200-350ms）

输出要求（不得跳步）：
1) 先给目录结构与关键文件清单
2) 给 LevelSpec / GameState 类型定义
3) 逐文件输出代码（可复制粘贴运行）
4) 给出 5 条以上验收 checklist（含移动端）

额外要求：
- 组件结构清晰：BottleGrid、Bottle、TopBar、ActionBar、WinDialog
- 核心规则函数集中在 lib/waterSortRules.ts，并写 10 个单元测试（vitest）
```
