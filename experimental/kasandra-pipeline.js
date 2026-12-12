// Complete orchestration of the injectable Piper components.
// Production activation requires a real browser eSpeak-NG runtime and ONNX Runtime WASM.
import { createPiperPhonemizer } from './czech-piper-phonemizer.js';
import { createKasandraSynthesizer } from './kasandra-onnx-engine.js';
import { pcmToWav } from './pcm-to-wav.js';
import { createOfflinePiperAdapter } from './offline-piper-adapter.js';
import { CZECH_FEMALE_VOICE } from './kasandra-source.js';

export function createKasandraPipeline({ ort, espeak, fetcher, audioElement, urls } = {}) {
  const phonemize = createPiperPhonemizer({ espeak, voice: 'cs' });
  const synthesizer = createKasandraSynthesizer({
    ort, phonemize, fetcher,
    modelUrl: CZECH_FEMALE_VOICE.modelUrl,
    configUrl: CZECH_FEMALE_VOICE.configUrl
  });
  const engine = {
    async speak(text) {
      const { samples, sampleRate } = await synthesizer.synthesize(text);
      return pcmToWav(samples, sampleRate);
    }
  };
  const player = createOfflinePiperAdapter({ engine, audioElement, urls });
  return { speak: player.speak, stop: player.stop };
}
