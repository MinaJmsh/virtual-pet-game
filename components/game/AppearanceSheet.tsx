import { AddCell } from "@/components/cozy/AddCell";
import { BottomSheet } from "@/components/cozy/BottomSheet";
import { CozyList } from "@/components/cozy/CozyList";
import { GridCell } from "@/components/cozy/GridCell";
import { CAT_IMAGES, Skin, SKINS } from "@/data/catSprites";
import { useGame } from "@/game/GameContext";
import { spacing } from "@/theme/tokens";
import { padToColumns } from "@/utils/padToColumns";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, View } from "react-native";

interface Props {
  bodyHeight: number;
  onClose: () => void;
  onToast: (message: string) => void;
}

/** Appearance mode: pick one of the cat skins you own. */
export function AppearanceSheet({ bodyHeight, onClose, onToast }: Props) {
  const game = useGame();
  const router = useRouter();
  const { skin, ownedSkins } = game.state;
  const owned = SKINS.filter((s) => ownedSkins.includes(s.id));
  const cells = padToColumns<Skin | "add">([...owned, "add"], 3);

  return (
    <BottomSheet
      tabs={[{ key: "appearance", icon: "fa:paw" }]}
      activeTab="appearance"
      onTabChange={() => {}}
      collapsed={false}
      onToggleCollapsed={onClose}
      bodyHeight={bodyHeight}
    >
      <CozyList
        data={cells}
        numColumns={3}
        keyExtractor={(c, i) => (c === "add" ? "add" : (c?.id ?? `pad-${i}`))}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => {
          if (item === null) return <View style={{ flex: 1 }} />;
          if (item === "add")
            return (
              <AddCell
                label="Get more skins in the shop"
                onPress={() => router.push({ pathname: "/shop", params: { tab: "skins" } })}
              />
            );
          return (
            <GridCell
              icon={CAT_IMAGES[item.id].thumb}
              name={item.name}
              selected={skin === item.id}
              statusLabel={skin === item.id ? "In Use" : undefined}
              onPress={() => onToast(game.wearSkin(item.id).message)}
            />
          );
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm },
  grid: { padding: spacing.sm, paddingRight: 18, gap: spacing.sm },
});
