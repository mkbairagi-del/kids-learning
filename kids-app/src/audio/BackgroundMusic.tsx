import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { UI } from '../i18n/strings';
import type { Lang } from '../engine/types';
import { color, radius, size, space, type } from '../theme/tokens';

interface MusicControls {
  enabled: boolean;
  toggle: () => void;
  setPaused: (paused: boolean) => void;
}

const MusicContext = createContext<MusicControls | null>(null);

export function BackgroundMusicProvider({ children }: React.PropsWithChildren) {
  const player = useAudioPlayer(require('../../assets/soft-background-music.wav'));
  const [enabled, setEnabled] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    player.loop = true;
    player.volume = 0.1;
  }, [player]);

  useEffect(() => {
    let active = true;
    void setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
      allowsRecording: false,
      shouldPlayInBackground: false,
      shouldRouteThroughEarpiece: false,
    }).then(() => {
      if (!active) return;
      if (enabled && !paused) player.play();
      else player.pause();
    }).catch((error: unknown) => {
      console.error('Unable to set background music audio mode', error);
    });
    return () => {
      active = false;
      player.pause();
    };
  }, [enabled, paused, player]);

  const controls = useMemo(() => ({
    enabled,
    toggle: () => setEnabled((current) => !current),
    setPaused,
  }), [enabled]);

  return <MusicContext.Provider value={controls}>{children}</MusicContext.Provider>;
}

export function useBackgroundMusic(): MusicControls {
  const controls = useContext(MusicContext);
  if (!controls) throw new Error('useBackgroundMusic must be used inside BackgroundMusicProvider');
  return controls;
}

export function MusicToggle({ lang }: { lang: Lang }) {
  const { enabled, toggle } = useBackgroundMusic();
  const label = enabled ? UI.musicOn[lang] : UI.musicOff[lang];
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: enabled }}
      onPress={toggle} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={[type.base, styles.label]}>{enabled ? '♫' : '♪'} {label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: size.touchPrimary, paddingHorizontal: space[4], justifyContent: 'center', borderRadius: radius.md, backgroundColor: color.surface, borderWidth: size.border, borderColor: color.border },
  label: { color: color.text },
  pressed: { opacity: 0.75 },
});
