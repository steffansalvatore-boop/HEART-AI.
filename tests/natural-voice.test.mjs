import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../experimental/natural-voice-player.js', import.meta.url), 'utf8');
test('hlasový modul neobsahuje pevně zapsané přístupové klíče', () => {
  assert.doesNotMatch(source, /sk-[a-zA-Z0-9]{12,}/);
  assert.match(source, /Authorization: 'Bearer ' \+ token/);
});
test('zastavení přeruší požadavek i přehrávání', () => {
  assert.match(source, /controller\.abort\(\)/);
  assert.match(source, /audioElement\.pause\(\)/);
  assert.match(source, /synth\.cancel\(\)/);
});
test('při výpadku zůstává systémový hlas', () => {
  assert.match(source, /if \(!fallback\) throw error/);
  assert.match(source, /new SpeechSynthesisUtterance\(message\)/);
});
