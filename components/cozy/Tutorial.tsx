import { CatBody } from "@/components/minigames/CatArt";
import { TutorialId, TutorialPage, TUTORIALS } from "@/data/tutorials";
import { markTutorialSeen, useSeenTutorials } from "@/game/tutorialStore";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { CozyText } from "./CozyText";
import { Illustration } from "./Illustration";
import { PressableScale } from "./PressableScale";
import { SketchBorder } from "./SketchBorder";

function Pages({ id }: { id: TutorialId }) {
  const pages: TutorialPage[] = TUTORIALS[id];
  const [index, setIndex] = useState(0);
  const page = pages[index];
  const last = index === pages.length - 1;
  const done = () => markTutorialSeen(id);

  return (
    <Animated.View entering={FadeIn.duration(200)} style={styles.overlay}>
      <Animated.View entering={ZoomIn.duration(220)} style={styles.card}>
        {page.icon ? (
          <View style={styles.bubble}>
            <Illustration icon={page.icon} solid size={28} />
            <SketchBorder radius={28} />
          </View>
        ) : (
          <CatBody pose="happy" width={110} />
        )}
        <CozyText variant="title">{page.title}</CozyText>
        <CozyText style={styles.text}>{page.text}</CozyText>

        {pages.length > 1 ? (
          <View style={styles.dots}>
            {pages.map((_, i) => (
              <Illustration key={i} icon="fa:paw" solid size={11} color={i === index ? colors.coralPressed : colors.scrollTrack} />
            ))}
          </View>
        ) : null}

        <PressableScale
          onPress={() => (last ? done() : setIndex(index + 1))}
          accessibilityRole="button"
          style={styles.next}
        >
          <CozyText variant="titleSmall">{last ? "Got it!" : "Next"}</CozyText>
          <SketchBorder radius={radii.pill} />
        </PressableScale>
        {!last ? (
          <PressableScale onPress={done} accessibilityRole="button">
            <CozyText variant="caption" color="textSecondary">Skip</CozyText>
          </PressableScale>
        ) : null}
        <SketchBorder radius={radii.cell} />
      </Animated.View>
    </Animated.View>
  );
}

/** Shows a tutorial once. Place it last inside a full-screen parent. */
export function Tutorial({ id }: { id: TutorialId }) {
  const seen = useSeenTutorials();
  if (!seen || seen.includes(id)) return null;
  return <Pages key={id} id={id} />;
}

/** The welcome guide comes first; after it, the tip for wherever the player is. */
export function HomeTutorial({ tip }: { tip: TutorialId }) {
  const seen = useSeenTutorials();
  if (!seen) return null;
  return <Tutorial id={seen.includes("welcome") ? tip : "welcome"} />;
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 80,
    backgroundColor: colors.backdrop,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
  },
  card: {
    width: "100%",
    maxWidth: 240,
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: "center",
    borderRadius: radii.cell,
    backgroundColor: colors.bgApp,
  },
  next: {
    paddingHorizontal: spacing.xl,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.coral,
  },
  bubble: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.pinkLight,
    alignItems: "center",
    justifyContent: "center",
  },
  text: { textAlign: "center", lineHeight: 17 },
  dots: { flexDirection: "row", gap: spacing.xs },
});
