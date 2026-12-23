import { colors, radii } from "@/theme/tokens";
import React, { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { CozyText } from "./CozyText";
import { IconSource, Illustration } from "./Illustration";
import { PressableScale } from "./PressableScale";
import { SketchBorder } from "./SketchBorder";

interface Props {
  icon: IconSource;
  iconNode?: ReactNode; // custom icon drawn instead of `icon` (e.g. an OutlinedIcon)
  label: string;
  onPress: () => void;
  disabled?: boolean;
  fill?: boolean; // take the full width of the parent (used for the evenly sized bottom bar)
}

/** The one primary-action button (Cook, Buy, Use, Feed...). Only icon and caption change. */
export function ActionButton({ icon, iconNode, label, onPress, disabled, fill }: Props) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={[styles.base, fill && styles.fill, disabled && styles.disabled]}
      pressedStyle={styles.pressed}
    >
      <View style={{ opacity: disabled ? 0.45 : 1 }}>
        {iconNode ?? (
          <Illustration
            icon={icon}
            size={28}
            color={disabled ? colors.disabledText : colors.outline}
          />
        )}
      </View>
      <CozyText
        variant="caption"
        color={disabled ? "disabledText" : "textPrimary"}
      >
        {label}
      </CozyText>
      <SketchBorder
        radius={radii.button}
        color={disabled ? colors.outlineSoft : colors.outline}
      />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    minWidth: 58,
    height: 55,
    paddingHorizontal: 4,
    borderRadius: radii.button,
    backgroundColor: colors.coral,
    alignItems: "center",
    justifyContent: "center",
  },
  fill: { width: "100%" },
  pressed: { backgroundColor: colors.coralPressed },
  disabled: { backgroundColor: colors.disabledFill },
});
