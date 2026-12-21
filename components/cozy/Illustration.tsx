import { ColorName, colors } from "@/theme/tokens";
import { FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { Image, ImageSourcePropType, Text, View } from "react-native";

/**
 * An icon is either an image (require("...")) or a string:
 *   "fa:crown"        a FontAwesome 6 icon, in the default brown
 *   "fa:crown@gold"   the same icon in a colour from theme/tokens.ts
 */
export type IconSource = string | ImageSourcePropType;
export type FaIconName = React.ComponentProps<typeof FontAwesome6>["name"];

interface Props {
  icon: IconSource;
  size?: number;
  solid?: boolean; // filled style of an "fa:" icon (some icons are outlines without it)
  color?: string; // overrides the colour of an "fa:" icon (images ignore it)
}

/** One place to render art. */
export function Illustration({ icon, size = 32, color, solid }: Props) {
  if (size <= 0) return null; // e.g. before a board is measured: Android rejects a font size of 0
  if (typeof icon === "string") {
    if (icon.startsWith("fa:")) {
      const [name, key] = icon.slice(3).split("@");
      const tint =
        color ??
        (key && key in colors ? colors[key as ColorName] : colors.textPrimary);
      return (
        <View
          style={{
            width: size,
            height: size,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <FontAwesome6 name={name as FaIconName} solid={solid} size={size * 0.78} color={tint} />
        </View>
      );
    }
    // plain text (not an icon name): shown as-is
    return (
      <Text style={{ fontSize: size * 0.8, lineHeight: size, width: size, textAlign: "center" }}>
        {icon}
      </Text>
    );
  }
  return <Image source={icon} style={{ width: size, height: size }} resizeMode="contain" />;
}
