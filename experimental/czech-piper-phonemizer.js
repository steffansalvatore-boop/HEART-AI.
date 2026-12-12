// Maps phonemes produced by a real Czech eSpeak-NG phonemizer to Piper IDs.
// This module does not approximate Czech pronunciation with letter substitutions.
export function createPiperPhonemizer({ espeak, voice = 'cs' } = {}) {
  if (!espeak || typeof espeak.phonemize !== 'function') {
    throw new TypeError('eSpeak-NG phonemizer is required');
  }
  return async function phonemize(text, config) {
    const map = config?.phoneme_id_map;
    if (!map || !Array.isArray(map['_']) || !Array.isArray(map['^']) || !Array.isArray(map['$'])) {
      throw new Error('Invalid Piper phoneme map');
    }
    const result = await espeak.phonemize(String(text), { voice });
    const symbols = Array.isArray(result) ? result : Array.from(String(result));
    const ids = [...map['^']];
    for (const symbol of symbols) {
      const values = map[symbol];
      if (!Array.isArray(values)) throw new Error('Unsupported Czech phoneme: '+JSON.stringify(symbol));
      ids.push(...values, ...map['_']);
    }
    ids.push(...map['$']);
    return ids;
  };
}
