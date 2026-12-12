// Kasandra integration candidate. Not enabled in production until real-device verification.
// Install a compatible Piper browser package in the app build; pass it as piper.
// Keeping dependency injectable lets CI test the integration without downloading a 60+ MB model.
import { createOfflinePiperAdapter } from './offline-piper-adapter.js';

export async function createCzechPiperVoice({
  piper,
  voiceId = 'cs_CZ-kasandra-medium',
  onProgress = () => {},
  audioElement,
  urls
} = {}) {
  if (!piper || typeof piper.voices !== 'function' || typeof piper.predict !== 'function') {
    throw new TypeError('Piper browser engine is not installed');
  }
  const available = await piper.voices();
  if (!available || !Object.prototype.hasOwnProperty.call(available, voiceId)) {
    throw new Error('Kasandra is not available in the installed Piper voice catalog');
  }
  const engine = {
    async speak(text) {
      return piper.predict({ text, voiceId }, onProgress);
    }
  };
  const player = createOfflinePiperAdapter({ engine, audioElement, urls });
  return { speak: player.speak, stop: player.stop, voiceId };
}
