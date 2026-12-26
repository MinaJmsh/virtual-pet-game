import { remindersSupported, setReminders, useRemindersOn } from "@/game/reminders";
import { playSfx, updateSoundSettings, useSoundSettings } from "@/audio/sound";
import { colors, radii, spacing } from "@/theme/tokens";
import { FontAwesome6 } from "@expo/vector-icons";
import React, { useRef, useState } from "react";
import { Modal, PanResponder, StyleSheet, View } from "react-native";
import { ActionButton } from "./ActionButton";
import { CozyText } from "./CozyText";
import { PopupCard } from "./PopupCard";
import { PressableScale } from "./PressableScale";
import { SketchBorder } from "./SketchBorder";

interface RowProps {
  label: string;
  icon: "music" | "volume-high";
  on: boolean;
  volume: number;
  onToggle: () => void;
  onVolume: (v: number) => void;
  onVolumeDone?: () => void;
}

const THUMB = 34;
const MAX = 5; // volume scale used by audio/sound.ts

interface SliderProps {
  label: string;
  value: number; // 0..MAX
  disabled: boolean;
  onChange: (v: number) => void;
  onDone?: () => void; // finger lifted
}

/** A progress bar you can tap or drag, with a paw at the end of the filled part. */
function VolumeSlider(props: SliderProps) {
  const [width, setWidth] = useState(0);
  const latest = useRef({ ...props, width });
  latest.current = { ...props, width };
  const startX = useRef(0);
  const ratio = props.value / MAX;

  const responder = useRef(
    (() => {
      const set = (x: number) => {
        const { width: w, onChange } = latest.current;
        if (w <= THUMB) return;
        onChange(Math.max(0, Math.min(1, (x - THUMB / 2) / (w - THUMB))) * MAX);
      };
      return PanResponder.create({
        onStartShouldSetPanResponder: () => !latest.current.disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          startX.current = e.nativeEvent.locationX;
          set(startX.current);
        },
        onPanResponderMove: (_, g) => set(startX.current + g.dx),
        onPanResponderRelease: () => latest.current.onDone?.(),
      });
    })(),
  ).current;

  const left = ratio * Math.max(0, width - THUMB);

  return (
    <View
      {...responder.panHandlers}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.slider, props.disabled && styles.faded]}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={`${props.label} volume`}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={(e) => {
        if (props.disabled) return;
        const step = e.nativeEvent.actionName === "increment" ? 0.5 : -0.5;
        props.onChange(Math.max(0, Math.min(MAX, props.value + step)));
        props.onDone?.();
      }}
    >
      {/* pointerEvents="none" keeps the touch position measured from the slider itself */}
      <View pointerEvents="none" style={styles.track}>
        <View style={[styles.fill, { width: left + THUMB / 2 }]} />
        <SketchBorder radius={radii.pill} />
      </View>
      <View pointerEvents="none" style={[styles.thumb, { left }]}>
        <FontAwesome6 name="paw" size={18} color={colors.outline} />
        <SketchBorder radius={THUMB / 2} />
      </View>
    </View>
  );
}

/** One setting: name, On/Off switch and a volume slider. */
function SoundRow({ label, icon, on, volume, onToggle, onVolume, onVolumeDone }: RowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.rowTop}>
        <FontAwesome6 name={icon} size={16} color={colors.outline} />
        <CozyText variant="title" style={styles.label}>
          {label}
        </CozyText>
        <PressableScale
          onPress={onToggle}
          style={[styles.toggle, on && styles.toggleOn]}
          accessibilityRole="switch"
          accessibilityLabel={label}
          accessibilityState={{ checked: on }}
        >
          <CozyText variant="titleSmall">{on ? "On" : "Off"}</CozyText>
          <SketchBorder radius={radii.pill} />
        </PressableScale>
      </View>
      <VolumeSlider label={label} value={volume} disabled={!on} onChange={onVolume} onDone={onVolumeDone} />
    </View>
  );
}

/** Gear button that opens the sound settings. */
export function SettingsButton() {
  const [open, setOpen] = useState(false);
  const s = useSoundSettings();
  const reminders = useRemindersOn();

  return (
    <>
      <PressableScale
        onPress={() => setOpen(true)}
        style={styles.button}
        accessibilityRole="button"
        accessibilityLabel="Settings"
      >
        <FontAwesome6 name="gear" size={17} color={colors.outline} />
        <SketchBorder radius={radii.small} />
      </PressableScale>
      <Modal visible={open} transparent statusBarTranslucent animationType="none" onRequestClose={() => setOpen(false)}>
        <PopupCard>
          <CozyText variant="title">Settings</CozyText>
          <SoundRow
            label="Music"
            icon="music"
            on={s.musicOn}
            volume={s.musicVolume}
            onToggle={() => updateSoundSettings({ musicOn: !s.musicOn })}
            onVolume={(v) => updateSoundSettings({ musicVolume: v })}
          />
          <SoundRow
            label="Sound effects"
            icon="volume-high"
            on={s.sfxOn}
            volume={s.sfxVolume}
            onToggle={() => {
              updateSoundSettings({ sfxOn: !s.sfxOn });
              playSfx("pop");
            }}
            onVolume={(v) => updateSoundSettings({ sfxVolume: v })}
            onVolumeDone={() => playSfx("pop")}
          />
          {remindersSupported ? (
            <View style={[styles.rowTop, styles.row]}>
              <FontAwesome6 name="bell" size={16} color={colors.outline} />
              <CozyText variant="title" style={styles.label}>Reminders</CozyText>
              <PressableScale
                onPress={() => setReminders(!reminders)}
                style={[styles.toggle, reminders && styles.toggleOn]}
                accessibilityRole="switch"
                accessibilityLabel="Reminders"
                accessibilityState={{ checked: reminders }}
              >
                <CozyText variant="titleSmall">{reminders ? "On" : "Off"}</CozyText>
                <SketchBorder radius={radii.pill} />
              </PressableScale>
            </View>
          ) : null}
          <ActionButton icon="fa:check" label="Done" onPress={() => setOpen(false)} />
        </PopupCard>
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
  row: { alignSelf: "stretch", gap: spacing.sm },
  rowTop: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  label: { flex: 1 },
  toggle: {
    width: 56,
    paddingVertical: 5,
    alignItems: "center",
    borderRadius: radii.pill,
    backgroundColor: colors.disabledFill,
  },
  toggleOn: { backgroundColor: colors.coral },
  slider: { height: THUMB, justifyContent: "center" },
  track: {
    height: 14,
    borderRadius: radii.pill,
    backgroundColor: colors.creamWhite,
  },
  fill: { height: 14, borderRadius: radii.pill, backgroundColor: colors.coral },
  thumb: {
    position: "absolute",
    top: 0,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: colors.pinkLight,
    alignItems: "center",
    justifyContent: "center",
  },
  faded: { opacity: 0.4 },
});
