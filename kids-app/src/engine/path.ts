import type { Activity, Pack, PathState, ProgressEvent } from './types';
import { emptyRow, updateMastery } from './mastery';

export const PREREQ_OK = 0.65;
export function emptyState(): PathState {
  return { mastery: {}, recentActivityIds: [] };
}

export function targetDifficulty(pKnown: number): number {
  if (pKnown < 0.25) return 1;
  if (pKnown < 0.45) return 2;
  if (pKnown < 0.65) return 3;
  if (pKnown < 0.82) return 4;
  return 5;
}

export function correctChoice(activity: Activity): string {
  if (activity.type === 'count') return String((activity.payload as { count: number }).count);
  if (activity.type === 'match' || activity.type === 'listen') return (activity.payload as { target: string }).target;
  if (activity.type === 'pattern') {
    const p = activity.payload as { unit: string; keys: Record<string, string>; shown: number };
    return p.keys[p.unit[p.shown % p.unit.length]];
  }
  return 'done';
}

export function applyResult(pack: Pack, state: PathState, activity: Activity, event: ProgressEvent): PathState {
  const row = state.mastery[activity.skillId] ?? emptyRow(activity.skillId);
  const skill = pack.skills.find((s) => s.id === activity.skillId);
  return {
    mastery: { ...state.mastery, [activity.skillId]: updateMastery(row, event) },
    recentActivityIds: [...state.recentActivityIds.filter((id) => id !== activity.id), activity.id].slice(-20),
    lastSubject: skill?.subject,
  };
}

export function nextActivity(pack: Pack, state: PathState, level: string): Activity | null {
  const levelIndex = ['balvatika_1', 'balvatika_2', 'balvatika_3', 'class_1', 'class_2', 'class_3', 'class_4', 'class_5'].indexOf(level);
  const availableSkills = pack.skills.filter((s) => {
    const skillIndex = ['balvatika_1', 'balvatika_2', 'balvatika_3', 'class_1', 'class_2', 'class_3', 'class_4', 'class_5'].indexOf(s.minLevel);
    if (skillIndex > levelIndex) return false;
    return s.prereqs.every((id) => (state.mastery[id]?.pKnown ?? 0) >= PREREQ_OK);
  });
  if (!availableSkills.length) return null;
  const ranked = availableSkills.map((skill) => ({
    skill,
    mastery: state.mastery[skill.id]?.pKnown ?? 0.2,
  })).sort((a, b) => a.mastery - b.mastery);
  let chosen = ranked.find((r) => r.skill.subject !== state.lastSubject) ?? ranked[0];
  const activities = pack.activities.filter((a) => a.skillId === chosen.skill.id && a.status === 'published');
  if (!activities.length) {
    const fallback = pack.activities.filter((a) => availableSkills.some((s) => s.id === a.skillId));
    return fallback.find((a) => !state.recentActivityIds.includes(a.id)) ?? fallback[0] ?? null;
  }
  const difficulty = targetDifficulty(chosen.mastery);
  const pool = activities.filter((a) => a.difficulty === difficulty);
  const candidates = pool.length
    ? pool
    : [...activities].sort((a, b) => Math.abs(a.difficulty - difficulty) - Math.abs(b.difficulty - difficulty));
  const usable = candidates.filter((a) => !state.recentActivityIds.includes(a.id));
  return usable[0] ?? activities[0];
}
