import { FishingBoard } from "@/components/minigames/FishingBoard";
import { GameShell } from "@/components/minigames/GameShell";
import React from "react";

export default function FishingScreen() {
  return <GameShell id="fishing" board={(p) => <FishingBoard {...p} />} />;
}
