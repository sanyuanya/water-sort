const COLOR_DEFS: Record<string, { name: string; hex: string }> = {
  red: { name: "红", hex: "#ef4444" },
  orange: { name: "橙", hex: "#f97316" },
  amber: { name: "琥珀", hex: "#f59e0b" },
  yellow: { name: "黄", hex: "#eab308" },
  lime: { name: "青柠", hex: "#84cc16" },
  green: { name: "绿", hex: "#22c55e" },
  teal: { name: "青", hex: "#14b8a6" },
  cyan: { name: "蓝绿", hex: "#06b6d4" },
  blue: { name: "蓝", hex: "#3b82f6" },
  indigo: { name: "靛", hex: "#6366f1" },
  purple: { name: "紫", hex: "#a855f7" },
  pink: { name: "粉", hex: "#ec4899" },
  slate: { name: "灰", hex: "#64748b" },
  brown: { name: "棕", hex: "#92400e" },
};

export function getColorHex(colorId: string) {
  return COLOR_DEFS[colorId]?.hex ?? "#94a3b8";
}

export function getColorName(colorId: string) {
  return COLOR_DEFS[colorId]?.name ?? colorId;
}
