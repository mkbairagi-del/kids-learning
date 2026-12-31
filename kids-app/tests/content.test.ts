import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { Activity, CountPayload, GivePayload, MatchPayload, Pack, PatternPayload, SortPayload } from '../src/engine/types';
import { correctChoice } from '../src/engine/path';
import { patternAnswer, patternAt, patternShown } from '../src/engine/templates';

const pack: Pack = JSON.parse(fs.readFileSync('src/content/pack.json', 'utf8'));
const devanagari = /[\u0900-\u097F]/;
const ofType = (t: string): Activity[] => pack.activities.filter((a) => a.type === t);

test('ids are unique and skills exist', () => {
  const ids = pack.activities.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  const skillIds = new Set(pack.skills.map((s) => s.id));
  for (const a of pack.activities) assert.ok(skillIds.has(a.skillId), a.id);
  for (const s of pack.skills) for (const p of s.prereqs) assert.ok(skillIds.has(p), `${s.id} prereq ${p}`);
});
test('prerequisites have no cycles', () => {
  const by = new Map(pack.skills.map((s) => [s.id, s]));
  const visit = (id: string, path: string[]): void => {
    assert.ok(!path.includes(id), `cycle ${[...path, id].join('>')}`);
    by.get(id)!.prereqs.forEach((p) => visit(p, [...path, id]));
  };
  pack.skills.forEach((s) => visit(s.id, []));
});
test('every activity has Hindi and English text, and Hindi is in Devanagari', () => {
  for (const a of pack.activities) {
    for (const l of ['hi', 'en'] as const) assert.ok(a.text[l].prompt.trim() && a.text[l].hint.trim(), `${a.id} ${l}`);
    assert.match(a.text.hi.prompt, devanagari, a.id);
    assert.doesNotMatch(a.text.en.prompt, devanagari, a.id);
  }
});
test('six kinds of game exist, and old activity ids did not change (saved progress points at them)', () => {
  assert.deepEqual([...new Set(pack.activities.map((a) => a.type))].sort(), ['count', 'listen', 'match', 'pattern', 'sort', 'tap']);
  for (const id of ['c-1-diya', 'c-10-kite', 'm-mango-d1', 'm-squirrel-d2']) assert.ok(pack.activities.some((a) => a.id === id), id);
});
test('count and match: the right answer is one of the options and the options differ', () => {
  for (const a of [...ofType('count'), ...ofType('match'), ...ofType('listen')]) {
    const opts = a.type === 'count' ? (a.payload as CountPayload).options.map(String) : (a.payload as MatchPayload).options;
    assert.ok(opts.includes(correctChoice(a)), a.id);
    assert.equal(new Set(opts).size, opts.length, a.id);
    assert.ok(opts.length >= 2 && opts.length <= 4, a.id);
  }
});
test('counts are 1 to 10 and number words cover them in both languages', () => {
  for (const a of [...ofType('count'), ...ofType('tap')]) {
    const n = a.type === 'count' ? (a.payload as CountPayload).count : (a.payload as GivePayload).target;
    assert.ok(n >= 1 && n <= 10, a.id); assert.ok(pack.numberWords.hi[n] && pack.numberWords.en[n]);
  }
});
test('listen: the word is spoken in both languages (a name exists) and the distractors are different pictures', () => {
  assert.equal(ofType('listen').length, Object.keys(pack.items).length * 2);
  for (const a of ofType('listen')) {
    const p = a.payload as MatchPayload;
    assert.ok(pack.items[p.target].name.hi.one && pack.items[p.target].name.en.one);
    assert.ok(p.options.length === (a.difficulty === 1 ? 2 : 3), a.id);
    assert.doesNotMatch(a.text.en.prompt, new RegExp(pack.items[p.target].name.en.one, 'i'), 'the prompt must not give the word away');
  }
});
test('sort: two groups, every picture belongs to one of them, both groups used, nothing repeated, names in both languages', () => {
  assert.ok(ofType('sort').length >= 12);
  for (const a of ofType('sort')) {
    const p = a.payload as SortPayload;
    assert.notEqual(p.bins[0], p.bins[1], a.id);
    for (const b of p.bins) { assert.ok(pack.groups[b], `${a.id} group ${b}`); assert.ok(pack.groups[b].name.hi && pack.groups[b].name.en && devanagari.test(pack.groups[b].name.hi)); }
    assert.equal(new Set(p.items).size, p.items.length, a.id);
    assert.ok(p.items.length >= 4 && p.items.length <= 8, a.id);
    for (const i of p.items) assert.ok(p.bins.includes(pack.items[i].group), `${a.id} ${i}`);
    for (const b of p.bins) assert.ok(p.items.filter((i) => pack.items[i].group === b).length >= 2, `${a.id} ${b}`);
  }
});
test('pattern: the pattern repeats at least twice before the question, the answer follows the rule, and wrong options are wrong', () => {
  for (const a of ofType('pattern')) {
    const p = a.payload as PatternPayload;
    assert.ok(p.shown >= p.unit.length * 2 + 1, `${a.id} too short to see the rule`);
    const shown = patternShown(p);
    assert.equal(shown.length, p.shown);
    const answer = patternAnswer(p);
    assert.equal(answer, patternAt(p, p.shown));
    assert.ok(p.options.includes(answer), a.id); assert.equal(new Set(p.options).size, p.options.length, a.id);
    assert.equal(p.options.length, 3, a.id);
    for (const l of new Set(p.unit)) assert.ok(pack.items[p.keys[l]], `${a.id} picture ${l}`);
    assert.equal(new Set(Object.values(p.keys)).size, new Set(p.unit).size, `${a.id}: each letter needs its own picture`);
    // there is exactly one right answer: no other option equals the true next picture
    assert.equal(p.options.filter((o) => o === answer).length, 1);
  }
});
test('give: the supply is enough, not too big for a phone screen, and the prompt names the right number', () => {
  assert.equal(ofType('tap').length, 10);
  for (const a of ofType('tap')) {
    const p = a.payload as GivePayload;
    assert.ok(p.supply >= p.target + 2 && p.supply <= 12, a.id);
    assert.ok(pack.items[p.item], a.id);
    assert.ok(a.text.hi.prompt.includes(pack.numberWords.hi[p.target]), a.id);
    assert.ok(a.text.en.prompt.includes(pack.numberWords.en[p.target]), a.id);
  }
});
test('every item used by an activity exists with names in both languages', () => {
  for (const a of pack.activities) {
    const p = a.payload as any;
    const keys: string[] = a.type === 'count' || a.type === 'tap' ? [p.item] : a.type === 'sort' ? p.items : a.type === 'pattern' ? Object.values(p.keys) : p.options;
    for (const k of keys) { const it = pack.items[k]; assert.ok(it && it.glyph, `${a.id} ${k}`); assert.ok(it.name.hi.one && it.name.en.one); }
  }
});
test('skills cover four subjects and every skill has activities; difficulty spreads across the whole range', () => {
  assert.deepEqual([...new Set(pack.skills.map((s) => s.subject))].sort(), ['language', 'logic', 'maths', 'world_around_us']);
  for (const s of pack.skills) assert.ok(pack.activities.some((a) => a.skillId === s.id), s.id);
  assert.deepEqual([...new Set(pack.activities.map((a) => a.difficulty))].sort(), [1, 2, 3, 4, 5]);
});
