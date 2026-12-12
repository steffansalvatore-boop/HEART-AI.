import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../experimental/natural-voice-player.js', import.meta.url), 'utf8');
const { createVoicePlayer } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
function setup(fetcher = async () => { throw Error('offline'); }) {
  const spoken = [];
  let cancelled = 0, paused = 0;
  const synth = { cancel(){cancelled++}, getVoices(){return [{lang:'cs-CZ',name:'Čeština'}]}, speak(x){spoken.push(x)} };
  const audioElement = {pause(){paused++}, removeAttribute(){},load(){},src:''};
  const player = createVoicePlayer({audioElement,synth,fetcher,utteranceFactory:text=>({text})});
  return {player,spoken,get cancelled(){return cancelled},get paused(){return paused}};
}
test('fallback to Czech device voice when provider is unavailable', async()=>{
  const x=setup();
  await x.player.speak('Ahoj světe', {endpoint:'/api/tts',token:'session'});
  assert.equal(x.spoken.length,1);
  assert.equal(x.spoken[0].lang,'cs-CZ');
  assert.equal(x.spoken[0].rate,1.1);
});
test('stop cancels speech and playback', async()=>{
  const x=setup();
  await x.player.speak('Test');
  x.player.stop();
  assert.ok(x.cancelled>=2);
  assert.ok(x.paused>=2);
});
test('interrupted network request must not speak old response', async()=>{
  let resolve;
  const x=setup(()=>new Promise(r=>{resolve=r}));
  const pending=x.player.speak('Stará zpráva',{endpoint:'/api/tts',token:'session'});
  x.player.stop();
  resolve({ok:false,status:500,headers:{get:()=>''}});
  await pending;
  assert.equal(x.spoken.length,0);
});
test('invalid audio falls back to device voice', async()=>{
  const x=setup(async()=>({ok:true,headers:{get:()=> 'text/html'},blob:async()=>new Blob(['bad'])}));
  await x.player.speak('Odpověď',{endpoint:'/api/tts',token:'session'});
  assert.equal(x.spoken.length,1);
});
test('provider errors propagate when fallback disabled', async()=>{
  const x=setup();
  await assert.rejects(x.player.speak('Test',{endpoint:'/api/tts',token:'session',fallback:false}),/offline/);
});
test('no secrets embedded in voice source',()=>assert.doesNotMatch(source,/sk-[a-zA-Z0-9]{12,}/));

test('free Czech Kasandra model is pinned and paid TTS is not enabled',()=>{
  const config=JSON.parse(readFileSync(new URL('../experimental/kasandra-model.json', import.meta.url),'utf8'));
  assert.equal(config.language,'cs-CZ');
  assert.equal(config.gender,'female');
  assert.equal(config.engine,'piper');
  assert.equal(config.readyForProduction,false);
  assert.match(config.modelUrl,/rhasspy\/piper-voices\/resolve\/main\/cs\/cs_CZ\/kasandra\/medium/);
  assert.ok(config.modelSizeBytes > 60000000);
});
