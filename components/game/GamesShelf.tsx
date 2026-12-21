import { ActionButton } from "@/components/cozy/ActionButton";
import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { ShelfBar } from "@/components/cozy/ShelfBar";
import { PLAY_ICON, TOYBOX_ICON } from "@/data/uiIcons";
import { spacing } from "@/theme/tokens";
import React from "react";
import { StyleSheet, View } from "react-native";

/** Bottom bar of the playroom: opens the mini games menu. */
export function GamesShelf({ onPlay }: { onPlay: () => void }) {
  return (
    <ShelfBar>
      <View style={styles.row}>
        <Illustration icon={TOYBOX_ICON} size={56} />
        <View style={styles.info}>
          <CozyText variant="title">Mini games</CozyText>
          <CozyText variant="label" color="textSecondary">
            Play to earn coins and fish
          </CozyText>
        </View>
        <ActionButton icon={PLAY_ICON} label="Play" onPress={onPlay} />
      </View>
    </ShelfBar>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.md },
  info: { flex: 1, gap: 2 },
});
