import { MergeBoard } from "@/components/minigames/MergeBoard";
import { GameShell } from "@/components/minigames/GameShell";
import React from "react";

export default function MergeScreen() {
  return <GameShell id="merge" board={(p) => <MergeBoard {...p} />} />;
}
