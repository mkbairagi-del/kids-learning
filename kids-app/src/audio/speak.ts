import * as Speech from 'expo-speech';
import type { Lang } from '../engine/types';
export function speak(text: string, lang: Lang) {
  Speech.speak(text, { language: lang === 'hi' ? 'hi-IN' : 'en-IN', pitch: 1.08, rate: 0.82 });
}
