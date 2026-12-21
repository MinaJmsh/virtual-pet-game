import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { CozyText } from "./CozyText";

const COIN = require("@/assets/icons/currency/coin.png");

interface Props {
  amount: number | string;
  /** Extra text after the amount, e.g. "· You have 3" */
  suffix?: string;
  size?: number;
  color?: React.ComponentProps<typeof CozyText>["color"];
}

export function CoinAmount({ amount, suffix, size = 14, color }: Props) {
  return (
    <View style={styles.row}>
      <Image
        source={COIN}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
      <CozyText variant="caption" color={color}>
        {amount}
        {suffix ? ` ${suffix}` : ""}
      </CozyText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
});
