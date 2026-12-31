import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { color, radius, shadow, size, space, type } from '../theme/tokens';

export type ChoiceState = 'idle' | 'wrong' | 'right';
interface Props { text?: string; glyph?: string; state: ChoiceState; label: string; onPress: () => void; selected?: boolean }
// Colours come only from verified pairs: text on surface, text-muted on surface-alt, on-accent on accent.
export function ChoiceButton({ text, glyph, state, label, onPress, selected = false }: Props) {
  const bg = state === 'right' ? color.accent : state === 'wrong' ? color.surfaceAlt : color.surface;
  const fg = state === 'right' ? color.onAccent : state === 'wrong' ? color.textMuted : color.text;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: state !== 'idle', selected }}
      disabled={state !== 'idle'} onPress={onPress}
      style={({ pressed }) => [styles.base, { backgroundColor: bg }, state === 'wrong' && styles.wrong, selected && styles.picked, pressed ? shadow.buttonPressed : shadow.card]}>
      {glyph ? <Text style={styles.glyph}>{glyph}</Text> : null}
      {text ? <Text style={[type.xl, { color: fg }]}>{text}</Text> : null}
    </Pressable>
  );
}
const styles = StyleSheet.create({
  base: { minWidth: size.choiceMin, minHeight: size.choiceMin, borderRadius: radius.lg, borderWidth: size.border, borderColor: color.border, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[4] },
  wrong: { borderStyle: 'dashed' },
  picked: { borderColor: color.focus, borderWidth: size.ring },
  glyph: { fontSize: size.glyphLg, lineHeight: Math.round(size.glyphLg * 1.3) },
});
