import { ActionButton } from "@/components/cozy/ActionButton";
import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { ShelfBar } from "@/components/cozy/ShelfBar";
import { BED_ICON, MOON_ICON } from "@/data/uiIcons";
import { spacing } from "@/theme/tokens";
import React from "react";
import { StyleSheet, View } from "react-native";

interface Props {
  asleep: boolean;
  onToggle: () => void;
}

/** Bottom bar of the bedroom: lights off to sleep, lights on to wake up. */
export function SleepShelf({ asleep, onToggle }: Props) {
  return (
    <ShelfBar>
      <View style={styles.row}>
        <Illustration icon={asleep ? MOON_ICON : BED_ICON} size={56} />
        <View style={styles.info}>
          <CozyText variant="title">{asleep ? "Sleeping..." : "Bedtime"}</CozyText>
          <CozyText variant="label" color="textSecondary">
            {asleep
              ? "Sleep restores energy. Wake your cat whenever you like."
              : "Turn off the lights and let your cat rest."}
          </CozyText>
        </View>
        <ActionButton
          icon={asleep ? "fa:sun" : MOON_ICON}
          label={asleep ? "Wake up" : "Sleep"}
          onPress={onToggle}
        />
      </View>
    </ShelfBar>
  );
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.md },
  info: { flex: 1, gap: 2 },
});
