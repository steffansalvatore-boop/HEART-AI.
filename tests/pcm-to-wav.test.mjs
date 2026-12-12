import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../experimental/pcm-to-wav.js',import.meta.url),'utf8');
const {pcmToWav}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
test('writes playable WAV header and 16-bit mono audio',async()=>{
 const blob=pcmToWav(Float32Array.from([-1,0,1]),22050);
 assert.equal(blob.type,'audio/wav');
 const view=new DataView(await blob.arrayBuffer());
 const tag=(i,n)=>Array.from({length:n},(_,j)=>String.fromCharCode(view.getUint8(i+j))).join('');
 assert.equal(tag(0,4),'RIFF');assert.equal(tag(8,4),'WAVE');
 assert.equal(view.getUint32(24,true),22050);
 assert.equal(view.getUint32(40,true),6);
 assert.equal(view.getInt16(44,true),-32768);
 assert.equal(view.getInt16(48,true),32767);
});
test('rejects empty PCM',()=>assert.throws(()=>pcmToWav(new Float32Array(),22050)));
test('rejects invalid sample rate',()=>assert.throws(()=>pcmToWav(Float32Array.of(0),0)));
