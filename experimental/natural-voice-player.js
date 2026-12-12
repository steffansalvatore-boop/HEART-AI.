// Isolated voice prototype. No paid provider is enabled.
export function createVoicePlayer({ audioElement = new Audio(), synth = globalThis.speechSynthesis, fetcher = fetch, utteranceFactory = text => new SpeechSynthesisUtterance(text) } = {}) {
  let controller = null;
  let generation = 0;
  let objectUrl = null;
  function stop() {
    generation++;
    controller?.abort();
    controller = null;
    audioElement.pause();
    audioElement.removeAttribute('src');
    audioElement.load();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    synth?.cancel();
  }
  async function speak(text, { endpoint, token, language = 'cs-CZ', fallback = true } = {}) {
    stop();
    const current = generation;
    const message = String(text ?? '').trim().slice(0, 4000);
    if (!message) return;
    if (endpoint && token) {
      controller = new AbortController();
      try {
        const response = await fetcher(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ text: message, language }),
          signal: controller.signal
        });
        if (!response.ok) throw new Error('TTS HTTP ' + response.status);
        if (!(response.headers.get('content-type') || '').toLowerCase().startsWith('audio/')) throw new Error('TTS response is not audio');
        const blob = await response.blob();
        if (current !== generation) return;
        objectUrl = URL.createObjectURL(blob);
        audioElement.src = objectUrl;
        await audioElement.play();
        return;
      } catch (error) {
        if (current !== generation || error?.name === 'AbortError') return;
        if (!fallback) throw error;
      } finally {
        if (current === generation) controller = null;
      }
    }
    if (current !== generation || !fallback || !synth) return;
    const utterance = utteranceFactory(message);
    utterance.lang = language;
    utterance.rate = 1.1;
    utterance.pitch = 1.0;
    const voices = synth.getVoices?.() || [];
    utterance.voice = voices.find(v => v.lang?.toLowerCase() === language.toLowerCase()) || null;
    if (current === generation) synth.speak(utterance);
  }
  return { speak, stop };
}
