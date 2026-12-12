// Convert Piper Float32 PCM output to a standard 16-bit mono WAV Blob.
export function pcmToWav(samples, sampleRate) {
  if (!(samples instanceof Float32Array) || !samples.length) throw new TypeError('PCM samples required');
  if (!Number.isInteger(sampleRate) || sampleRate < 8000 || sampleRate > 192000) throw new RangeError('Invalid sample rate');
  const bytes = 44 + samples.length * 2;
  const buffer = new ArrayBuffer(bytes);
  const view = new DataView(buffer);
  const str = (offset, text) => { for (let i=0;i<text.length;i++) view.setUint8(offset+i,text.charCodeAt(i)); };
  str(0,'RIFF'); view.setUint32(4,bytes-8,true); str(8,'WAVE');
  str(12,'fmt '); view.setUint32(16,16,true); view.setUint16(20,1,true);
  view.setUint16(22,1,true); view.setUint32(24,sampleRate,true);
  view.setUint32(28,sampleRate*2,true); view.setUint16(32,2,true);
  view.setUint16(34,16,true); str(36,'data'); view.setUint32(40,samples.length*2,true);
  for (let i=0;i<samples.length;i++) {
    const value = Number.isFinite(samples[i]) ? Math.max(-1,Math.min(1,samples[i])) : 0;
    view.setInt16(44+i*2, value < 0 ? Math.round(value*32768) : Math.round(value*32767), true);
  }
  return new Blob([buffer],{type:'audio/wav'});
}
