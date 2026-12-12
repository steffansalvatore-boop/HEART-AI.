// KINDHEARTED AI — izolovaný přehrávač hlasu pro testovací větev.
// Použití: import { createVoicePlayer } from './natural-voice-player.js';
// Neobsahuje klíče, nevytváří placené požadavky.
export function createVoicePlayer({ audioElement = new Audio(), synth = window.speechSynthesis } = {}) {
  let controller = null;
  let generation = 0;
  let objectUrl = null;
  function stop() {
    generation++;
    if (controller) controller.abort();
    controller = null;
    audioElement.pause();
    audioElement.removeAttribute('src');
    audioElement.load();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    if (synth) synth.cancel();
  }
  async function speak(text, { endpoint, token, language = 'cs-CZ', fallback = true } = {}) {
    stop();
    const current = generation;
    const message = String(text || '').trim();
    if (!message) return;
    if (endpoint && token) {
      controller = new AbortController();
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
          body: JSON.stringify({ text: message, language }),
          signal: controller.signal
        });
        if (!response.ok) throw new Error('TTS HTTP ' + response.status);
        const type = response.headers.get('content-type') || '';
        if (!type.startsWith('audio/')) throw new Error('TTS response is not audio');
        const blob = await response.blob();
        if (current !== generation) return;
        objectUrl = URL.createObjectURL(blob);
        audioElement.src = objectUrl;
        await audioElement.play();
        return;
      } catch (error) {
        if (current !== generation || error.name === 'AbortError') return;
        if (!fallback) throw error;
      }
    }
    if (current !== generation || !fallback || !synth || !window.SpeechSynthesisUtterance) return;
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = language;
    utterance.rate = 1.1;
    utterance.pitch = 1.0;
    const voices = synth.getVoices();
    utterance.voice = voices.find(v => v.lang.toLowerCase() === language.toLowerCase()) || null;
    synth.speak(utterance);
  }
  return { speak, stop };
}
