# 关卡规格（LevelSpec）

> 目标：关卡用 JSON 定义，可手写 20 关，也可后续接生成器。
> v1：容量默认 4，至少 2 个空瓶，目标 fullMono。

---

## 1. 类型定义（建议 TypeScript）
```ts
export type ColorId = string; // "red" | "blue" | ...（也可以用更稳定的 id）
export type BottleId = string;

export type BottleSpec =
  | { id: BottleId; capacity: number; layers: ColorId[] }
  | { id: BottleId; capacity: number; layers: ColorId[]; locked: true }          // v1 可不实现，仅占位
  | { id: BottleId; capacity: number; layers: ColorId[]; frozenTurns: number }   // v1 可不实现，仅占位
  | { id: BottleId; capacity: number; layers: ColorId[]; oneWay: "in" | "out" }; // v1 可不实现，仅占位

export type LevelSpec = {
  id: string;                 // "1-1"
  capacity: number;           // 默认容量（瓶子可覆盖）
  bottles: BottleSpec[];      // layers 从底到顶
  target: "fullMono";         // v1 固定
  parSteps?: number[];        // [三星, 二星, 一星] 步数阈值，例如 [18, 26, 40]
  seed?: string;              // 若使用生成关卡
};
```

---

## 2. 示例关卡（v1）
```json
{
  "id": "1-1",
  "capacity": 4,
  "target": "fullMono",
  "parSteps": [12, 18, 28],
  "bottles": [
    { "id": "b1", "capacity": 4, "layers": ["red","blue","red","blue"] },
    { "id": "b2", "capacity": 4, "layers": ["blue","red","blue","red"] },
    { "id": "b3", "capacity": 4, "layers": [] },
    { "id": "b4", "capacity": 4, "layers": [] }
  ]
}
```

---

## 3. 难度参数建议（用于手写/生成时参考）
- **颜色数**：越多越难
- **空瓶数**：越少越难
- **碎片化**：同色被切得越散越难
- **分支数**：可行动作越多越难（更难规划）

---

## 4. 生成关卡（后续）
推荐“反向打乱法”保证可解：
1) 从完成态（单色满瓶 + 空瓶）开始
2) 随机执行合法倒水若干步（记录操作）
3) 得到初始局面，并可计算难度指标（碎片化/分支数/空瓶数）
