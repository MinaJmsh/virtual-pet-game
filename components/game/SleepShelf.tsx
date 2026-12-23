import { ActionButton } from "@/components/cozy/ActionButton";
import { CozyText } from "@/components/cozy/CozyText";
import { OutlinedIcon } from "@/components/cozy/OutlinedIcon";
import { Illustration } from "@/components/cozy/Illustration";
import { ShelfBar } from "@/components/cozy/ShelfBar";
import { MOON_ICON } from "@/data/uiIcons";
import { colors, spacing } from "@/theme/tokens";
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
        <Illustration icon={MOON_ICON} size={56} />
        <View style={styles.info}>
          <CozyText variant="title">{asleep ? "Sleeping..." : "Bedtime"}</CozyText>
          <CozyText variant="label" color="textSecondary">
            {asleep
              ? "Sleep restores energy. Wake your cat whenever you like."
              : "Turn off the lights and let your cat rest."}
          </CozyText>
        </View>
        <ActionButton
          icon=""
          iconNode={<OutlinedIcon name={asleep ? "sun" : "bed"} size={22} fill={colors.creamWhite} />}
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
