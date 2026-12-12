import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const adapter=readFileSync(new URL('../kasandra-voice.js',import.meta.url),'utf8');
test('Kasandra is selectable in voice menu',()=>{assert.match(html,/kas\.value='kasandra'/);assert.match(html,/Kasandra – český ženský hlas/);});
test('existing chat speech calls Kasandra and preserves fallback',()=>{assert.match(html,/db\.voiceId==='kasandra'/);assert.match(html,/KasandraVoice\?\.speak/);assert.match(html,/SpeechSynthesisUtterance/);});
test('stop cancels neural playback',()=>{assert.match(html,/KasandraVoice\?\.stop/);assert.match(adapter,/function stop\(\)/);});
test('model only loads on demand and is not fetched at app startup',()=>{assert.match(adapter,/async function loadEngine/);assert.match(adapter,/await loadEngine\(\)/);assert.doesNotMatch(html,/<script[^>]+\.onnx/);});
test('neural speech errors surface to user',()=>{assert.match(html,/onError:e=>/);});

test('hands-free conversation uses Kasandra rather than device TTS',()=>{assert.match(html,/if\(db\.voiceId==='kasandra'\)\{if\(!beginVoice\(stop\)\)/);assert.match(html,/window\.KasandraVoice\.speak\(last\.content/);});
test('natural voice button selects Kasandra at requested speed',()=>{assert.match(html,/naturalVoice'\)\.onclick=\(\)=>\{db\.rate=1\.1;db\.pitch=1\.0/);assert.match(html,/db\.voiceId='kasandra'/);});
