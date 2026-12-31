import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChoiceButton } from '../components/ChoiceButton';
import { belongsTo, sortComplete } from '../engine/templates';
import type { SortPayload } from '../engine/types';
import { color, radius, shadow, size, space, type } from '../theme/tokens';
import type { TemplateProps } from './types';

/** Tap a picture, then tap the group it belongs to. Works without dragging, so small fingers and switch users can play. */
export function SortTemplate({ activity, pack, lang, solved, onChoose }: TemplateProps) {
  const p = activity.payload as SortPayload;
  const [selected, setSelected] = useState<string | null>(null);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const drop = (bin: string) => {
    if (!selected || solved) return;
    if (belongsTo(pack, selected, bin)) {
      const next = { ...placed, [selected]: bin };
      setPlaced(next); setSelected(null);
      if (sortComplete(p, next)) onChoose('done');
    } else { onChoose(`${selected}->${bin}`); setSelected(null); } // a gentle "look again", counted as a wrong try
  };
  const left = p.items.filter((i) => placed[i] === undefined);
  return (
    <View style={styles.wrap}>
      <View style={styles.bins}>
        {p.bins.map((bin) => (
          <Pressable key={bin} accessibilityRole="button" accessibilityLabel={pack.groups[bin].name[lang]} onPress={() => drop(bin)}
            style={({ pressed }) => [styles.bin, selected && styles.ready, pressed ? shadow.buttonPressed : shadow.card]}>
            <Text style={styles.binGlyph}>{pack.groups[bin].glyph}</Text>
            <Text style={[type.base, styles.t]}>{pack.groups[bin].name[lang]}</Text>
            <View style={styles.inside}>{p.items.filter((i) => placed[i] === bin).map((i) => <Text key={i} style={styles.small}>{pack.items[i].glyph}</Text>)}</View>
          </Pressable>
        ))}
      </View>
      <View style={styles.items}>
        {left.map((i) => <ChoiceButton key={i} glyph={pack.items[i].glyph} label={pack.items[i].name[lang].one} state="idle" selected={selected === i} onPress={() => setSelected(i)} />)}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: space[5] },
  bins: { flexDirection: 'row', gap: space[3] },
  bin: { flex: 1, minHeight: size.choiceMin * 1.5, alignItems: 'center', gap: space[1], padding: space[3], borderRadius: radius.lg, backgroundColor: color.surfaceAlt, borderWidth: size.border, borderColor: color.border },
  ready: { borderColor: color.focus, borderWidth: size.ring },
  binGlyph: { fontSize: size.glyph, lineHeight: Math.round(size.glyph * 1.3) },
  inside: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[1] },
  small: { fontSize: size.icon, lineHeight: Math.round(size.icon * 1.3) },
  items: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3], justifyContent: 'center' },
  t: { color: color.text, textAlign: 'center' },
});
