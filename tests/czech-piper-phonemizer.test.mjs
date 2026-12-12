import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../experimental/czech-piper-phonemizer.js',import.meta.url),'utf8');
const {createPiperPhonemizer}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const cfg={phoneme_id_map:{'^':[1],'$':[2],'_':[0],'a':[3],'b':[4]}};
test('maps eSpeak Czech phonemes to Piper IDs',async()=>{
 const phonemize=createPiperPhonemizer({espeak:{phonemize:async()=>['a','b']}});
 assert.deepEqual(await phonemize('ab',cfg),[1,3,0,4,0,2]);
});
test('refuses unavailable eSpeak engine',()=>assert.throws(()=>createPiperPhonemizer(),/eSpeak/));
test('refuses unsupported phonemes rather than mispronouncing',async()=>{
 const phonemize=createPiperPhonemizer({espeak:{phonemize:async()=>['?']}});
 await assert.rejects(phonemize('?',cfg),/Unsupported/);
});
