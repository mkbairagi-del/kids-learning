import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceButton } from '../components/ChoiceButton';
import { patternAnswer, patternShown } from '../engine/templates';
import type { PatternPayload } from '../engine/types';
import { color, radius, size, space } from '../theme/tokens';
import type { TemplateProps } from './types';

/** A row of pictures that repeats; the child picks what comes next. */
export function PatternTemplate({ activity, pack, lang, solved, wrong, onChoose }: TemplateProps) {
  const p = activity.payload as PatternPayload;
  const shown = patternShown(p), answer = patternAnswer(p);
  return (
    <View style={styles.wrap}>
      <View style={styles.strip} accessibilityLabel={`${shown.map((k) => pack.items[k].name[lang].one).join(', ')}, ?`}>
        {shown.map((k, i) => <Text key={i} style={styles.glyph}>{pack.items[k].glyph}</Text>)}
        <View style={styles.slot}><Text style={styles.glyph}>{solved ? pack.items[answer].glyph : '❓'}</Text></View>
      </View>
      <View style={styles.options}>
        {p.options.map((key) => {
          const state = solved && key === answer ? 'right' : wrong.has(key) ? 'wrong' : 'idle';
          return <ChoiceButton key={key} glyph={pack.items[key].glyph} label={pack.items[key].name[lang].one} state={state} onPress={() => onChoose(key)} />;
        })}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: space[5] },
  strip: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], justifyContent: 'center', alignItems: 'center', backgroundColor: color.surface, borderRadius: radius.lg, padding: space[4], borderWidth: size.border, borderColor: color.border },
  glyph: { fontSize: size.glyph, lineHeight: Math.round(size.glyph * 1.3) },
  slot: { borderWidth: size.ring, borderStyle: 'dashed', borderColor: color.focus, borderRadius: radius.md, paddingHorizontal: space[2] },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space[4], justifyContent: 'center' },
});
