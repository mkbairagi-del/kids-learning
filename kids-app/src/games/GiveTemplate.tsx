import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { speak } from '../audio/speak';
import { Button } from '../components/Button';
import { giveIsRight } from '../engine/templates';
import type { GivePayload } from '../engine/types';
import { UI } from '../i18n/strings';
import { color, radius, size, space, type } from '../theme/tokens';
import type { TemplateProps } from './types';

/** "Put four mangoes in the basket." Tap to put one in (counted aloud), tap one in the basket to take it back, then press Check. */
export function GiveTemplate({ activity, pack, lang, solved, onChoose }: TemplateProps) {
  const p = activity.payload as GivePayload;
  const item = pack.items[p.item];
  const [inBasket, setInBasket] = useState<number[]>([]);
  const outside = Array.from({ length: p.supply }, (_, i) => i).filter((i) => !inBasket.includes(i));
  const add = (i: number) => {
    if (solved) return;
    const next = [...inBasket, i]; setInBasket(next);
    speak(pack.numberWords[lang][next.length] ?? String(next.length), lang);
  };
  const remove = (i: number) => { if (!solved) setInBasket(inBasket.filter((x) => x !== i)); };
  const check = () => onChoose(giveIsRight(p, inBasket.length) ? 'done' : `gave-${inBasket.length}`);
  return (
    <View style={styles.wrap}>
      <View style={styles.field} accessibilityLabel={`${outside.length} ${item.name[lang].many}`}>
        {outside.map((i) => (
          <Pressable key={i} accessibilityRole="button" accessibilityLabel={item.name[lang].one} onPress={() => add(i)} style={styles.obj}>
            <Text style={styles.glyph}>{item.glyph}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.basket} accessibilityLabel={`${UI.basket[lang]}: ${inBasket.length}`}>
        <Text style={[type.lg, styles.t]}>🧺 {UI.basket[lang]}: {inBasket.length}</Text>
        <View style={styles.inside}>
          {inBasket.map((i) => (
            <Pressable key={i} accessibilityRole="button" accessibilityLabel={item.name[lang].one} onPress={() => remove(i)} style={styles.obj}>
              <Text style={styles.glyph}>{item.glyph}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {!solved ? <Button label={UI.check[lang]} big onPress={check} /> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: space[4] },
  field: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], justifyContent: 'center', backgroundColor: color.surface, borderRadius: radius.lg, padding: space[4], borderWidth: size.border, borderColor: color.border, minHeight: size.touchPrimary },
  basket: { gap: space[2], backgroundColor: color.surfaceAlt, borderRadius: radius.lg, padding: space[4], borderWidth: size.border, borderColor: color.border, minHeight: size.choiceMin },
  inside: { flexDirection: 'row', flexWrap: 'wrap', gap: space[2], justifyContent: 'center' },
  obj: { minWidth: size.touchPrimary, minHeight: size.touchPrimary, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  glyph: { fontSize: size.glyph, lineHeight: Math.round(size.glyph * 1.3) },
  t: { color: color.text, textAlign: 'center' },
});
