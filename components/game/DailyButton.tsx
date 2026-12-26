import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { PressableScale } from "@/components/cozy/PressableScale";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { COIN_ICON } from "@/data/currencyIcons";
import { dayKey, GIFT_COINS, giftReady, nextStreak, today, WISH_COINS, WISHES, wishesFor } from "@/game/daily";
import { useGame } from "@/game/GameContext";
import { offerReminders } from "@/game/reminders";
import { useSeenTutorials } from "@/game/tutorialStore";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useEffect, useState } from "react";
import { Modal, StyleSheet, View } from "react-native";

const GIFT_ICON = require("@/assets/icons/daily/gift.png");

let openedFor = ""; // the panel pops up by itself only once a day

function Pill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale onPress={onPress} style={styles.pill} accessibilityRole="button">
      <CozyText variant="caption">{label}</CozyText>
      <SketchBorder radius={radii.pill} />
    </PressableScale>
  );
}

/** Gift button on the home screen, with today's gift and three wishes. */
export function DailyButton({ tip }: { tip: string }) {
  const game = useGame();
  const [open, setOpen] = useState(false);
  const seen = useSeenTutorials();
  const now = Date.now();
  const daily = today(game.state.daily, now);
  const ready = giftReady(game.state.daily, now);
  const wishes = wishesFor(daily.day);
  const canClaim = wishes.some((id) => !daily.claimed.includes(id) && (daily.progress[id] ?? 0) >= WISHES[id].goal);

  // Position in the 7-day row: how many boxes are ticked, and which one is next.
  const streak = ready ? nextStreak(game.state.daily, now) : game.state.daily.streak;
  const slot = (Math.max(1, streak) - 1) % GIFT_COINS.length;
  const ticked = ready ? slot : slot + 1;

  // Wait until the tutorials for this screen are done.
  const tutorialsDone = !!seen && seen.includes("welcome") && seen.includes(tip);
  useEffect(() => {
    const day = dayKey(new Date());
    if (tutorialsDone && ready && openedFor !== day) {
      openedFor = day;
      setOpen(true);
    }
  }, [tutorialsDone, ready]);

  return (
    <>
      <PressableScale onPress={() => setOpen(true)} style={styles.button} accessibilityRole="button" accessibilityLabel="Daily gift and wishes">
        <Illustration icon={GIFT_ICON} size={25} />
        <SketchBorder radius={radii.small} />
        {ready || canClaim ? <View style={styles.dot} /> : null}
      </PressableScale>

      <Modal visible={open} transparent statusBarTranslucent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <CozyText variant="titleSmall">Daily gift · day {Math.max(1, streak)}</CozyText>
            <View style={styles.days}>
              {GIFT_COINS.map((coins, i) => (
                <View key={i} style={[styles.day, i < ticked && styles.dayDone, ready && i === slot && styles.dayNext]}>
                  <Illustration icon={i < ticked ? "fa:check" : i === 6 ? GIFT_ICON : COIN_ICON} solid size={16} />
                  <CozyText variant="caption">{coins}</CozyText>
                </View>
              ))}
            </View>
            {ready ? (
              <Pill
                label="Open gift"
                onPress={() => {
                  game.claimGift();
                  offerReminders();
                }}
              />
            ) : (
              <CozyText variant="caption" color="textSecondary">Next gift tomorrow</CozyText>
            )}

            <CozyText variant="titleSmall">Today&apos;s wishes</CozyText>
            {wishes.map((id) => {
              const wish = WISHES[id];
              const count = Math.min(wish.goal, daily.progress[id] ?? 0);
              return (
                <View key={id} style={styles.wish}>
                  <Illustration icon={wish.icon} solid size={16} />
                  <CozyText variant="caption" style={styles.wishText}>{wish.text}</CozyText>
                  {daily.claimed.includes(id) ? (
                    <Illustration icon="fa:check" solid size={16} />
                  ) : count >= wish.goal ? (
                    <Pill label={`+${WISH_COINS}`} onPress={() => game.claimWish(id)} />
                  ) : (
                    <CozyText variant="caption" color="textSecondary">{count}/{wish.goal}</CozyText>
                  )}
                </View>
              );
            })}

            <Pill label="Close" onPress={() => setOpen(false)} />
            <SketchBorder radius={radii.cell} />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 34,
    height: 34,
    borderRadius: radii.small,
    backgroundColor: colors.creamWhite,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { position: "absolute", top: -3, right: -3, width: 10, height: 10, borderRadius: 5, zIndex: 1, backgroundColor: colors.accentRed },
  backdrop: { flex: 1, backgroundColor: colors.backdrop, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  card: { width: "100%", maxWidth: 270, padding: spacing.md, gap: spacing.sm, alignItems: "center", borderRadius: radii.cell, backgroundColor: colors.bgApp },
  days: { flexDirection: "row", alignSelf: "stretch", gap: 3 },
  day: { flex: 1, alignItems: "center", paddingVertical: 4, gap: 2, borderRadius: radii.small, backgroundColor: colors.creamWhite },
  dayDone: { backgroundColor: colors.pinkLight },
  dayNext: { backgroundColor: colors.coral },
  wish: { alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: 34, paddingHorizontal: spacing.sm, borderRadius: radii.small, backgroundColor: colors.creamWhite },
  wishText: { flex: 1 },
  pill: { paddingHorizontal: spacing.lg, paddingVertical: 4, borderRadius: radii.pill, backgroundColor: colors.coral },
});
