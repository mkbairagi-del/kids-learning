import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { GivePayload, MatchPayload, Pack, PatternPayload, SortPayload } from '../src/engine/types';
import { correctChoice } from '../src/engine/path';
import { belongsTo, giveIsRight, patternAnswer, patternAt, patternShown, sortComplete, spokenWord } from '../src/engine/templates';

const pack: Pack = JSON.parse(fs.readFileSync('src/content/pack.json', 'utf8'));
const get = (id: string) => pack.activities.find((a) => a.id === id)!;

test('pattern rule: AB, AAB, ABB, ABC and AABB all continue correctly', () => {
  const k = { A: 'flower', B: 'kite', C: 'mango' };
  const mk = (unit: string, shown: number): PatternPayload => ({ unit, keys: k, shown, options: [] });
  assert.deepEqual(patternShown(mk('AB', 5)), ['flower', 'kite', 'flower', 'kite', 'flower']);
  assert.equal(patternAnswer(mk('AB', 5)), 'kite');
  assert.equal(patternAnswer(mk('AAB', 7)), 'flower');       // A A B A A B A -> A
  assert.equal(patternAnswer(mk('ABB', 7)), 'kite');         // A B B A B B A -> B
  assert.equal(patternAnswer(mk('ABC', 7)), 'kite');         // A B C A B C A -> B
  assert.equal(patternAnswer(mk('AABB', 9)), 'flower');      // A A B B A A B B A -> A
  assert.equal(patternAt(mk('ABC', 7), 100), 'kite');
});
test('sorting: a picture only fits its own group, and the game is done when everything is placed', () => {
  const a = get('s-food_plants-vehicles-d1'); const p = a.payload as SortPayload;
  for (const i of p.items) {
    const right = pack.items[i].group;
    const wrong = p.bins.find((b) => b !== right)!;
    assert.equal(belongsTo(pack, i, right), true); assert.equal(belongsTo(pack, i, wrong), false);
  }
  const placed: Record<string, string> = {};
  for (const i of p.items) { assert.equal(sortComplete(p, placed), false); placed[i] = pack.items[i].group; }
  assert.equal(sortComplete(p, placed), true);
  assert.equal(correctChoice(a), 'done');
});
test('give n: only the exact number counts, and the game answer is "done"', () => {
  const a = get('g-4-' + (a4 => a4)(Object.keys(pack.items).find((k) => get(`g-4-${k}`)) as string)); const p = a.payload as GivePayload;
  for (let n = 0; n <= p.supply; n++) assert.equal(giveIsRight(p, n), n === 4);
  assert.equal(correctChoice(a), 'done');
});
test('listening: the spoken word is the target\'s name in the chosen language, and the answer is the target', () => {
  const a = get('l-mango-d2'); const p = a.payload as MatchPayload;
  assert.equal(spokenWord(pack, a, 'en'), 'mango'); assert.equal(spokenWord(pack, a, 'hi'), 'आम');
  assert.equal(correctChoice(a), 'mango'); assert.ok(p.options.includes('mango'));
});
test('every game has exactly one correct final answer the host can check', () => {
  for (const a of pack.activities) { const c = correctChoice(a); assert.ok(typeof c === 'string' && c.length > 0, a.id); }
  const pattern = get('p-aab-0'); assert.equal(correctChoice(pattern), patternAnswer(pattern.payload as PatternPayload));
});
