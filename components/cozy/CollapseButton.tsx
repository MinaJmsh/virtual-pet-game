import { colors, radii } from "@/theme/tokens";
import { FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { StyleSheet } from "react-native";
import { PressableScale } from "./PressableScale";
import { SketchBorder } from "./SketchBorder";

export function CollapseButton({
  collapsed,
  onPress,
}: {
  collapsed: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={collapsed ? "Show panel" : "Hide panel"}
      style={styles.button}
    >
      <FontAwesome6
        name={collapsed ? "chevron-up" : "chevron-down"}
        size={12}
        color={colors.accentRed}
      />
      <SketchBorder radius={radii.small} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 28,
    height: 28,
    borderRadius: radii.small,
    backgroundColor: colors.creamWhite,
    alignItems: "center",
    justifyContent: "center",
  },
});
