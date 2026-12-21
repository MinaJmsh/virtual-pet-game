import { StackBoard } from "@/components/minigames/StackBoard";
import { GameShell } from "@/components/minigames/GameShell";
import React from "react";

export default function StackScreen() {
  return <GameShell id="stack" board={(p) => <StackBoard {...p} />} />;
}
