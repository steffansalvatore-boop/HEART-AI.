// Adapter for an offline Piper browser engine. Engine must expose speak(text)
// returning a WAV Blob. No remote TTS calls or secrets.
export function createOfflinePiperAdapter({ engine, audioElement = new Audio(), urls = URL } = {}) {
  if (!engine || typeof engine.speak !== 'function') throw new TypeError('Piper engine is required');
  let generation = 0;
  let activeUrl = null;
  function stop() {
    generation++;
    audioElement.pause();
    audioElement.removeAttribute('src');
    audioElement.load();
    if (activeUrl) urls.revokeObjectURL(activeUrl);
    activeUrl = null;
  }
  async function speak(text) {
    stop();
    const id = generation;
    const message = String(text || '').trim().slice(0, 1000);
    if (!message) return;
    const wav = await engine.speak(message);
    if (id !== generation) return;
    if (!(wav instanceof Blob) || !wav.size) throw new Error('Piper returned no audio');
    activeUrl = urls.createObjectURL(wav);
    audioElement.src = activeUrl;
    await audioElement.play();
  }
  return { speak, stop };
}
