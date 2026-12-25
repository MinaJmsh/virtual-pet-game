import { playSfx } from "@/audio/sound";
import { ActionButton } from "@/components/cozy/ActionButton";
import { CozyText } from "@/components/cozy/CozyText";
import { Illustration } from "@/components/cozy/Illustration";
import { SketchBorder } from "@/components/cozy/SketchBorder";
import { DISH_ICONS, INGREDIENT_ICONS } from "@/data/foodIcons";
import {
  canMove,
  Dir,
  SIDE,
  slideTiles,
  spawnTile,
  Tile,
  toBoard,
} from "@/game/minigames/logic";
import { colors, radii, spacing } from "@/theme/tokens";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { BoardProps } from "./GameShell";
import { useArea, useSwipe } from "./hooks";

const FOUR_CHANCE = [0.05, 0.12, 0.22];
const EXTRA_TILE = [0, 0.12, 0.3]; // chance of a second new snack after a move
// 2, 4, 8 ... 1024
const TILES = [
  INGREDIENT_ICONS.flour,
  INGREDIENT_ICONS.egg,
  DISH_ICONS.steamed_bun,
  DISH_ICONS.piggy_bun,
  DISH_ICONS.dumpling,
  DISH_ICONS.salmon_rice_ball,
  DISH_ICONS.curry_rice,
  DISH_ICONS.sukiyaki,
  DISH_ICONS.hot_pot,
  DISH_ICONS.army_stew,
];
const tileIcon = (v: number) =>
  TILES[Math.min(TILES.length - 1, Math.log2(v) - 1)];

const SLIDE_MS = 130;

/** One snack tile: glides to its new cell; new and merged tiles pop in once the slide is done. */
function TileView({ tile, cell }: { tile: Tile; cell: number }) {
  const x = (tile.pos % SIDE) * cell;
  const y = Math.floor(tile.pos / SIDE) * cell;
  const at = useRef(new Animated.ValueXY({ x, y })).current;
  const show = useRef(new Animated.Value(tile.born ? 0 : 1)).current;

  useEffect(() => {
    Animated.timing(at, {
      toValue: { x, y },
      duration: SLIDE_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [x, y, at]);
  useEffect(() => {
    if (!tile.born) return;
    Animated.spring(show, {
      toValue: 1,
      delay: SLIDE_MS - 30,
      friction: 5,
      tension: 170,
      useNativeDriver: true,
    }).start();
  }, [show, tile.born]);

  const scale = show.interpolate({
    inputRange: [0, 1],
    outputRange: [tile.born === "merge" ? 0.6 : 0.1, 1],
  });
  const opacity = show.interpolate({
    inputRange: [0, 0.05, 1],
    outputRange: [0, 1, 1],
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: spacing.xs,
        top: spacing.xs,
        width: cell,
        height: cell,
        padding: spacing.xs,
        zIndex: tile.gone ? 1 : 2,
        transform: at.getTranslateTransform(),
      }}
    >
      <Animated.View
        style={[
          styles.tile,
          styles.filled,
          tile.v >= 32 && styles.warm,
          { opacity, transform: [{ scale }] },
        ]}
      >
        <Illustration icon={tileIcon(tile.v)} size={cell * 0.55} />
        <CozyText variant="numberLarge">{tile.v}</CozyText>
        <SketchBorder radius={radii.button} />
      </Animated.View>
    </Animated.View>
  );
}

export function MergeBoard({ level, setStats, end }: BoardProps) {
  const [area, onLayout] = useArea();
  const nextId = useRef(3);
  const [game, setGame] = useState(() => ({
    tiles: spawnTile(spawnTile([], 1, 0), 2, 0),
    score: 0,
  }));
  const [undo, setUndo] = useState<typeof game | null>(null);
  const [undoUsed, setUndoUsed] = useState(false);
  const over = useRef(false);
  const board = toBoard(game.tiles);
  const top = Math.max(...board);

  useEffect(() => {
    setStats([
      { icon: "fa:star@gold", value: game.score },
      { icon: tileIcon(top), value: top },
    ]);
    if (over.current) return;
    if (!canMove(board)) {
      over.current = true;
      // a short pause so the last move can be seen
      const t = setTimeout(() => end(game.score), 600);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game]);

  const move = (dir: Dir) => {
    if (over.current) return;
    const res = slideTiles(game.tiles, dir, nextId.current);
    if (!res.moved) return;
    playSfx(res.gained > 0 ? "merge" : "whoosh");
    if (!undoUsed) setUndo(game);
    let tiles = spawnTile(res.tiles, res.nextId, FOUR_CHANCE[level]);
    nextId.current = res.nextId + 1;
    if (Math.random() < EXTRA_TILE[level]) {
      tiles = spawnTile(tiles, nextId.current, FOUR_CHANCE[level]);
      nextId.current += 1;
    }
    setGame({ tiles, score: game.score + res.gained });
  };
  const swipe = useSwipe(move);
  const size = Math.max(0, Math.min(area.w - 24, area.h - 150));
  // size includes the board padding on both sides
  const cell = (size - spacing.sm) / SIDE;

  return (
    <View style={styles.field} onLayout={onLayout} {...swipe}>
      <View style={styles.goal}>
        <CozyText variant="label" color="textSecondary">
          Keep merging until the board is full
        </CozyText>
      </View>
      <View style={[styles.board, { width: size, height: size }]}>
        {board.map((_, i) => (
          <View
            key={i}
            style={{ width: cell, height: cell, padding: spacing.xs }}
          >
            <View style={styles.tile} />
          </View>
        ))}
        {size > 0 &&
          game.tiles.map((t) => <TileView key={t.id} tile={t} cell={cell} />)}
        <SketchBorder radius={radii.cell} />
      </View>
      <ActionButton
        icon="fa:rotate-left"
        label={undoUsed ? "Used" : "Undo"}
        disabled={undoUsed || !undo}
        onPress={() => {
          if (!undo || over.current) return;
          setGame({
            ...undo,
            tiles: undo.tiles
              .filter((t) => !t.gone)
              .map((t) => ({ ...t, born: undefined })),
          });
          setUndo(null);
          setUndoUsed(true);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    backgroundColor: "transparent",
  },
  goal: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: spacing.xs,
    borderRadius: radii.cell,
    backgroundColor: colors.pinkLight,
  },
  tile: {
    flex: 1,
    borderRadius: radii.button,
    backgroundColor: colors.bgApp,
    alignItems: "center",
    justifyContent: "center",
  },
  filled: { backgroundColor: colors.creamWhite },
  warm: { backgroundColor: colors.coral },
});
