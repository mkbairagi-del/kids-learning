import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import pack from '../src/content/pack.json';
import { ChoiceButton } from '../src/components/ChoiceButton';
import { Button } from '../src/components/Button';
import { GiveTemplate } from '../src/games/GiveTemplate';
import { ListenTemplate } from '../src/games/ListenTemplate';
import { PatternTemplate } from '../src/games/PatternTemplate';
import { SortTemplate } from '../src/games/SortTemplate';
import { UI, LANG_NAME, LEVEL_LABEL } from '../src/i18n/strings';
import { applyResult, emptyState, nextActivity } from '../src/engine/path';
import type { Activity, ClassLevel, Lang, Pack } from '../src/engine/types';
import { speak } from '../src/audio/speak';
import { MusicToggle, useBackgroundMusic } from '../src/audio/BackgroundMusic';
import { color, radius, size, space, type } from '../src/theme/tokens';

export default function App() {
  const [lang, setLang] = useState<Lang | null>(null);
  const [level, setLevel] = useState<ClassLevel | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [state, setState] = useState(emptyState());
  const [solved, setSolved] = useState(false);
  const [wrong, setWrong] = useState(new Set<string>());
  const { setPaused } = useBackgroundMusic();

  React.useEffect(() => {
    setPaused(activity?.type === 'listen');
  }, [activity, setPaused]);

  const start = () => {
    if (!lang || !level) return;
    setActivity(nextActivity(pack as Pack, state, level));
  };

  const choose = (choice: string) => {
    if (!activity || solved || !lang) return;
    let right = false;
    if (activity.type === 'count') right = choice === String((activity.payload as { count: number }).count);
    if (activity.type === 'match' || activity.type === 'listen') right = choice === (activity.payload as { target: string }).target;
    if (activity.type === 'pattern') {
      const p = activity.payload as { unit: string; keys: Record<string, string>; shown: number };
      right = choice === p.keys[p.unit[p.shown % p.unit.length]];
    }
    if (activity.type === 'tap' || activity.type === 'sort') right = choice === 'done';
    if (right) {
      setSolved(true);
      speak(UI.great[lang], lang);
      setState(applyResult(pack as Pack, state, activity, {
        clientEventId: String(Date.now()), childId: 'child', activityId: activity.id,
        result: 'correct', attempts: 1, hintsUsed: 0, durationMs: 1000, occurredAt: Date.now(),
      }));
    } else {
      setWrong(new Set([...wrong, choice]));
      speak(UI.tryAgain[lang], lang);
    }
  };

  if (!lang) return (
    <SafeAreaView style={styles.safe}><View style={styles.center}>
      <Text style={[type.xl, styles.title]}>{UI.chooseLanguage[lang ?? 'en']}</Text>
      {(['hi', 'en'] as Lang[]).map((l) => <ChoiceButton key={l} text={LANG_NAME[l]} label={LANG_NAME[l]} state="idle" onPress={() => setLang(l)} />)}
      <MusicToggle lang="en" />
    </View></SafeAreaView>
  );

  if (!level) return (
    <SafeAreaView style={styles.safe}><View style={styles.center}>
      <Text style={[type.xl, styles.title]}>{UI.chooseClass[lang]}</Text>
      <MusicToggle lang={lang} />
      <View style={styles.grid}>
        {(Object.keys(LEVEL_LABEL) as ClassLevel[]).map((l) => <ChoiceButton key={l} text={LEVEL_LABEL[l][lang]} label={LEVEL_LABEL[l][lang]} state="idle" onPress={() => setLevel(l)} />)}
      </View>
    </View></SafeAreaView>
  );

  if (!activity) start();
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.top}>
          <Text style={type.lg}>{UI.home[lang]}</Text>
          <MusicToggle lang={lang} />
          <Pressable onPress={() => { setLang(null); setLevel(null); setActivity(null); }}><Text style={type.base}>{UI.settings[lang]}</Text></Pressable>
        </View>
        {activity ? <>
          <Text style={[type.lg, styles.prompt]}>{activity.text[lang].prompt}</Text>
          {activity.type === 'count' && <CountGame activity={activity} solved={solved} wrong={wrong} onChoose={choose} />}
          {activity.type === 'match' && <MatchGame activity={activity} pack={pack as Pack} lang={lang} solved={solved} wrong={wrong} onChoose={choose} />}
          {activity.type === 'listen' && <ListenTemplate activity={activity} pack={pack as Pack} lang={lang} solved={solved} wrong={wrong} onChoose={choose} />}
          {activity.type === 'pattern' && <PatternTemplate activity={activity} pack={pack as Pack} lang={lang} solved={solved} wrong={wrong} onChoose={choose} />}
          {activity.type === 'sort' && <SortTemplate activity={activity} pack={pack as Pack} lang={lang} solved={solved} wrong={wrong} onChoose={choose} />}
          {activity.type === 'tap' && <GiveTemplate activity={activity} pack={pack as Pack} lang={lang} solved={solved} wrong={wrong} onChoose={choose} />}
          {solved && <View style={styles.footer}><Text style={[type.xl, styles.great]}>{UI.great[lang]}</Text><Button label={UI.next[lang]} big onPress={() => {
            setSolved(false); setWrong(new Set()); setActivity(nextActivity(pack as Pack, state, level));
          }} /></View>}
        </> : <Text style={type.lg}>{UI.nothingHere[lang]}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

function CountGame({ activity, solved, wrong, onChoose }: { activity: Activity; solved: boolean; wrong: Set<string>; onChoose: (choice: string) => void }) {
  const p = activity.payload as { item: string; count: number; options: number[] };
  const item = (pack as Pack).items[p.item];
  return <View style={styles.game}>
    <View style={styles.countRow}>{Array.from({ length: p.count }, (_, i) => <Text key={i} style={styles.glyph}>{item.glyph}</Text>)}</View>
    <View style={styles.options}>{p.options.map((n) => <ChoiceButton key={n} text={String(n)} label={String(n)} state={solved && n === p.count ? 'right' : wrong.has(String(n)) ? 'wrong' : 'idle'} onPress={() => onChoose(String(n))} />)}</View>
  </View>;
}

function MatchGame({ activity, pack, lang, solved, wrong, onChoose }: { activity: Activity; pack: Pack; lang: Lang; solved: boolean; wrong: Set<string>; onChoose: (choice: string) => void }) {
  const p = activity.payload as { target: string; options: string[] };
  return <View style={styles.options}>{p.options.map((key) => <ChoiceButton key={key} glyph={pack.items[key].glyph} label={pack.items[key].name[lang].one} state={solved && key === p.target ? 'right' : wrong.has(key) ? 'wrong' : 'idle'} onPress={() => onChoose(key)} />)}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: color.surfaceAlt },
  page: { padding: space[5], gap: space[5], minHeight: '100%' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space[5], padding: space[5] },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[3], maxWidth: 700 },
  title: { color: color.text, textAlign: 'center' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prompt: { color: color.text, textAlign: 'center' },
  game: { gap: space[5] },
  countRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[2], backgroundColor: color.surface, borderRadius: radius.lg, borderWidth: size.border, borderColor: color.border, padding: space[4] },
  glyph: { fontSize: size.glyph, lineHeight: Math.round(size.glyph * 1.3) },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space[4] },
  footer: { alignItems: 'center', gap: space[4] },
  great: { color: color.accent },
});
