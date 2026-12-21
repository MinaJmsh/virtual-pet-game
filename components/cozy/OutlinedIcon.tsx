import { colors } from "@/theme/tokens";
import { FontAwesome6 } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, View } from "react-native";
import { FaIconName } from "./CategoryPill";

interface Props {
  name: FaIconName;
  size?: number;
  fill: string;
  outline?: string;
  thickness?: number;
}

/** FontAwesome icon with a brown outline: brown copies around the icon, the fill copy on top. */
export function OutlinedIcon({
  name,
  size = 24,
  fill,
  outline = colors.outline,
  thickness = 1.6,
}: Props) {
  const t = thickness;
  const d = t * 0.75; // diagonals a bit shorter so the outline stays even
  const offsets: [number, number][] = [
    [t, 0],
    [-t, 0],
    [0, t],
    [0, -t],
    [d, d],
    [-d, d],
    [d, -d],
    [-d, -d],
  ];
  // Wider than tall, so wide glyphs (shirt, house) are never clipped.
  const boxW = Math.ceil(size * 1.4);
  const boxH = Math.ceil(size * 1.2);
  const W = boxW + t * 2;
  const H = boxH + t * 2;

  const layer = (dx: number, dy: number) => ({
    left: t + dx,
    top: t + dy,
    width: boxW,
    height: boxH,
  });

  return (
    <View style={{ width: W, height: H }} pointerEvents="none">
      {offsets.map(([dx, dy], i) => (
        <View key={i} style={[styles.layer, layer(dx, dy)]}>
          <FontAwesome6 name={name} size={size} color={outline} />
        </View>
      ))}
      <View style={[styles.layer, layer(0, 0)]}>
        <FontAwesome6 name={name} size={size} color={fill} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
});
