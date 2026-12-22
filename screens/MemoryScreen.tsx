import { GameShell } from "@/components/minigames/GameShell";
import { MemoryBoard } from "@/components/minigames/MemoryBoard";
import React from "react";

export default function MemoryScreen() {
  return (
    <GameShell
      id="memory"
      background={require("@/assets/backgrounds/memoryfeast.png")}
      board={(p) => <MemoryBoard {...p} />}
    />
  );
}
