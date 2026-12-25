import { Tutorial } from "@/components/cozy/Tutorial";
import { TutorialId, TUTORIALS } from "@/data/tutorials";
import { playSfx } from "@/audio/sound";
import { ActionButton } from "@/components/cozy/ActionButton";
import { BackButton } from "@/components/cozy/BackButton";
import { CozyText } from "@/components/cozy/CozyText";
import { CurrencyPill } from "@/components/cozy/CurrencyPill";
import { GinghamHeader } from "@/components/cozy/GinghamHeader";
import { IconSource, Illustration } from "@/components/cozy/Illustration";
import { PopupCard } from "@/components/cozy/PopupCard";
import { PressableScale } from "@/components/cozy/PressableScale";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { useGame } from "@/game/GameContext";
import {
  coinsFor,
  GameId,
  getGame,
  Level,
  LEVEL_NAMES,
  starsFor,
} from "@/game/minigames/catalog";
import {
  loadRecords,
  recordKey,
  Records,
  saveRecord,
} from "@/game/minigames/records";
import { colors, radii, spacing } from "@/theme/tokens";
import { useRouter } from "expo-router";
import React, { ReactNode, useEffect, useRef, useState } from "react";
import {
  ImageBackground,
  ImageSourcePropType,
  StyleSheet,
  View,
} from "react-native";
import { Pop } from "./anim";

export interface Stat {
  icon: IconSource;
  value: string | number;
}

export interface BoardProps {
  level: Level;
  setStats: (stats: Stat[]) => void;
  end: (score: number, fish?: number) => void;
}

interface GameShellProps {
  id: GameId;
  board: (p: BoardProps) => ReactNode;
  background: ImageSourcePropType;
}

export function Stars({
  count,
  size = 14,
  animate,
}: {
  count: number;
  size?: number;
  animate?: boolean;
}) {
  return (
    <View style={styles.stars} accessibilityLabel={`${count} of 3 stars`}>
      {[0, 1, 2].map((i) => {
        const star = (
          <Illustration
            icon="fa:star"
            solid
            size={size}
            color={i < count ? "#F4C152" : colors.scrollTrack}
          />
        );

        return animate ? (
          <Pop key={i} delay={200 + i * 220} from={0}>
            {star}
          </Pop>
        ) : (
          <View key={i}>{star}</View>
        );
      })}
    </View>
  );
}

/** Everything around a mini game: header, start popup, and result popup. */
export function GameShell({ id, board, background }: GameShellProps) {
  const info = getGame(id);
  const router = useRouter();
  const game = useGame();

  const [level, setLevel] = useState<Level>(0);
  const [round, setRound] = useState(0);
  const [stats, setStats] = useState<Stat[]>([]);
  const [records, setRecords] = useState<Records>({});
  const [result, setResult] = useState<{
    score: number;
    stars: number;
    message: string;
    record: boolean;
  } | null>(null);

  const ended = useRef(false);
  const best = records[recordKey(id, level)];

  useEffect(() => {
    loadRecords().then(setRecords);
  }, [result]);

  const start = () => {
    ended.current = false;
    playSfx("start");
    setResult(null);
    setStats([]);
    setRound((r) => r + 1);
  };

  const end = (score: number, fish = 0) => {
    if (ended.current) return;

    ended.current = true;

    const stars = starsFor(info, level, score);
    playSfx(stars > 0 ? "win" : "lose");
    const reward = game.claimReward(coinsFor(stars, level, score), fish);

    setResult({
      score,
      stars,
      message: reward.message,
      record: score > (best?.score ?? 0),
    });

    saveRecord(id, level, score, stars).then(() =>
      loadRecords().then(setRecords),
    );
  };

  return (
    <View style={styles.screen}>
      <GinghamHeader>
        <BackButton />
        {stats.map((s, i) => (
          <CurrencyPill key={i} icon={s.icon} value={s.value} compact />
        ))}
      </GinghamHeader>

      <ImageBackground
        source={background}
        style={styles.area}
        resizeMode="cover"
      >
        {round > 0 ? (
          <React.Fragment key={round}>
            {board({ level, setStats, end })}
          </React.Fragment>
        ) : null}

        {round === 0 && (
          <PopupCard>
            <Illustration icon={info.icon} size={48} />

            <CozyText variant="title">{info.name}</CozyText>

            <CozyText style={styles.center}>{info.howTo}</CozyText>

            <View style={styles.levels}>
              {LEVEL_NAMES.map((name, i) => (
                <PressableScale
                  key={name}
                  onPress={() => setLevel(i as Level)}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: level === i,
                  }}
                  style={[styles.level, level === i && styles.levelOn]}
                >
                  <CozyText variant="titleSmall">{name}</CozyText>

                  <Stars
                    count={records[recordKey(id, i as Level)]?.stars ?? 0}
                    size={12}
                  />

                  <SketchBorder
                    radius={radii.button}
                    color={level === i ? colors.outline : colors.outlineSoft}
                  />
                </PressableScale>
              ))}
            </View>

            <CozyText variant="caption" color="textSecondary">
              Stars at {info.goals[level].join(" / ")} {info.unit} · Best{" "}
              {best?.score ?? 0}
            </CozyText>

            <ActionButton icon="fa:play" label="Start" onPress={start} />
          </PopupCard>
        )}

        {result && (
          <PopupCard>
            <CozyText variant="title">
              {["Good try!", "Nice!", "Great job!", "Purr-fect!"][result.stars]}
            </CozyText>

            <Stars count={result.stars} size={40} animate />

            <CozyText>
              {result.score} {info.unit}
              {result.record ? " · New best!" : ""}
            </CozyText>

            <CozyText variant="numberLarge">{result.message}</CozyText>

            <View style={styles.buttons}>
              <ActionButton
                icon="fa:rotate-right"
                label="Again"
                onPress={start}
              />

              <ActionButton
                icon="fa:sliders"
                label="Level"
                onPress={() => {
                  setResult(null);
                  setStats([]);
                  setRound(0);
                }}
              />

              <ActionButton
                icon="fa:gamepad"
                label="Games"
                onPress={() => router.back()}
              />
            </View>
          </PopupCard>
        )}
      </ImageBackground>
      {round === 0 && id in TUTORIALS ? <Tutorial id={id as TutorialId} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bgApp,
  },
  area: {
    flex: 1,
    overflow: "hidden",
  },
  center: {
    textAlign: "center",
    lineHeight: 18,
  },
  levels: {
    flexDirection: "row",
    gap: spacing.md,
    alignSelf: "stretch",
  },
  level: {
    flex: 1,
    alignItems: "center",
    gap: 3,
    paddingVertical: spacing.sm,
    borderRadius: radii.button,
    backgroundColor: colors.cardFill,
  },
  levelOn: {
    backgroundColor: colors.coral,
  },
  stars: {
    flexDirection: "row",
    gap: 2,
  },
  buttons: {
    flexDirection: "row",
    gap: spacing.md,
  },
});
