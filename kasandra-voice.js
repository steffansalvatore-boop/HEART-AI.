// Optional Kasandra voice for the existing KINDHEARTED AI chat.
// Load this script before the application's inline script. It does not modify chat storage.
(function(){
 const base='https://piper-tts.github.io/vendor/';
 const model='https://huggingface.co/rhasspy/piper-voices/resolve/main/cs/cs_CZ/kasandra/medium/cs_CZ-kasandra-medium.onnx';
 let engine,enginePromise,phonemizer,phonemizerPromise,ctx,source,generation=0;
 const script=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(Error('Nepodařilo se načíst hlasovou knihovnu'));document.head.append(s)});
 async function loadEngine(){
  if(engine)return engine;
  enginePromise ||= (async()=>{
   if(!window.ort)await script(base+'ort/ort.wasm.min.js');
   ort.env.wasm.wasmPaths=base+'ort/';ort.env.wasm.numThreads=1;
   if(!window.createPiperPhonemize)await script(base+'phonemize/piper_phonemize.js');
   const [mr,cr]=await Promise.all([fetch(model),fetch(model+'.json')]);
   if(!mr.ok||!cr.ok)throw Error('Model Kasandra není dostupný');
   const [bytes,cfg]=await Promise.all([mr.arrayBuffer(),cr.json()]);
   engine={session:await ort.InferenceSession.create(bytes,{executionProviders:['wasm']}),cfg};
   return engine;
  })().catch(e=>{enginePromise=null;throw e});
  return enginePromise;
 }
 async function getPhonemes(text,lang){
  if(!phonemizer){
   phonemizerPromise ||= (async()=>{
    let output=[];
    const mod=await createPiperPhonemize({print:s=>output.push(JSON.parse(s)),printErr:s=>console.warn(s),locateFile:f=>base+'phonemize/'+f});
    return {run(t,l){output=[];const rc=mod.callMain(['--espeak_data','/espeak-ng-data','--language',l,'--input',JSON.stringify([{text:t}])]);if(rc!==0||!output[0]?.phoneme_ids?.length)throw Error('Česká výslovnost selhala');return output[0].phoneme_ids}};
   })().catch(e=>{phonemizerPromise=null;throw e});
   phonemizer=await phonemizerPromise;
  }
  return phonemizer.run(text,lang);
 }
 function stop(){generation++;if(source){try{source.stop()}catch{}source=null}}
 async function speak(text,{rate=1.1,onStart,onEnd,onError}={}){
  stop();const current=generation;
  try{
   ctx ||= new (window.AudioContext||window.webkitAudioContext)();
   await ctx.resume();
   const {session,cfg}=await loadEngine();
   if(current!==generation)return;
   const ids=await getPhonemes(String(text).slice(0,800),cfg.espeak?.voice||'cs');
   if(current!==generation)return;
   const feeds={input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),scales:new ort.Tensor('float32',Float32Array.from([cfg.inference?.noise_scale??0.667,(cfg.inference?.length_scale??1)/Math.max(.7,Math.min(1.5,rate)),cfg.inference?.noise_w??0.8]),[3])};
   if((cfg.num_speakers??1)>1)feeds.sid=new ort.Tensor('int64',BigInt64Array.of(0n),[1]);
   const result=await session.run(feeds);
   if(current!==generation)return;
   const pcm=result.output?.data;if(!pcm?.length)throw Error('Kasandra nevytvořila zvuk');
   const buffer=ctx.createBuffer(1,pcm.length,cfg.audio.sample_rate);
   buffer.getChannelData(0).set(pcm);
   const node=ctx.createBufferSource();source=node;node.buffer=buffer;node.connect(ctx.destination);
   node.onended=()=>{if(current===generation){source=null;onEnd?.()}};
   onStart?.();node.start();
  }catch(e){if(current===generation)onError?.(e)}
 }
 window.KasandraVoice={speak,stop};
})();
