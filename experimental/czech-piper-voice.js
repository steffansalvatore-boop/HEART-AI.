// Browser-only Czech Piper integration. Model downloads on first use and is cached by the library.
// Bundler dependency: npm install @realtimex/piper-tts-web@1.1.1
import * as piper from '@realtimex/piper-tts-web';
import { createOfflinePiperAdapter } from './offline-piper-adapter.js';
export async function createCzechPiperVoice({voiceId='cs_CZ-kasandra-medium', onProgress=()=>{}}={}) {
 const available=await piper.voices();
 if (!Object.prototype.hasOwnProperty.call(available,voiceId)) {
   throw new Error('Český hlas Kasandra není dostupný v katalogu knihovny.');
 }
 const engine={
   async speak(text) {
     return piper.predict({text,voiceId},onProgress);
   }
 };
 const player=createOfflinePiperAdapter({engine});
 return {speak:player.speak,stop:player.stop,voiceId};
}
