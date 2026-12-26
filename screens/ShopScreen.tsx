import { LevelBadge } from "@/components/game/LevelBadge";
import { levelInfo, unlockLevel } from "@/game/levels";
import { BackButton } from "@/components/cozy/BackButton";
import { CategoryPill, FaIconName } from "@/components/cozy/CategoryPill";
import { CozyList } from "@/components/cozy/CozyList";
import { CurrencyPill } from "@/components/cozy/CurrencyPill";
import { FolderTab, FolderTabRow } from "@/components/cozy/FolderTabRow";
import { GinghamHeader } from "@/components/cozy/GinghamHeader";
import { GridCell } from "@/components/cozy/GridCell";
import { IconSource } from "@/components/cozy/Illustration";
import { PriceTag } from "@/components/cozy/PriceTag";
import { Toast } from "@/components/cozy/Toast";
import { ShopAction, ShopActionBar } from "@/components/game/ShopActionBar";
import { CAT_IMAGES, SKINS } from "@/data/catSprites";
import { COIN_ICON } from "@/data/currencyIcons";
import { SHOP_ITEMS } from "@/data/items";
import { INGREDIENTS } from "@/data/recipes";
import { useGame } from "@/game/GameContext";
import { RoomId, SkinId } from "@/game/types";
import { useToast } from "@/hooks/use-toast";
import { colors, spacing } from "@/theme/tokens";
import { padToColumns } from "@/utils/padToColumns";
import { useLocalSearchParams } from "expo-router";
import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

type MainTab = "skins" | "decor" | "food";

const TABS: FolderTab[] = [
  { key: "skins", icon: "fa:paw" },
  { key: "decor", icon: "fa:couch" },
  { key: "food", icon: "fa:carrot" },
];

// Same order as the rooms in the game.
const DECOR_CATS: { key: RoomId; icon: FaIconName; label: string }[] = [
  { key: "kitchen", icon: "utensils", label: "Kitchen" },
  { key: "playroom", icon: "gamepad", label: "Playroom" },
  { key: "bathroom", icon: "bath", label: "Bathroom" },
  { key: "bedroom", icon: "bed", label: "Bedroom" },
];

interface Entry {
  id: string;
  name: string;
  description: string;
  icon: IconSource;
  price: number;
}

export default function ShopScreen() {
  const game = useGame();
  const { state } = game;
  const { message, show } = useToast();

  // The "+" cells in Decorate / Dress open the shop on the matching tab and category.
  const params = useLocalSearchParams<{ tab?: string; cat?: string }>();
  const startTab: MainTab = TABS.some((t) => t.key === params.tab)
    ? (params.tab as MainTab)
    : "skins";

  const [tab, setTab] = useState<MainTab>(startTab);
  const [decorCat, setDecorCat] = useState<RoomId>(
    startTab === "decor"
      ? (DECOR_CATS.find((c) => c.key === params.cat)?.key ?? "kitchen")
      : "kitchen",
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const entries = useMemo<Entry[]>(() => {
    if (tab === "skins")
      return SKINS.map((s) => ({ ...s, icon: CAT_IMAGES[s.id].thumb }));
    if (tab === "decor") return SHOP_ITEMS.filter((i) => i.room === decorCat);
    return Object.values(INGREDIENTS).filter(
      (i): i is typeof i & { price: number } => i.price !== undefined,
    );
  }, [tab, decorCat]);

  // What you can buy first, then by the level that unlocks it.
  const data = useMemo(
    () => padToColumns([...entries].sort((a, b) => unlockLevel(a.id) - unlockLevel(b.id)), 3),
    [entries],
  );
  const selected = entries.find((e) => e.id === selectedId) ?? null;

  const isEquipped = (id: string) => tab === "skins" && state.skin === id;
  const isOwned = (id: string) =>
    tab === "skins"
      ? state.ownedSkins.includes(id as SkinId)
      : state.ownedItems.includes(id);
  const have = (id: string) => state.ingredients[id] ?? 0;

  const { level } = levelInfo(state.xp);
  // Things you already own are never locked.
  const isLocked = (id: string) =>
    unlockLevel(id) > level && (tab === "food" || !isOwned(id));

  // What the bottom bar offers for the selected entry.
  let subtitle: React.ReactNode = "";
  let action: ShopAction | null = null;
  if (selected) {
    const canAfford = state.coins >= selected.price;
    if (isLocked(selected.id)) {
      subtitle = `Unlocks at level ${unlockLevel(selected.id)}`;
      action = { icon: "fa:lock", label: "Locked", disabled: true, onPress: () => {} };
    } else if (tab === "food") {
      subtitle = (
        <PriceTag
          price={selected.price}
          extra={`You have ${have(selected.id)}`}
        />
      );
      action = {
        icon: "fa:bag-shopping",
        label: "Buy",
        disabled: !canAfford,
        onPress: () => show(game.buyIngredient(selected.id).message),
      };
    } else if (!isOwned(selected.id)) {
      subtitle = <PriceTag price={selected.price} />;
      action = {
        icon: "fa:bag-shopping",
        label: "Buy",
        disabled: !canAfford,
        onPress: () =>
          show(
            (tab === "skins"
              ? game.buySkin(selected.id as SkinId)
              : game.buy(selected.id)
            ).message,
          ),
      };
    } else if (tab === "skins") {
      const worn = isEquipped(selected.id);
      subtitle = "Owned";
      action = {
        icon: "fa:circle-check",
        label: worn ? "In Use" : "Use",
        disabled: worn,
        onPress: () => show(game.wearSkin(selected.id as SkinId).message),
      };
    } else {
      subtitle = "Owned · place it with Decorate";
      action = {
        icon: "fa:house",
        label: "Owned",
        disabled: true,
        onPress: () => {},
      };
    }
  }

  const pills =
    tab === "decor"
      ? DECOR_CATS.map((c) => ({
          key: c.key,
          icon: c.icon,
          label: c.label,
          active: c.key === decorCat,
          onPress: () => {
            setDecorCat(c.key);
            setSelectedId(null);
          },
        }))
      : [];

  return (
    <View style={styles.screen}>
      <GinghamHeader withTab>
        <BackButton />
        <LevelBadge />
        <CurrencyPill icon={COIN_ICON} value={state.coins} />
      </GinghamHeader>
      <FolderTabRow
        tabs={TABS}
        activeKey={tab}
        onChange={(k) => {
          setTab(k as MainTab);
          setSelectedId(null);
        }}
        overlap
      />

      {pills.length > 0 ? (
        <View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pills}
          >
            {pills.map((p) => (
              <CategoryPill
                key={p.key}
                icon={p.icon}
                label={p.label}
                active={p.active}
                onPress={p.onPress}
              />
            ))}
          </ScrollView>
        </View>
      ) : null}

      <CozyList
        data={data}
        numColumns={3}
        key={`${tab}-${decorCat}`}
        keyExtractor={(item, i) => item?.id ?? `pad-${i}`}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => {
          if (!item) return <View style={{ flex: 1 }} />;
          const caption = isLocked(item.id) ? (
              `Level ${unlockLevel(item.id)}`
            ) : tab === "food" ? (
              <PriceTag price={item.price} extra={`x${have(item.id)}`} />
            ) : isOwned(item.id) ? (
              "Owned"
            ) : (
              <PriceTag price={item.price} />
            );
          return (
            <GridCell
              icon={isLocked(item.id) ? "fa:lock@outlineSoft" : item.icon}
              name={item.name}
              selected={item.id === selectedId}
              statusLabel={
                tab !== "food" && isEquipped(item.id) ? "In Use" : undefined
              }
              caption={caption}
              onPress={() => setSelectedId(item.id)}
            />
          );
        }}
      />

      <ShopActionBar item={selected} subtitle={subtitle} action={action} />
      <Toast message={message} top={130} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp },
  pills: { padding: spacing.sm, gap: spacing.sm },
  row: { gap: spacing.sm },
  grid: { padding: spacing.sm, paddingRight: 18, gap: spacing.sm },
});
