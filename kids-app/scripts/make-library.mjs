import fs from 'node:fs';
const library = { categories: [] };
fs.writeFileSync('src/content/library.json', JSON.stringify(library, null, 2));
console.log('library.json: ready');
