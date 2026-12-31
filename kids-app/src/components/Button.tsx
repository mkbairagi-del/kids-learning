import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { color, radius, size, space, type } from '../theme/tokens';

export function Button({ label, onPress, big = false, variant = 'primary' }: {
  label: string; onPress: () => void; big?: boolean; variant?: 'primary' | 'ghost';
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.base, big && styles.big, variant === 'ghost' && styles.ghost, pressed && styles.pressed]}>
      <Text style={[type.base, styles.text]}>{label}</Text>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  base: { minHeight: size.touchPrimary, paddingHorizontal: space[5], alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, backgroundColor: color.accent },
  big: { alignSelf: 'center', minWidth: 180 },
  ghost: { backgroundColor: color.surfaceAlt, borderWidth: size.border, borderColor: color.border },
  pressed: { opacity: 0.8 },
  text: { color: color.onAccent },
});
