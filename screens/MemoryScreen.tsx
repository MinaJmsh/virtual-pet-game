import { MemoryBoard } from "@/components/minigames/MemoryBoard";
import { GameShell } from "@/components/minigames/GameShell";
import React from "react";

export default function MemoryScreen() {
  return <GameShell id="memory" board={(p) => <MemoryBoard {...p} />} />;
}
