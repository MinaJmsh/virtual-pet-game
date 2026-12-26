import { playSfx } from "@/audio/sound";
import { ArrowButton } from "@/components/cozy/ArrowButton";
import { CozyText } from "@/components/cozy/CozyText";
import { CurrencyPill } from "@/components/cozy/CurrencyPill";
import { TAB_ROW_HEIGHT } from "@/components/cozy/FolderTabRow";
import { GinghamHeader } from "@/components/cozy/GinghamHeader";
import { IconSource, Illustration } from "@/components/cozy/Illustration";
import { SettingsButton } from "@/components/cozy/SettingsButton";
import { SHELF_HEIGHT } from "@/components/cozy/ShelfBar";
import { SketchBorder, SketchLine } from "@/components/cozy/SketchBorder";
import { Toast } from "@/components/cozy/Toast";
import { HomeTutorial } from "@/components/cozy/Tutorial";
import { ActionBar } from "@/components/game/ActionBar";
import { AppearanceSheet } from "@/components/game/AppearanceSheet";
import { BathShelf } from "@/components/game/BathShelf";
import { BubbleCloud } from "@/components/game/BubbleCloud";
import { CatDisplay, CatReaction } from "@/components/game/CatDisplay";
import { DailyButton } from "@/components/game/DailyButton";
import { DecorateSheet } from "@/components/game/DecorateSheet";
import { FurnitureLayer } from "@/components/game/FurnitureLayer";
import { GamesShelf } from "@/components/game/GamesShelf";
import { LevelBadge } from "@/components/game/LevelBadge";
import { MealShelf } from "@/components/game/MealShelf";
import { NeedsPanel } from "@/components/game/NeedsPanel";
import { RoomBackground } from "@/components/game/RoomBackground";
import { SleepShelf } from "@/components/game/SleepShelf";
import { BATH_STEPS } from "@/data/bathSteps";
import { CAT_CANVAS, CAT_GROUND_Y } from "@/data/catSprites";
import { COIN_ICON } from "@/data/currencyIcons";
import { FURNITURE_BY_ID } from "@/data/furniture";
import { ShopItem } from "@/data/items";
import { RECIPES } from "@/data/recipes";
import { FREE_PLACEMENT_ROOMS, ROOM_ORDER, ROOMS } from "@/data/rooms";
import { BATH_STEP_GOAL, BATH_TAP_VALUE } from "@/game/config";
import { useGame } from "@/game/GameContext";
import { ActionResult, RoomId } from "@/game/types";
import { useToast } from "@/hooks/use-toast";
import { colors, radii, spacing } from "@/theme/tokens";
import {
  clampSpot,
  findFreeSpot,
  makeGrid,
  spanOf,
} from "@/utils/furnitureGrid";
import { useRouter } from "expo-router";
import React, { useMemo, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { SlideInDown, SlideOutDown } from "react-native-reanimated";

const HIT_PAD = 24; // forgiving drop area around the cat
const CAT_W = 230; // on-screen width of the cat picture (try 200 for smaller, 260 for bigger)
const CAT_TOP = 0.34; // where the cat picture starts, as a share of the room height
type Rect = { x: number; y: number; w: number; h: number };
type Mode = "none" | "decorate" | "appearance";

export default function HomeScreen() {
  const router = useRouter();
  const game = useGame();
  const { state } = game;
  const { message, show } = useToast();
  const room = state.selectedRoom;
  const [panelHeight, setPanelHeight] = useState(150);
  const [mode, setMode] = useState<Mode>("none");
  const sheetOpen = mode !== "none";
  const asleep = state.cat.sleepingUntil !== null;

  // Short cat moments: "puppy" eyes after petting, "happy" after a finished wash.
  const [reaction, setReaction] = useState<CatReaction>(null);
  const bump = (kind: "puppy" | "happy") =>
    setReaction({ kind, id: Date.now() });

  // The meal being dragged from the shelf: drawn as a floating copy that follows the finger.
  const [drag, setDrag] = useState<{
    icon: IconSource;
    x: number;
    y: number;
  } | null>(null);
  const rootRef = useRef<View>(null);
  const rootPos = useRef({ x: 0, y: 0 });
  const measureRoot = () =>
    rootRef.current?.measureInWindow((x, y) => {
      rootPos.current = { x, y };
    });

  // --- free placement: furniture sits on a grid ---
  const [roomSize, setRoomSize] = useState({ w: 0, h: 0 });
  const grid = useMemo(
    () => makeGrid(roomSize.w, roomSize.h),
    [roomSize.w, roomSize.h],
  );
  const freeRoom = FREE_PLACEMENT_ROOMS.includes(room);
  const layout = state.layout?.[room] ?? [];
  // The floor line under the cat: furniture standing lower than this is nearer to the viewer.
  const catLine = roomSize.h * CAT_TOP + CAT_GROUND_Y * (CAT_W / CAT_CANVAS.w);

  const onFurniturePick = (item: ShopItem) => {
    if (layout.some((p) => p.id === item.id)) {
      show(game.removeFurniture(item.id, room).message);
      return;
    }
    const def = FURNITURE_BY_ID[item.id];
    if (!def || !grid) return;
    const taken = layout.flatMap((p) => {
      const d = FURNITURE_BY_ID[p.id];
      if (!d) return [];
      return [{ ...clampSpot(grid, d, p.col, p.row), ...spanOf(d) }];
    });
    const spot = findFreeSpot(grid, def, taken);
    show(game.placeFurniture(item.id, room, spot.col, spot.row).message);
  };
  const onFurnitureMove = (id: string, col: number, row: number) => {
    game.placeFurniture(id, room, col, row);
  };

  // --- where the cat is on screen (for drag & drop) ---
  const catBox = useRef<View>(null);
  const catRect = useRef<Rect | null>(null);
  const measureCat = () =>
    catBox.current?.measureInWindow((x, y, w, h) => {
      catRect.current = { x, y, w, h };
    });
  const overCat = (x: number, y: number) => {
    const r = catRect.current;
    return (
      !!r &&
      x >= r.x - HIT_PAD &&
      x <= r.x + r.w + HIT_PAD &&
      y >= r.y - HIT_PAD &&
      y <= r.y + r.h + HIT_PAD
    );
  };

  const report = (r: ActionResult) => show(r.message);
  // Switching rooms wakes a sleeping cat.
  const goToRoom = (next: RoomId) => {
    if (next === room) return;
    if (asleep) report(game.toggleSleep());
    game.selectRoom(next);
  };
  const changeRoom = (step: number) => {
    const i = ROOM_ORDER.indexOf(room);
    goToRoom(ROOM_ORDER[(i + step + ROOM_ORDER.length) % ROOM_ORDER.length]);
  };

  // --- kitchen: drag a cooked meal onto the cat ---
  const onMealStart = (recipeId: string, x: number, y: number) => {
    measureCat();
    measureRoot();
    playSfx("pop");
    setDrag({
      icon: RECIPES.find((r) => r.id === recipeId)?.icon ?? "fa:utensils",
      x,
      y,
    });
  };
  const onMealMove = (x: number, y: number) =>
    setDrag((d) => (d ? { ...d, x, y } : d));
  const onMealDrop = (recipeId: string, x: number, y: number) => {
    setDrag(null);
    if (overCat(x, y)) report(game.feedMeal(recipeId));
  };

  // --- bathroom: drag shampoo / shower / dryer onto the cat and rub ---
  const [bath, setBath] = useState({ step: 0, progress: 0 });
  const bathRef = useRef(bath);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  const addBath = (amount: number) => {
    const cur = bathRef.current;
    let next = {
      step: cur.step,
      progress: cur.progress + amount / BATH_STEP_GOAL,
    };
    if (next.progress >= 1) {
      if (cur.step < BATH_STEPS.length - 1)
        next = { step: cur.step + 1, progress: 0 };
      else {
        next = { step: 0, progress: 0 };
        const r = game.bathe();
        report(r);
        if (r.ok) bump("happy");
      }
    }
    bathRef.current = next;
    setBath(next);
  };
  const onBathStart = () => {
    measureCat();
    playSfx("pop");
    lastPoint.current = null;
    if (asleep) show("Shh... your cat is sleeping");
  };
  const onBathMove = (key: string, x: number, y: number) => {
    const last = lastPoint.current;
    lastPoint.current = { x, y };
    if (
      asleep ||
      !last ||
      !overCat(x, y) ||
      key !== BATH_STEPS[bathRef.current.step].key
    )
      return;
    // rubbing sound, repeated while the finger moves
    playSfx(
      key === "shampoo" ? "bubble" : key === "dryer" ? "dryer" : "water",
      280,
    );
    addBath(Math.hypot(x - last.x, y - last.y));
  };
  const onBathRelease = (key: string, x: number, y: number) => {
    lastPoint.current = null;
    if (asleep || !overCat(x, y)) return;
    const current = BATH_STEPS[bathRef.current.step];
    if (key === current.key) addBath(BATH_TAP_VALUE);
    else show(`Start with the ${current.title.toLowerCase()} first`);
  };
  const step = BATH_STEPS[bath.step];
  const cloudCount = Math.ceil(
    (step.cloudGrows ? bath.progress : 1 - bath.progress) * 8,
  );
  const showCloud = room === "bathroom" && (bath.step > 0 || bath.progress > 0);

  // Decorate / dress sheet: its top edge lines up with the top of the shelves (panel + shelf tall).
  const sheetBodyHeight = Math.max(
    120,
    Math.round(panelHeight + SHELF_HEIGHT - TAB_ROW_HEIGHT),
  );

  return (
    <View
      ref={rootRef}
      collapsable={false}
      onLayout={measureRoot}
      style={styles.screen}
    >
      <GinghamHeader>
        <LevelBadge />
        <CurrencyPill
          icon={COIN_ICON}
          value={state.coins}
          onPress={() => router.push("/shop")}
        />
        <View style={styles.settings}>
          <DailyButton tip={mode === "decorate" ? "decorate" : room} />
          <SettingsButton />
        </View>
      </GinghamHeader>
      <View
        style={styles.room}
        onLayout={(e) =>
          setRoomSize({
            w: e.nativeEvent.layout.width,
            h: e.nativeEvent.layout.height,
          })
        }
      >
        <RoomBackground
          room={room}
          dark={asleep && room === "bedroom"}
          placed={freeRoom ? undefined : state.placed[room]}
          onObjectPress={() => {}}
        />
        {freeRoom && grid ? (
          <FurnitureLayer
            key={room}
            grid={grid}
            items={layout}
            editable={mode === "decorate"}
            dark={asleep && room === "bedroom"}
            depth={
              mode !== "decorate" ? { line: catLine, part: "back" } : undefined
            }
            onMove={onFurnitureMove}
            onRemove={(id) => show(game.removeFurniture(id, room).message)}
          />
        ) : null}
        <View style={styles.roomName} pointerEvents="none">
          <CozyText variant="title">{ROOMS[room].name}</CozyText>
          <SketchBorder radius={radii.pill} />
        </View>
        {mode !== "decorate" ? (
          <View style={styles.catArea} pointerEvents="box-none">
            <View
              ref={catBox}
              collapsable={false}
              onLayout={measureCat}
              style={styles.catBox}
            >
              <CatDisplay
                state={state}
                reaction={reaction}
                width={CAT_W}
                onPress={() => {
                  if (!asleep) bump("puppy");
                  report(game.pet());
                }}
              />
              {showCloud ? (
                <BubbleCloud
                  kind={step.cloud}
                  count={cloudCount}
                  width={CAT_W}
                />
              ) : null}
            </View>
          </View>
        ) : null}
        {/* Drawn after the cat, so these pieces stand in front of it and its rug. */}
        {freeRoom && grid && mode !== "decorate" ? (
          <FurnitureLayer
            key={`${room}-front`}
            grid={grid}
            items={layout}
            editable={false}
            dark={asleep && room === "bedroom"}
            depth={{ line: catLine, part: "front" }}
            onMove={onFurnitureMove}
            onRemove={() => {}}
          />
        ) : null}
        {/* In decorate mode the room pills switch rooms, so the arrows are hidden and can't block dragging at the edges. */}
        {mode !== "decorate" ? (
          <>
            <View style={[styles.arrow, { left: spacing.md }]}>
              <ArrowButton direction="left" onPress={() => changeRoom(-1)} />
            </View>
            <View style={[styles.arrow, { right: spacing.md }]}>
              <ArrowButton direction="right" onPress={() => changeRoom(1)} />
            </View>
          </>
        ) : null}
        {!sheetOpen && room === "kitchen" ? (
          <View style={styles.shelfSlot} pointerEvents="box-none">
            <MealShelf
              meals={state.meals}
              onDragStart={onMealStart}
              onDragMove={onMealMove}
              onDrop={onMealDrop}
              onCancel={() => setDrag(null)}
              onAdd={() => router.push("/kitchen")}
            />
          </View>
        ) : null}
        {!sheetOpen && room === "playroom" ? (
          <View style={styles.shelfSlot} pointerEvents="box-none">
            <GamesShelf onPlay={() => router.push("/games")} />
          </View>
        ) : null}
        {!sheetOpen && room === "bathroom" ? (
          <View style={styles.shelfSlot} pointerEvents="box-none">
            <BathShelf
              stepIndex={bath.step}
              progress={bath.progress}
              onDragStart={onBathStart}
              onMove={onBathMove}
              onRelease={onBathRelease}
            />
          </View>
        ) : null}
        {!sheetOpen && room === "bedroom" ? (
          <View style={styles.shelfSlot} pointerEvents="box-none">
            <SleepShelf
              asleep={asleep}
              onToggle={() => report(game.toggleSleep())}
            />
          </View>
        ) : null}
        <Toast message={message} top={56} />
      </View>
      {/* Kept in the layout (just invisible) while a sheet is open so the room never changes size. */}
      <View
        style={[styles.panel, sheetOpen && styles.panelHidden]}
        pointerEvents={sheetOpen ? "none" : "auto"}
        onLayout={(e) => setPanelHeight(e.nativeEvent.layout.height)}
      >
        <SketchLine style={styles.panelLine} />
        <NeedsPanel needs={state.cat.needs} />
        <ActionBar
          onCook={() => router.push("/kitchen")}
          onDecorate={() => {
            playSfx("open");
            setMode("decorate");
          }}
          onAppearance={() => {
            playSfx("open");
            setMode("appearance");
          }}
          onShop={() => router.push("/shop")}
        />
      </View>
      {sheetOpen ? (
        <Animated.View
          entering={SlideInDown.duration(220)}
          exiting={SlideOutDown.duration(220)}
          style={styles.sheetSlot}
        >
          {mode === "decorate" ? (
            <DecorateSheet
              room={room}
              onRoomChange={goToRoom}
              bodyHeight={sheetBodyHeight}
              onClose={() => setMode("none")}
              onToast={show}
              onPickFurniture={freeRoom ? onFurniturePick : undefined}
              layoutIds={layout.map((p) => p.id)}
            />
          ) : (
            <AppearanceSheet
              bodyHeight={sheetBodyHeight}
              onClose={() => setMode("none")}
              onToast={show}
            />
          )}
        </Animated.View>
      ) : null}
      {drag ? (
        <View
          pointerEvents="none"
          style={[
            styles.ghost,
            {
              left: drag.x - rootPos.current.x - 28,
              top: drag.y - rootPos.current.y - 28,
            },
          ]}
        >
          <Illustration icon={drag.icon} size={56} />
        </View>
      ) : null}
      <HomeTutorial tip={mode === "decorate" ? "decorate" : room} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bgApp },
  room: { flex: 1, overflow: "hidden" },
  settings: { marginLeft: "auto", flexDirection: "row", gap: spacing.md },
  roomName: {
    alignSelf: "center",
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.creamWhite,
  },
  catArea: {
    ...StyleSheet.absoluteFillObject,
    top: `${CAT_TOP * 100}%`,
    alignItems: "center",
  },
  catBox: { width: CAT_W, height: CAT_W * 0.75 },
  arrow: { position: "absolute", top: "52%" },
  panel: {
    gap: spacing.lg,
    padding: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.bgApp,
  },
  panelHidden: { opacity: 0 },
  shelfSlot: { position: "absolute", left: 0, right: 0, bottom: 0 },
  sheetSlot: { position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 40 },
  panelLine: { position: "absolute", left: 0, right: 0, top: -4 },
  ghost: {
    position: "absolute",
    width: 56,
    height: 56,
    zIndex: 60,
    alignItems: "center",
    justifyContent: "center",
  },
});
