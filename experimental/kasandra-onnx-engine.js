// Piper ONNX synthesis pipeline for a separately loaded Czech phonemizer.
// The phonemizer must return Piper phoneme IDs in the model's vocabulary.
// No model is downloaded and no paid API is used by this module.
export function createKasandraSynthesizer({ ort, phonemize, fetcher = fetch, modelUrl, configUrl } = {}) {
  if (!ort?.InferenceSession?.create || !ort?.Tensor) throw new TypeError('ONNX Runtime is required');
  if (typeof phonemize !== 'function') throw new TypeError('Czech phonemizer is required');
  if (!modelUrl || !configUrl) throw new TypeError('Model and configuration URLs required');
  let sessionPromise;
  let configPromise;
  async function config() {
    configPromise ||= (async () => {
      const response = await fetcher(configUrl);
      if (!response.ok) throw new Error('Piper config HTTP ' + response.status);
      const value = await response.json();
      if (!value.audio?.sample_rate || !value.phoneme_id_map) throw new Error('Invalid Piper config');
      return value;
    })();
    return configPromise;
  }
  async function session() {
    sessionPromise ||= (async () => {
      const response = await fetcher(modelUrl);
      if (!response.ok) throw new Error('Piper model HTTP ' + response.status);
      const bytes = await response.arrayBuffer();
      return ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] });
    })();
    return sessionPromise;
  }
  async function synthesize(text) {
    const message = String(text || '').trim().slice(0, 1000);
    if (!message) throw new Error('Text is empty');
    const cfg = await config();
    const ids = await phonemize(message, cfg);
    if (!Array.isArray(ids) || !ids.length || !ids.every(Number.isSafeInteger)) {
      throw new Error('Phonemizer returned invalid Piper IDs');
    }
    const model = await session();
    const input = {
      input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]),
      input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(ids.length)), [1]),
      scales: new ort.Tensor('float32', Float32Array.from([
        cfg.inference?.noise_scale ?? 0.667,
        cfg.inference?.length_scale ?? 1,
        cfg.inference?.noise_w ?? 0.8
      ]), [3])
    };
    if ((cfg.num_speakers ?? 1) > 1) input.sid = new ort.Tensor('int64', BigInt64Array.of(0n), [1]);
    const output = await model.run(input);
    const samples = output.output?.data;
    if (!samples || !samples.length) throw new Error('Piper returned no audio samples');
    return { samples: Float32Array.from(samples), sampleRate: cfg.audio.sample_rate };
  }
  return { synthesize };
}
