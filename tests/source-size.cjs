const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
function inspect(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) inspect(filename);
    else if (/\.(tsx?|cjs)$/.test(filename) && entry.name !== 'database.types.ts') {
      const count = fs.readFileSync(filename, 'utf8').trimEnd().split(/\r?\n/).length;
      assert.ok(count <= 200, filename + ' exceeds 200 lines');
    }
  }
}
for (const directory of ['lib', 'live', 'components', 'screens', 'src', 'tests']) inspect(directory);
console.log('Every application source and test file has at most 200 lines.');
