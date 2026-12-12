import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../experimental/kasandra-source.js',import.meta.url),'utf8');
const {CZECH_FEMALE_VOICE,checkKasandraFiles}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
test('female Czech Kasandra uses official model and config',()=>{
 assert.equal(CZECH_FEMALE_VOICE.language,'cs-CZ');
 assert.equal(CZECH_FEMALE_VOICE.gender,'female');
 assert.match(CZECH_FEMALE_VOICE.modelUrl,/cs_CZ-kasandra-medium\.onnx$/);
 assert.match(CZECH_FEMALE_VOICE.configUrl,/cs_CZ-kasandra-medium\.onnx\.json$/);
 assert.equal(CZECH_FEMALE_VOICE.readyForProduction,false);
});
test('checks both model resources without downloading model',async()=>{
 const requests=[];
 const results=await checkKasandraFiles(async (url,options)=>{
 requests.push([url,options.method]);
 return {ok:true,status:200};
 });
 assert.equal(results.model.ok,true);
 assert.equal(results.config.ok,true);
 assert.equal(requests.length,2);
 assert.ok(requests.every(([,method])=>method==='HEAD'));
});
test('failed source check reports failure safely',async()=>{
 const results=await checkKasandraFiles(async()=>{throw Error('offline')});
 assert.equal(results.model.ok,false);
 assert.equal(results.config.ok,false);
});
