import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { speak } from '../audio/speak';
import { Button } from '../components/Button';
import { ChoiceButton } from '../components/ChoiceButton';
import { SpeakButton } from '../components/SpeakButton';
import { spokenWord } from '../engine/templates';
import type { MatchPayload } from '../engine/types';
import { UI } from '../i18n/strings';
import { space } from '../theme/tokens';
import type { TemplateProps } from './types';

/** Listen, then tap the picture you heard. The word is not printed; a "show the word" button is there for children who cannot hear it. */
export function ListenTemplate({ activity, pack, lang, solved, wrong, onChoose }: TemplateProps) {
  const p = activity.payload as MatchPayload;
  const word = spokenWord(pack, activity, lang);
  const [showWord, setShowWord] = useState(false);
  useEffect(() => { const t = setTimeout(() => speak(word, lang), 2200); return () => clearTimeout(t); }, [word, lang]); // after the instruction
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <SpeakButton label={UI.hear[lang]} onPress={() => speak(word, lang)} />
        <Button label={showWord || solved ? word : UI.showWord[lang]} variant="ghost" onPress={() => setShowWord(!showWord)} />
      </View>
      <View style={styles.options}>
        {p.options.map((key) => {
          const state = solved && key === p.target ? 'right' : wrong.has(key) ? 'wrong' : 'idle';
          return <ChoiceButton key={key} glyph={pack.items[key].glyph} label={pack.items[key].name[lang].one} state={state} onPress={() => onChoose(key)} />;
        })}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { gap: space[4] },
  row: { flexDirection: 'row', gap: space[3], justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space[4], justifyContent: 'center' },
});
