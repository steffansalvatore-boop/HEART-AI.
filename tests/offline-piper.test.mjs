import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const code=readFileSync(new URL('../experimental/offline-piper-adapter.js',import.meta.url),'utf8');
const {createOfflinePiperAdapter}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
function setup(engine) {
 const played=[];
 const revoked=[];
 const audio={src:'',pause(){},removeAttribute(){},load(){},async play(){played.push(this.src)}};
 const urls={createObjectURL(){return 'blob:test-'+(played.length+1)},revokeObjectURL(x){revoked.push(x)}};
 return {player:createOfflinePiperAdapter({engine,audioElement:audio,urls}),played,revoked};
}
test('plays offline-generated WAV without TTS network request',async()=>{
 const x=setup({speak:async()=>new Blob(['RIFF'],{type:'audio/wav'})});
 await x.player.speak('Ahoj');
 assert.equal(x.played.length,1);
});
test('stopped generation never starts playing',async()=>{
 let resolve;
 const x=setup({speak:()=>new Promise(r=>resolve=r)});
 const task=x.player.speak('Ahoj');
 x.player.stop();
 resolve(new Blob(['RIFF'],{type:'audio/wav'}));
 await task;
 assert.equal(x.played.length,0);
});
test('empty model response fails safely',async()=>{
 const x=setup({speak:async()=>new Blob([])});
 await assert.rejects(x.player.speak('Ahoj'),/no audio/);
});
