import { colors, radii } from "@/theme/tokens";
import { FontAwesome6 } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet } from "react-native";
import { PressableScale } from "./PressableScale";
import { SketchBorder } from "./SketchBorder";

export function BackButton({ onPress }: { onPress?: () => void }) {
  const router = useRouter();
  return (
    <PressableScale
      onPress={onPress ?? (() => router.back())}
      style={styles.button}
      accessibilityLabel="Back"
      accessibilityRole="button"
    >
      <FontAwesome6 name="chevron-left" size={14} color={colors.accentRed} />
      <SketchBorder radius={radii.small} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 30,
    height: 30,
    borderRadius: radii.small,
    backgroundColor: colors.creamWhite,
    alignItems: "center",
    justifyContent: "center",
  },
});
