import { FruitBoard } from "@/components/minigames/FruitBoard";
import { GameShell } from "@/components/minigames/GameShell";
import React from "react";

export default function FruitScreen() {
  return (
    <GameShell
      id="fruit"
      background={require("@/assets/backgrounds/snackmerge.png")}
      board={(p) => <FruitBoard {...p} />}
    />
  );
}
