# 规则与算法规格（waterSortRules）

> 目标：把“能不能倒、倒多少、倒完后的状态、是否通关、提示一步”做成可测试的纯函数。
> 强制：规则集中在 `lib/waterSortRules.ts`，组件层不得散落规则。

---

## 1. 数据结构（运行时）
```ts
export type ColorId = string;

export type Bottle = {
  id: string;
  capacity: number;
  layers: ColorId[]; // 从底到顶
  locked?: boolean;
  frozenTurns?: number;
  oneWay?: "in" | "out";
};

export type GameState = {
  levelId: string;
  bottles: Bottle[];
  selectedBottleId: string | null;
  steps: number;
  status: "playing" | "won";
  undoStack: { bottles: Bottle[]; steps: number }[];
};
```

---

## 2. 核心规则函数（必须）

### 2.1 判定能否倒入
```ts
export function canPour(from: Bottle, to: Bottle): boolean;
```

判定规则：
- from 非空
- to 未满
- to 为空 或 to 顶部颜色 == from 顶部颜色
- （扩展占位）locked/frozen/oneWay 满足时才能倒

### 2.2 计算可倒数量
```ts
export function getPourAmount(from: Bottle, to: Bottle): number;
```

- from 顶部连续同色段长度 = k
- to 空位 = space
- amount = min(k, space)

### 2.3 应用倒水（纯函数）
```ts
export function applyPour(state: GameState, fromId: string, toId: string): GameState;
```

行为：
- 不合法：返回原 state（或抛出错误由 UI 捕获）
- 合法：按 amount 转移 layers，steps+1，push undoStack
- 倒完后调用 checkWin 更新 status

### 2.4 通关判定
```ts
export function checkWin(bottles: Bottle[]): boolean;
```

v1 fullMono：
- 每个瓶要么空
- 要么 layers 长度 == capacity 且全部同色

### 2.5 合法动作枚举（用于提示）
```ts
export type Move = { fromId: string; toId: string; amount: number; color: ColorId };

export function getLegalMoves(bottles: Bottle[]): Move[];
```

### 2.6 提示一步（启发式）
```ts
export function pickHintMove(bottles: Bottle[]): Move | null;
```

建议启发式（稳定、好实现）：
1) 优先选择“倒完后让目标瓶顶部连续段变长”的动作
2) 更优先：能形成“单色满瓶”的动作
3) 其次：能减少碎片化（例如把同色聚在一起）

---

## 3. 单元测试（强烈建议）
至少覆盖：
- canPour：空瓶/同色顶/异色顶/满瓶
- getPourAmount：连续段长度、空位限制
- applyPour：layers 正确转移、steps+1、undo 入栈
- checkWin：胜利/非胜利样例
- pickHintMove：在简单局面能给出合理动作
