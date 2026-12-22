import { colors, radii, spacing } from "@/theme/tokens";
import React from "react";
import { StyleSheet, View } from "react-native";
import { CozyText } from "./CozyText";
import { IconSource, Illustration } from "./Illustration";
import { PressableScale } from "./PressableScale";
import { SketchBorder } from "./SketchBorder";

interface Props {
  icon: IconSource;
  value: number | string;
  onPress?: () => void;
  compact?: boolean; // narrower, so three fit beside the back button
}
export function CurrencyPill({ icon, value, onPress, compact }: Props) {
  return (
    <PressableScale onPress={onPress} disabled={!onPress} style={styles.wrap}>
      <View style={[styles.pill, compact && styles.compact]}>
        <CozyText variant="numberLarge">{value}</CozyText>
        <SketchBorder radius={radii.pill} />
      </View>
      <View style={styles.icon}>
        <Illustration icon={icon} size={ICON_SIZE} solid />
      </View>
    </PressableScale>
  );
}
const ICON_SIZE = 30;

const styles = StyleSheet.create({
  wrap: { marginLeft: spacing.sm, marginTop: 8 }, // room for the icon sticking out above
  pill: {
    height: 29,
    minWidth: 100,
    paddingLeft: 24,
    paddingRight: spacing.md,
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: colors.creamWhite,
  },
  compact: { minWidth: 78 },
  icon: {
    position: "absolute",
    left: -8,
    top: -9,
    transform: [{ rotate: "-8deg" }],
  },
});
