import type { MasteryRow, ProgressEvent } from './types';

export function emptyRow(skillId: string): MasteryRow {
  return { skillId, pKnown: 0.2, attempts: 0, lastSeenAt: 0 };
}

export function updateMastery(row: MasteryRow, event: ProgressEvent): MasteryRow {
  if (event.result === 'abandoned') return { ...row };
  const delta = event.result === 'correct'
    ? 0.12 - (event.hintsUsed > 0 ? 0.035 : 0) - (event.attempts > 1 ? 0.03 : 0)
    : -0.09;
  return {
    ...row,
    pKnown: Math.max(0.05, Math.min(0.99, row.pKnown + delta)),
    attempts: row.attempts + 1,
    lastSeenAt: event.occurredAt,
  };
}
