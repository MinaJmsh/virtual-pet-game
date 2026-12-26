import { playSfx } from "@/audio/sound";
import { ActionButton } from "@/components/cozy/ActionButton";
import { CozyText } from "@/components/cozy/CozyText";
import { PopupCard } from "@/components/cozy/PopupCard";
import { CatBody } from "@/components/minigames/CatArt";
import { useGame } from "@/game/GameContext";
import { countUnlocks, levelInfo } from "@/game/levels";
import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

/** Celebrates a new level, wherever the player is. */
export function LevelUpPopup() {
  const { level } = levelInfo(useGame().state.xp);
  const previous = useRef(level);
  const [up, setUp] = useState<{ from: number; to: number } | null>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = level;
    if (level <= before) return;
    setUp((u) => ({ from: u?.from ?? before, to: level }));
    // a moment later, so it doesn't talk over the sound that earned the XP
    const t = setTimeout(() => playSfx("perfect"), 700);
    return () => clearTimeout(t);
  }, [level]);

  if (!up) return null;
  const count = countUnlocks(up.from, up.to);
  return (
    <View style={styles.overlay}>
      <PopupCard>
        <CatBody pose="happy" width={130} />
        <CozyText variant="title">Level {up.to}!</CozyText>
        <CozyText>
          {count} new {count === 1 ? "thing" : "things"} in the shop
        </CozyText>
        <ActionButton icon="fa:check" label="Yay!" onPress={() => setUp(null)} />
      </PopupCard>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, zIndex: 90 },
});
