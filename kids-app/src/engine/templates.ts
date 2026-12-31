import type { Activity, GivePayload, Lang, MatchPayload, Pack, PatternPayload, SortPayload } from './types';

/** Picture at position i of a repeating pattern such as "AAB". */
export const patternAt = (p: PatternPayload, i: number): string => p.keys[p.unit[i % p.unit.length]];
export const patternShown = (p: PatternPayload): string[] => Array.from({ length: p.shown }, (_, i) => patternAt(p, i));
export const patternAnswer = (p: PatternPayload): string => patternAt(p, p.shown);

/** True when the picture belongs to the group the child chose. */
export const belongsTo = (pack: Pack, item: string, bin: string): boolean => pack.items[item].group === bin;
export const sortComplete = (p: SortPayload, placed: Record<string, string>): boolean => p.items.every((i) => placed[i] !== undefined);
export const giveIsRight = (p: GivePayload, inBasket: number): boolean => inBasket === p.target;
/** The word a child hears in a listening game. */
export const spokenWord = (pack: Pack, a: Activity, lang: Lang): string => pack.items[(a.payload as MatchPayload).target].name[lang].one;
