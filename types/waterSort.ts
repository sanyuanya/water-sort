export type ColorId = string;
export type BottleId = string;

export type BottleSpec =
  | { id: BottleId; capacity?: number; layers: ColorId[] }
  | { id: BottleId; capacity?: number; layers: ColorId[]; locked: true } // v1 仅占位
  | { id: BottleId; capacity?: number; layers: ColorId[]; frozenTurns: number } // v1 仅占位
  | {
      id: BottleId;
      capacity?: number;
      layers: ColorId[];
      oneWay: "in" | "out";
    }; // v1 仅占位

export type LevelSpec = {
  id: string; // 例如 "1-1"
  capacity: number;
  bottles: BottleSpec[]; // layers 从底到顶
  target: "fullMono"; // v1 固定
  parSteps?: number[]; // [三星, 二星, 一星] 步数阈值
  seed?: string;
};

export type Bottle = {
  id: BottleId;
  capacity: number;
  layers: ColorId[]; // 从底到顶
  locked?: boolean;
  frozenTurns?: number;
  oneWay?: "in" | "out";
};

export type GameState = {
  levelId: string;
  bottles: Bottle[];
  steps: number;
  status: "playing" | "won";
  undoStack: { bottles: Bottle[]; steps: number }[];
};

export type Move = {
  fromId: BottleId;
  toId: BottleId;
  amount: number;
  color: ColorId;
};
