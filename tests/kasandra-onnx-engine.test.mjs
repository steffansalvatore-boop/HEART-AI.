import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(new URL('../experimental/kasandra-onnx-engine.js',import.meta.url),'utf8');
const {createKasandraSynthesizer}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const cfg={audio:{sample_rate:22050},phoneme_id_map:{a:[1]},inference:{length_scale:1},num_speakers:1};
const inputs=[];
const ort={Tensor:class {constructor(type,data,shape){this.type=type;this.data=data;this.shape=shape;}},InferenceSession:{create:async()=>({run:async x=>{inputs.push(x);return {output:{data:Float32Array.from([0.1,0.2])}}}})}};
const fetcher=async url=>url.endsWith('.json')?{ok:true,json:async()=>cfg}:{ok:true,arrayBuffer:async()=>new ArrayBuffer(8)};
test('runs Piper model with phoneme IDs and valid ONNX tensor types',async()=>{
 const engine=createKasandraSynthesizer({ort,phonemize:async()=>[1,2,3],fetcher,modelUrl:'https://example.test/model.onnx',configUrl:'https://example.test/model.onnx.json'});
 const result=await engine.synthesize('Ahoj');
 assert.equal(result.sampleRate,22050);
 assert.equal(result.samples.length,2);
 assert.equal(inputs[0].input.type,'int64');
 assert.equal(inputs[0].input_lengths.data[0],3n);
 assert.equal(inputs[0].scales.type,'float32');
});
test('refuses missing Czech phonemizer',()=>{
 assert.throws(()=>createKasandraSynthesizer({ort,modelUrl:'a',configUrl:'b'}),/phonemizer/);
});
test('refuses invalid phoneme IDs',async()=>{
 const engine=createKasandraSynthesizer({ort,phonemize:async()=>[],fetcher,modelUrl:'x',configUrl:'x.json'});
 await assert.rejects(engine.synthesize('Ahoj'),/invalid Piper IDs/);
});
