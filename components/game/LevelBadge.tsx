import { CozyText } from "@/components/cozy/CozyText";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { useGame } from "@/game/GameContext";
import { levelInfo } from "@/game/levels";
import { colors } from "@/theme/tokens";
import React from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

const SIZE = 40;
const RING = 5; // thickness of the progress ring
const R = (SIZE - RING) / 2;
const LENGTH = 2 * Math.PI * R;

/** The level number inside a ring that fills up with XP. */
export function LevelBadge() {
  const { level, into, need, progress } = levelInfo(useGame().state.xp);
  return (
    <View
      style={styles.badge}
      accessible
      accessibilityLabel={`Level ${level}, ${into} of ${need} XP`}
    >
      <Svg width={SIZE} height={SIZE} style={StyleSheet.absoluteFill}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill={colors.creamWhite}
          stroke={colors.scrollTrack}
          strokeWidth={RING}
        />
        {progress > 0 ? (
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            stroke={colors.coralPressed}
            strokeWidth={RING}
            strokeLinecap="round"
            strokeDasharray={`${LENGTH} ${LENGTH}`}
            strokeDashoffset={LENGTH * (1 - progress)}
            // start filling from the top
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        ) : null}
      </Svg>
      <CozyText variant="numberLarge">{level}</CozyText>
      <SketchBorder radius={SIZE / 2} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
});
