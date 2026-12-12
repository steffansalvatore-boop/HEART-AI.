import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const base = new URL('../experimental/', import.meta.url);
const adapter = readFileSync(new URL('offline-piper-adapter.js',base),'utf8');
const voice = readFileSync(new URL('czech-piper-voice.js',base),'utf8')
  .replace("import { createOfflinePiperAdapter } from './offline-piper-adapter.js';", '');
const {createOfflinePiperAdapter}=await import('data:text/javascript;base64,'+Buffer.from(adapter).toString('base64'));
const {createCzechPiperVoice}=await import('data:text/javascript;base64,'+Buffer.from('const createOfflinePiperAdapter=globalThis.__testAdapter;\n'+voice).toString('base64')).catch(()=>({}));
globalThis.__testAdapter=createOfflinePiperAdapter;
const {createCzechPiperVoice: createVoice}=await import('data:text/javascript;base64,'+Buffer.from('const createOfflinePiperAdapter=globalThis.__testAdapter;\n'+voice+'\n//#'+Date.now()).toString('base64'));
test('Kasandra is selected and speech is played',async()=>{
 let received;
 const audio={src:'',pause(){},removeAttribute(){},load(){},async play(){this.played=true}};
 const piper={voices:async()=>({'cs_CZ-kasandra-medium':{}}),predict:async req=>{received=req;return new Blob(['RIFF'],{type:'audio/wav'})}};
 const result=await createVoice({piper,audioElement:audio,urls:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}}});
 await result.speak('Ahoj');
 assert.equal(received.voiceId,'cs_CZ-kasandra-medium');
 assert.equal(received.text,'Ahoj');
 assert.equal(audio.played,true);
});
test('unavailable model is rejected',async()=>{
 await assert.rejects(createVoice({piper:{voices:async()=>({}),predict:async()=>{}}}),/not available/);
});
test('missing Piper engine is rejected',async()=>{
 await assert.rejects(createVoice(),/not installed/);
});
