// Builds src/content/pack.json: seed content for the first slice (Hindi + English).
// Emoji are PLACEHOLDER art. Real illustrations replace them; old Android phones may not show some emoji.
import fs from 'node:fs';

const items = {
  diya:     { glyph: '🪔', group: 'objects',     g: 'm', hi: ['दीया', 'दीये'],     en: ['diya', 'diyas'] },
  mango:    { glyph: '🥭', group: 'food_plants', g: 'm', hi: ['आम', 'आम'],         en: ['mango', 'mangoes'] },
  kite:     { glyph: '🪁', group: 'objects',     g: 'f', hi: ['पतंग', 'पतंगें'],    en: ['kite', 'kites'] },
  coconut:  { glyph: '🥥', group: 'food_plants', g: 'm', hi: ['नारियल', 'नारियल'], en: ['coconut', 'coconuts'] },
  flower:   { glyph: '🌼', group: 'food_plants', g: 'm', hi: ['फूल', 'फूल'],       en: ['flower', 'flowers'] },
  banana:   { glyph: '🍌', group: 'food_plants', g: 'm', hi: ['केला', 'केले'],      en: ['banana', 'bananas'] },
  parrot:   { glyph: '🦜', group: 'animals',     g: 'm', hi: ['तोता', 'तोते'],      en: ['parrot', 'parrots'] },
  cow:      { glyph: '🐄', group: 'animals',     g: 'f', hi: ['गाय', 'गायें'],      en: ['cow', 'cows'] },
  peacock:  { glyph: '🦚', group: 'animals',     g: 'm', hi: ['मोर', 'मोर'],        en: ['peacock', 'peacocks'] },
  squirrel: { glyph: '🐿️', group: 'animals',    g: 'f', hi: ['गिलहरी', 'गिलहरियाँ'], en: ['squirrel', 'squirrels'] },
  drum:     { glyph: '🥁', group: 'objects',     g: 'm', hi: ['ढोल', 'ढोल'],        en: ['drum', 'drums'] },
  balloon:  { glyph: '🎈', group: 'objects',     g: 'm', hi: ['गुब्बारा', 'गुब्बारे'], en: ['balloon', 'balloons'] },
  bell:     { glyph: '🔔', group: 'objects',     g: 'f', hi: ['घंटी', 'घंटियाँ'],    en: ['bell', 'bells'] },
  auto:     { glyph: '🛺', group: 'vehicles',    g: 'm', hi: ['ऑटो', 'ऑटो'],        en: ['auto-rickshaw', 'auto-rickshaws'] },
  train:    { glyph: '🚆', group: 'vehicles',    g: 'f', hi: ['रेलगाड़ी', 'रेलगाड़ियाँ'], en: ['train', 'trains'] },
  bus:      { glyph: '🚌', group: 'vehicles',    g: 'f', hi: ['बस', 'बसें'],        en: ['bus', 'buses'] },
  bicycle:  { glyph: '🚲', group: 'vehicles',    g: 'f', hi: ['साइकिल', 'साइकिलें'], en: ['bicycle', 'bicycles'] },
};
const countItems = ['diya', 'mango', 'kite', 'coconut', 'flower', 'banana', 'parrot'];
const numberWords = {
  hi: ['', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस'],
  en: ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
};
const skills = [
  { id: 's_count_1_3',  subject: 'maths', minLevel: 'balvatika_1', sortOrder: 10, prereqs: [], outcomeRef: null, title: { hi: 'गिनती 1 से 3', en: 'Counting 1 to 3' } },
  { id: 's_count_4_5',  subject: 'maths', minLevel: 'balvatika_2', sortOrder: 20, prereqs: ['s_count_1_3'], outcomeRef: null, title: { hi: 'गिनती 4 से 5', en: 'Counting 4 to 5' } },
  { id: 's_count_6_10', subject: 'maths', minLevel: 'balvatika_3', sortOrder: 30, prereqs: ['s_count_4_5'], outcomeRef: null, title: { hi: 'गिनती 6 से 10', en: 'Counting 6 to 10' } },
  { id: 's_know_food_plants', subject: 'world_around_us', minLevel: 'balvatika_1', sortOrder: 10, prereqs: [], outcomeRef: null, title: { hi: 'फल और पौधे', en: 'Fruits and plants' } },
  { id: 's_know_animals',     subject: 'world_around_us', minLevel: 'balvatika_1', sortOrder: 20, prereqs: [], outcomeRef: null, title: { hi: 'जानवर और पक्षी', en: 'Animals and birds' } },
  { id: 's_know_vehicles',    subject: 'world_around_us', minLevel: 'balvatika_1', sortOrder: 30, prereqs: [], outcomeRef: null, title: { hi: 'सवारियाँ', en: 'Things that carry us' } },
  { id: 's_listen_words', subject: 'language', minLevel: 'balvatika_1', sortOrder: 10, prereqs: [], outcomeRef: null, title: { hi: 'सुनो और पहचानो', en: 'Listen and find' } },
  { id: 's_sort_groups', subject: 'logic', minLevel: 'balvatika_2', sortOrder: 10, prereqs: [], outcomeRef: null, title: { hi: 'समूह बनाओ', en: 'Sort into groups' } },
  { id: 's_pattern_ab', subject: 'logic', minLevel: 'balvatika_2', sortOrder: 20, prereqs: [], outcomeRef: null, title: { hi: 'क्रम पहचानो', en: 'Spot the pattern' } },
  { id: 's_pattern_abc', subject: 'logic', minLevel: 'class_1', sortOrder: 30, prereqs: ['s_pattern_ab'], outcomeRef: null, title: { hi: 'लंबे क्रम', en: 'Longer patterns' } },
  { id: 's_give_1_5', subject: 'maths', minLevel: 'balvatika_2', sortOrder: 15, prereqs: ['s_count_1_3'], outcomeRef: null, title: { hi: 'टोकरी भरो: 1 से 5', en: 'Fill the basket: 1 to 5' } },
  { id: 's_give_6_10', subject: 'maths', minLevel: 'balvatika_3', sortOrder: 35, prereqs: ['s_count_4_5', 's_give_1_5'], outcomeRef: null, title: { hi: 'टोकरी भरो: 6 से 10', en: 'Fill the basket: 6 to 10' } },
];
const groupInfo = {
  food_plants: { name: { hi: 'फल और पौधे', en: 'Fruits and plants' }, glyph: '🥭' },
  animals: { name: { hi: 'जानवर और पक्षी', en: 'Animals and birds' }, glyph: '🐾' },
  vehicles: { name: { hi: 'सवारियाँ', en: 'Things that carry us' }, glyph: '🚌' },
  objects: { name: { hi: 'काम की चीज़ें', en: 'Things we use' }, glyph: '🧺' },
};
const mk = (it) => ({ glyph: it.glyph, group: it.group, name: { hi: { one: it.hi[0], many: it.hi[1] }, en: { one: it.en[0], many: it.en[1] } } });
const activities = [];

for (let n = 1; n <= 10; n++) {
  const key = countItems[(n - 1) % countItems.length], it = items[key];
  const skillId = n <= 3 ? 's_count_1_3' : n <= 5 ? 's_count_4_5' : 's_count_6_10';
  const difficulty = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5][n - 1];
  const wanted = difficulty <= 2 ? 3 : 4;
  const opts = new Set([n]);
  for (const d of [1, -1, 2, -2, 3, -3]) { const v = n + d; if (v >= 1 && v <= 10 && opts.size < wanted) opts.add(v); }
  const q = it.g === 'f' ? 'कितनी' : 'कितने';
  activities.push({
    id: `c-${n}-${key}`, skillId, type: 'count', difficulty, status: 'published',
    payload: { item: key, count: n, options: [...opts].sort((a, b) => a - b) },
    text: {
      hi: { prompt: `${q} ${it.hi[1]} हैं? एक-एक को छूकर गिनो।`, hint: 'हर एक को छूओ और साथ में गिनो।' },
      en: { prompt: `How many ${it.en[1]} are there? Tap each one to count.`, hint: 'Touch each one and count along.' },
    },
  });
}
const groups = { food_plants: 's_know_food_plants', animals: 's_know_animals', vehicles: 's_know_vehicles' };
for (const [group, skillId] of Object.entries(groups)) {
  const keys = Object.keys(items).filter((k) => items[k].group === group);
  keys.forEach((key, i) => {
    const it = items[key], which = it.g === 'f' ? 'कौन-सी' : 'कौन-सा';
    const others = keys.filter((k) => k !== key);
    const rot = [...others.slice(i % others.length), ...others.slice(0, i % others.length)];
    for (const [difficulty, nOthers] of [[1, 1], [2, 2]]) {
      activities.push({
        id: `m-${key}-d${difficulty}`, skillId, type: 'match', difficulty, status: 'published',
        payload: { target: key, options: [key, ...rot.slice(0, nOthers)].sort() },
        text: {
          hi: { prompt: `इनमें से ${it.hi[0]} ${which} है?`, hint: 'ध्यान से देखो और छूओ।' },
          en: { prompt: `Which one is the ${it.en[0]}?`, hint: 'Look closely, then tap.' },
        },
      });
    }
  });
}

// ---- listening: hear a word, tap the picture (the word is not printed) ----
const allKeys = Object.keys(items);
allKeys.forEach((key, idx) => {
  const it = items[key];
  const same = allKeys.filter((k) => k !== key && items[k].group === it.group);
  const other = allKeys.filter((k) => k !== key && items[k].group !== it.group);
  const r = idx % other.length, rotated = [...other.slice(r), ...other.slice(0, r)];
  for (const [difficulty, pool] of [[1, rotated], [2, [...same, ...rotated]]]) {
    activities.push({
      id: `l-${key}-d${difficulty}`, skillId: 's_listen_words', type: 'listen', difficulty, status: 'published',
      payload: { target: key, options: [key, ...pool.slice(0, difficulty === 1 ? 1 : 2)].sort() },
      text: {
        hi: { prompt: 'सुनो! जो सुनाई दे, उस तस्वीर को छूओ।', hint: 'फिर से सुनने के लिए 🔊 दबाओ।' },
        en: { prompt: 'Listen! Tap the picture you hear.', hint: 'Press 🔊 to hear it again.' },
      },
    });
  }
});
// ---- sorting: put pictures in the group they belong to (tap a picture, then tap a group) ----
const byGroup = (g) => allKeys.filter((k) => items[k].group === g);
const pairs = [['food_plants', 'vehicles'], ['animals', 'vehicles'], ['food_plants', 'animals'], ['objects', 'animals'], ['objects', 'food_plants'], ['vehicles', 'objects']];
pairs.forEach(([g1, g2], pi) => {
  for (const [difficulty, per] of [[1, 2], [2, 3], [3, 4]]) {
    const pick = (g) => { const a = byGroup(g), r = pi % a.length; return [...a.slice(r), ...a.slice(0, r)].slice(0, per); };
    const a = pick(g1), b = pick(g2), mixed = [];
    for (let i = 0; i < per; i++) mixed.push(a[i], b[i]);
    activities.push({
      id: `s-${g1}-${g2}-d${difficulty}`, skillId: 's_sort_groups', type: 'sort', difficulty, status: 'published',
      payload: { bins: [g1, g2], items: mixed },
      text: {
        hi: { prompt: 'पहले तस्वीर को छूओ, फिर उसके सही समूह को छूओ।', hint: 'सोचो, यह किसके साथ रहेगा?' },
        en: { prompt: 'Tap a picture, then tap the group it belongs to.', hint: 'Think about what it goes with.' },
      },
    });
  }
});
// ---- patterns: which picture comes next? ----
const sets = [['flower', 'kite', 'mango'], ['diya', 'banana', 'bus'], ['parrot', 'train', 'coconut'], ['cow', 'bell', 'balloon']];
const units = [['AB', 5, 1, 's_pattern_ab'], ['AAB', 7, 2, 's_pattern_ab'], ['ABB', 7, 2, 's_pattern_ab'], ['ABC', 7, 3, 's_pattern_abc'], ['AABB', 9, 4, 's_pattern_abc']];
sets.forEach((set, si) => {
  for (const [unit, shown, difficulty, skillId] of units) {
    const letters = [...new Set(unit)], keys = Object.fromEntries(letters.map((l, i) => [l, set[i]]));
    const answer = keys[unit[shown % unit.length]];
    const outside = allKeys.filter((k) => !Object.values(keys).includes(k)), extra = outside[(si * 3) % outside.length];
    const wrong = [...Object.values(keys).filter((k) => k !== answer), extra].slice(0, 2);
    activities.push({
      id: `p-${unit.toLowerCase()}-${si}`, skillId, type: 'pattern', difficulty, status: 'published',
      payload: { unit, keys, shown, options: [answer, ...wrong].sort() },
      text: {
        hi: { prompt: 'आगे कौन-सी तस्वीर आएगी?', hint: 'क्रम को ध्यान से देखो।' },
        en: { prompt: 'Which picture comes next?', hint: 'Look at the pattern again.' },
      },
    });
  }
});
// ---- give n: put exactly n pictures in the basket (the 'tap' type) ----
for (let n = 1; n <= 10; n++) {
  const key = countItems[(n + 2) % countItems.length], it = items[key];
  activities.push({
    id: `g-${n}-${key}`, skillId: n <= 5 ? 's_give_1_5' : 's_give_6_10', type: 'tap', difficulty: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5][n - 1], status: 'published',
    payload: { item: key, target: n, supply: Math.min(12, n + 3) },
    text: {
      hi: { prompt: `टोकरी में ${numberWords.hi[n]} ${n === 1 ? it.hi[0] : it.hi[1]} डालो।`, hint: 'एक-एक करके डालो और गिनो।' },
      en: { prompt: `Put ${numberWords.en[n]} ${n === 1 ? it.en[0] : it.en[1]} in the basket.`, hint: 'Put them in one at a time and count.' },
    },
  });
}
const pack = {
  code: 'starter-hi-en', version: 2, langs: ['hi', 'en'], numberWords, skills, groups: groupInfo,
  items: Object.fromEntries(Object.entries(items).map(([k, v]) => [k, mk(v)])), activities,
};
fs.writeFileSync(new URL('../src/content/pack.json', import.meta.url), JSON.stringify(pack, null, 1));
console.log(`pack.json: ${skills.length} skills, ${activities.length} activities`);
