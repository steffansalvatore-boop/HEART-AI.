// Verified official model reference for future browser/worker integration.
// This is NOT a speech engine; the UI must not advertise Kasandra as enabled
// until the ONNX + Czech phonemizer runtime is verified on Android.
export const CZECH_FEMALE_VOICE = Object.freeze({
  id: 'cs_CZ-kasandra-medium',
  name: 'Kasandra',
  language: 'cs-CZ',
  gender: 'female',
  engine: 'piper',
  modelUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/cs/cs_CZ/kasandra/medium/cs_CZ-kasandra-medium.onnx',
  configUrl: 'https://huggingface.co/rhasspy/piper-voices/resolve/main/cs/cs_CZ/kasandra/medium/cs_CZ-kasandra-medium.onnx.json',
  modelSizeBytes: 63511038,
  readyForProduction: false
});
export async function checkKasandraFiles(fetcher=fetch) {
  const result = {};
  for (const [name,url] of [['config',CZECH_FEMALE_VOICE.configUrl],['model',CZECH_FEMALE_VOICE.modelUrl]]) {
    try {
      const response=await fetcher(url,{method:'HEAD',redirect:'follow'});
      result[name]={ok:response.ok,status:response.status};
    } catch (error) {
      result[name]={ok:false,error:String(error)};
    }
  }
  return result;
}
