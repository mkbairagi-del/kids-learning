export type Lang = 'hi' | 'en';
export type ClassLevel = 'balvatika_1' | 'balvatika_2' | 'balvatika_3' | 'class_1' | 'class_2' | 'class_3' | 'class_4' | 'class_5';
export type Subject = 'maths' | 'world_around_us' | 'language' | 'logic';

export interface CountPayload { item: string; count: number; options: number[] }
export interface MatchPayload { target: string; options: string[] }
export interface SortPayload { bins: string[]; items: string[] }
export interface PatternPayload { unit: string; keys: Record<string, string>; shown: number; options: string[] }
export interface GivePayload { item: string; target: number; supply: number }

export interface Activity {
  id: string;
  skillId: string;
  type: 'count' | 'match' | 'listen' | 'sort' | 'pattern' | 'tap';
  difficulty: number;
  status: 'published';
  payload: CountPayload | MatchPayload | SortPayload | PatternPayload | GivePayload;
  text: Record<Lang, { prompt: string; hint: string }>;
}

export interface Skill {
  id: string;
  subject: Subject;
  minLevel: ClassLevel;
  sortOrder: number;
  prereqs: string[];
  outcomeRef: string | null;
  title: Record<Lang, string>;
}

export interface Pack {
  code: string;
  version: number;
  langs: Lang[];
  numberWords: Record<Lang, string[]>;
  skills: Skill[];
  groups: Record<string, { name: Record<Lang, string>; glyph: string }>;
  items: Record<string, { glyph: string; group: string; name: Record<Lang, { one: string; many: string }> }>;
  activities: Activity[];
}

export interface MasteryRow {
  skillId: string;
  pKnown: number;
  attempts: number;
  lastSeenAt: number;
}

export interface ProgressEvent {
  clientEventId: string;
  childId: string;
  activityId: string;
  result: 'correct' | 'incorrect' | 'abandoned';
  attempts: number;
  hintsUsed: number;
  durationMs: number;
  occurredAt: number;
}

export interface PathState {
  mastery: Record<string, MasteryRow>;
  recentActivityIds: string[];
  lastSubject?: Subject;
}
