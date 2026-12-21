import { ActionButton } from "@/components/cozy/ActionButton";
import { BackButton } from "@/components/cozy/BackButton";
import { CozyList } from "@/components/cozy/CozyList";
import { CozyText } from "@/components/cozy/CozyText";
import { CurrencyPill } from "@/components/cozy/CurrencyPill";
import { FolderTabRow } from "@/components/cozy/FolderTabRow";
import { GinghamHeader } from "@/components/cozy/GinghamHeader";
import { Illustration } from "@/components/cozy/Illustration";
import { RowCard } from "@/components/cozy/RowCard";
import { Stars } from "@/components/minigames/GameShell";
import { GAMES } from "@/game/minigames/catalog";
import { loadRecords, recordKey, Records } from "@/game/minigames/records";
import { useGame } from "@/game/GameContext";
import { colors, spacing } from "@/theme/tokens";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { COIN_ICON, FISH_ICON } from "@/data/currencyIcons";

/** Mini games menu, opened from the bar at the bottom of the playroom. */
export default function GamesScreen() {
  const router = useRouter();
  const { state } = useGame();
  const [records, setRecords] = useState<Records>({});
  useFocusEffect(
    useCallback(() => {
      loadRecords().then(setRecords);
    }, []),
  );
  return (
    <View style={styles.screen}>
      <GinghamHeader withTab>
        <BackButton />
        <CurrencyPill icon={COIN_ICON} value={state.coins} />
        <CurrencyPill icon={FISH_ICON} value={state.ingredients.fish ?? 0} />
      </GinghamHeader>
      <FolderTabRow tabs={[{ key: "games", icon: "fa:gamepad" }]} activeKey="games" onChange={() => {}} overlap />
      <CozyList
        data={GAMES}
        keyExtractor={(g) => g.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <RowCard>
            <Illustration icon={item.icon} size={48} />
            <View style={styles.middle}>
              <CozyText variant="title">{item.name}</CozyText>
              <CozyText variant="label" color="textSecondary">{item.blurb}</CozyText>
              <Stars count={Math.max(...([0, 1, 2] as const).map((l) => records[recordKey(item.id, l)]?.stars ?? 0))} />
            </View>
            <ActionButton icon="fa:play" label="Play" onPress={() => router.push(`/${item.id}`)} />
          </RowCard>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp },
  list: { padding: spacing.sm, paddingRight: 18, gap: spacing.sm },
  middle: { flex: 1, gap: spacing.xs },
});
