import { CatchBoard } from "@/components/minigames/CatchBoard";
import { GameShell } from "@/components/minigames/GameShell";
import React from "react";

export default function CatchScreen() {
  return (
    <GameShell
      id="catch"
      background={require("@/assets/backgrounds/snackrush.png")}
      board={(p) => <CatchBoard {...p} />}
    />
  );
}
