import { notFound } from "next/navigation";

import { getLevelById } from "@/lib/levels";
import GameScreen from "./GameScreen";

export default async function GamePage({
  params,
}: {
  params: Promise<{ levelId: string }>;
}) {
  const { levelId } = await params;
  const level = getLevelById(levelId);
  if (!level) notFound();
  return <GameScreen level={level} />;
}
