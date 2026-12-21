import { TrailBoard } from "@/components/minigames/TrailBoard";
import { GameShell } from "@/components/minigames/GameShell";
import React from "react";

export default function TrailScreen() {
  return <GameShell id="trail" board={(p) => <TrailBoard {...p} />} />;
}
