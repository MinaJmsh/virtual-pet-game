import { ActionButton } from "@/components/cozy/ActionButton";
import { spacing } from "@/theme/tokens";
import React from "react";
import { StyleSheet, View } from "react-native";

const ICONS = {
  cook: require("@/assets/icons/pot.png"),
  decorate: require("@/assets/icons/vase.png"),
  dress: require("@/assets/icons/dress.png"),
  shop: require("@/assets/icons/shop.png"),
};

interface Props {
  onCook: () => void;
  onDecorate: () => void;
  onAppearance: () => void;
  onShop: () => void;
}

/** Menu buttons only. Care activities (feed, wash, sleep, play) happen inside the rooms. */
export function ActionBar({ onCook, onDecorate, onAppearance, onShop }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.slot}>
        <ActionButton fill icon={ICONS.cook} label="Cook" onPress={onCook} />
      </View>
      <View style={styles.slot}>
        <ActionButton
          fill
          icon={ICONS.decorate}
          label="Decorate"
          onPress={onDecorate}
        />
      </View>
      <View style={styles.slot}>
        <ActionButton fill icon={ICONS.dress} label="Appearance" onPress={onAppearance} />
      </View>
      <View style={styles.slot}>
        <ActionButton fill icon={ICONS.shop} label="Shop" onPress={onShop} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "center", gap: spacing.md },
  slot: { flex: 1, maxWidth: 78 },
});
