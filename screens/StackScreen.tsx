import { GameShell } from "@/components/minigames/GameShell";
import { StackBoard } from "@/components/minigames/StackBoard";
import React from "react";

export default function StackScreen() {
  return (
    <GameShell
      id="stack"
      background={require("@/assets/backgrounds/pancaketower.png")}
      board={(p) => <StackBoard {...p} />}
    />
  );
}
