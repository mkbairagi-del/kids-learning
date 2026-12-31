import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { Activity, Pack, ProgressEvent, PathState } from '../src/engine/types';
import { updateMastery, emptyRow } from '../src/engine/mastery';
import { nextActivity, applyResult, emptyState, targetDifficulty, correctChoice, PREREQ_OK } from '../src/engine/path';

const pack: Pack = JSON.parse(fs.readFileSync('src/content/pack.json', 'utf8'));
const ev = (a: Activity, o: Partial<ProgressEvent> = {}): ProgressEvent => ({
  clientEventId: 'e' + Math.random(), childId: 'c', activityId: a.id, result: 'correct',
  attempts: 1, hintsUsed: 0, durationMs: 1000, occurredAt: 1, ...o });
const withP = (id: string, p: number, base: PathState = emptyState()): PathState =>
  ({ ...base, mastery: { ...base.mastery, [id]: { skillId: id, pKnown: p, attempts: 3, lastSeenAt: 1 } } });

test('mastery: clean right answer gains more than a helped one; wrong goes down; floor and ceiling hold', () => {
  const r = emptyRow('s');
  const clean = updateMastery(r, { result: 'correct', attempts: 1, hintsUsed: 0, occurredAt: 1 });
  const helped = updateMastery(r, { result: 'correct', attempts: 3, hintsUsed: 1, occurredAt: 1 });
  assert.ok(clean.pKnown > helped.pKnown && helped.pKnown > r.pKnown);
  const wrong = updateMastery({ ...r, pKnown: 0.5 }, { result: 'incorrect', attempts: 1, hintsUsed: 0, occurredAt: 1 });
  assert.ok(wrong.pKnown < 0.5);
  let p = r;
  for (let i = 0; i < 40; i++) p = updateMastery(p, { result: 'incorrect', attempts: 1, hintsUsed: 0, occurredAt: i });
  assert.ok(p.pKnown >= 0.05);
  for (let i = 0; i < 80; i++) p = updateMastery(p, { result: 'correct', attempts: 1, hintsUsed: 0, occurredAt: i });
  assert.ok(p.pKnown <= 0.99);
  const same = updateMastery(r, { result: 'abandoned', attempts: 1, hintsUsed: 0, occurredAt: 9 });
  assert.equal(same.pKnown, r.pKnown);
  assert.equal(same.attempts, 0);
});
test('never picks skills above the child level', () => {
  const a = nextActivity(pack, emptyState(), 'balvatika_1')!;
  assert.ok(a);
  const ok = new Set(pack.skills.filter((s) => s.minLevel === 'balvatika_1').map((s) => s.id));
  for (let i = 0, st = emptyState(); i < 30; i++) {
    const act = nextActivity(pack, st, 'balvatika_1')!;
    assert.ok(ok.has(act.skillId), act.skillId);
    st = applyResult(pack, st, act, ev(act));
  }
});
test('a skill stays locked until its prerequisite is learned', () => {
  const locked = 's_count_4_5';
  const st = withP('s_count_1_3', PREREQ_OK - 0.05);
  for (let i = 0, s = st; i < 20; i++) {
    const act = nextActivity(pack, s, 'balvatika_3')!;
    assert.notEqual(act.skillId, locked);
    s = { ...applyResult(pack, s, act, ev(act, { result: 'abandoned' })), mastery: s.mastery };
  }
  const open = withP('s_count_1_3', PREREQ_OK + 0.1);
  const seen = new Set<string>();
  for (let i = 0, s = open; i < 20; i++) {
    const act = nextActivity(pack, s, 'balvatika_3')!;
    seen.add(act.skillId);
    s = applyResult(pack, s, act, ev(act));
  }
  assert.ok(seen.has(locked));
});
test('subjects alternate and recent activities are not repeated', () => {
  let st = emptyState();
  const subjects: string[] = [], ids: string[] = [];
  for (let i = 0; i < 8; i++) {
    const act = nextActivity(pack, st, 'balvatika_3')!;
    subjects.push(pack.skills.find((s) => s.id === act.skillId)!.subject);
    ids.push(act.id);
    st = applyResult(pack, st, act, ev(act));
  }
  for (let i = 1; i < subjects.length; i++) assert.notEqual(subjects[i], subjects[i - 1]);
  assert.equal(new Set(ids.slice(0, 6)).size, 6);
});
test('difficulty follows mastery', () => {
  assert.equal(targetDifficulty(0.1), 1);
  assert.equal(targetDifficulty(0.5), 3);
  assert.equal(targetDifficulty(0.95), 5);
  // everything is mastered except the animals skill; the last subject was maths, so the world skills are considered
  let base: PathState = { ...emptyState(), lastSubject: 'maths' };
  for (const k of pack.skills) if (k.id !== 's_know_animals') base = withP(k.id, 0.95, base);
  const low = nextActivity(pack, withP('s_know_animals', 0.1, base), 'class_2')!;
  assert.equal(low.skillId, 's_know_animals');
  assert.equal(low.difficulty, 1);
  const high = nextActivity(pack, withP('s_know_animals', 0.8, base), 'class_2')!;
  assert.equal(high.skillId, 's_know_animals');
  assert.ok(high.difficulty >= 2);
});
test('over a few sessions a child meets all four subjects and at least five kinds of game', () => {
  let st = emptyState(); const subjects = new Set<string>(), types = new Set<string>();
  for (let i = 0; i < 80; i++) {
    const act = nextActivity(pack, st, 'class_1')!;
    subjects.add(pack.skills.find((k) => k.id === act.skillId)!.subject); types.add(act.type);
    st = applyResult(pack, st, act, ev(act));
  }
  assert.equal(subjects.size, 4); assert.ok(types.size >= 5, [...types].join());
});
test('never stuck: returns an activity even when everything is mastered; null only when nothing exists', () => {
  let st = emptyState();
  for (const s of pack.skills) st = withP(s.id, 0.98, st);
  assert.ok(nextActivity(pack, st, 'class_5'));
  assert.equal(nextActivity({ ...pack, activities: [] }, emptyState(), 'class_5'), null);
});
test('applyResult is pure and records the choice', () => {
  const st = emptyState();
  const act = pack.activities[0];
  const next = applyResult(pack, st, act, ev(act));
  assert.deepEqual(st, emptyState());
  assert.equal(next.recentActivityIds.at(-1), act.id);
  assert.ok(next.mastery[act.skillId].pKnown > 0.1);
  assert.equal(correctChoice(act), String((act.payload as { count: number }).count));
});
