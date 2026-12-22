import { GameShell } from "@/components/minigames/GameShell";
import { MergeBoard } from "@/components/minigames/MergeBoard";
import React from "react";

export default function MergeScreen() {
  return (
    <GameShell
      id="merge"
      background={require("@/assets/backgrounds/snackmerge.png")}
      board={(p) => <MergeBoard {...p} />}
    />
  );
}
