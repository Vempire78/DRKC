const assert = require('assert');
const validator = require('../src/modules/creator/validator');

let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log(`PASS: ${name}`); }
  catch (e) { failed++; console.log(`FAIL: ${name} — ${e.message}`); }
}

test('validator rejects missing name', () => {
  const r = validator.validatePreset({});
  assert.strictEqual(r.ok, false);
});

test('validator accepts minimal valid preset', () => {
  const r = validator.validatePreset({ name: 'X', type: 0, buttons: [] });
  assert.strictEqual(r.ok, true);
});

test('validator rejects URL in image asset', () => {
  const r = validator.validatePreset({
    name: 'X',
    assets: { largeImage: 'https://example.com/a.png' },
    buttons: [],
  });
  assert.strictEqual(r.ok, false);
});

test('validator rejects 3 buttons', () => {
  const r = validator.validatePreset({
    name: 'X',
    buttons: [
      { label: 'a', url: 'https://x.com' },
      { label: 'b', url: 'https://y.com' },
      { label: 'c', url: 'https://z.com' },
    ],
  });
  assert.strictEqual(r.ok, false);
});

test('validator rejects party current > max', () => {
  const r = validator.validatePreset({
    name: 'X',
    party: { current: 5, max: 3 },
    buttons: [],
  });
  assert.strictEqual(r.ok, false);
});

test('preset name validation', () => {
  assert.strictEqual(validator.validatePresetName('').ok, false);
  assert.strictEqual(validator.validatePresetName('Valid').ok, true);
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);