import { COIN_ICON } from "@/data/currencyIcons";
import React from "react";
import { StyleSheet, View } from "react-native";
import { CozyText } from "./CozyText";
import { Illustration } from "./Illustration";

/** Coin picture + price, with an optional extra bit of text ("x3", "You have 2"). */
export function PriceTag({ price, extra }: { price: number; extra?: string }) {
  return (
    <View style={styles.row}>
      <Illustration icon={COIN_ICON} size={16} />
      <CozyText variant="caption" color="textSecondary">
        {price}
        {extra ? ` · ${extra}` : ""}
      </CozyText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
});
