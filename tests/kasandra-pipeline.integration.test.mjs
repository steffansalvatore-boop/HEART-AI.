import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

test('full Kasandra pipeline produces and plays WAV with mocked runtime', async () => {
 const dir=mkdtempSync(join(tmpdir(),'kasandra-'));
 try {
  const files=['kasandra-pipeline.js','czech-piper-phonemizer.js','kasandra-onnx-engine.js','pcm-to-wav.js','offline-piper-adapter.js','kasandra-source.js'];
  writeFileSync(join(dir,'package.json'),JSON.stringify({type:'module'}));
  for (const file of files) writeFileSync(join(dir,file),readFileSync(new URL('../experimental/'+file,import.meta.url)));
  const {createKasandraPipeline}=await import(pathToFileURL(join(dir,'kasandra-pipeline.js')));
  let played=false,src='';
  const audio={pause(){},removeAttribute(){src='';},load(){},set src(v){src=v;},get src(){return src;},async play(){played=true;}};
  const cfg={audio:{sample_rate:22050},phoneme_id_map:{'^':[1],'$':[2],'_':[0],'a':[3]}};
  const fetcher=async url=>url.endsWith('.json')?{ok:true,json:async()=>cfg}:{ok:true,arrayBuffer:async()=>new ArrayBuffer(16)};
  const ort={Tensor:class {constructor(type,data,shape){this.type=type;this.data=data;this.shape=shape;}},InferenceSession:{create:async()=>({run:async()=>({output:{data:Float32Array.from([0.1,0.2])}})})}};
  let wav;
  const urls={createObjectURL(blob){wav=blob;return 'blob:kasandra';},revokeObjectURL(){}};
  const player=createKasandraPipeline({ort,espeak:{phonemize:async()=>['a']},fetcher,audioElement:audio,urls});
  await player.speak('Ahoj');
  assert.equal(played,true);assert.equal(src,'blob:kasandra');assert.equal(wav.type,'audio/wav');
  assert.equal(new DataView(await wav.arrayBuffer()).getUint32(24,true),22050);
  player.stop();assert.equal(src,'');
 } finally {rmSync(dir,{recursive:true,force:true});}
});
