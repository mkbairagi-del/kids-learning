import fs from 'node:fs';

const sampleRate = 22050;
const seconds = 24;
const frameCount = sampleRate * seconds;
const chords = [
  [130.81, 164.81, 196.0, 246.94],
  [110.0, 130.81, 164.81, 196.0],
  [87.31, 110.0, 130.81, 174.61],
  [98.0, 130.81, 146.83, 196.0],
  [130.81, 164.81, 196.0, 246.94],
  [110.0, 130.81, 164.81, 196.0],
  [87.31, 110.0, 130.81, 174.61],
  [98.0, 130.81, 146.83, 196.0],
];
const melody = [
  [523.25, 1.5], [587.33, 1.5], [659.25, 3], [587.33, 1.5],
  [523.25, 1.5], [493.88, 3], [523.25, 1.5], [587.33, 1.5],
  [523.25, 3], [440.0, 1.5], [493.88, 1.5], [523.25, 3],
  [587.33, 1.5], [523.25, 1.5], [493.88, 3],
];
const melodyEvents = [];
let melodyTime = 0.5;
for (const [frequency, duration] of melody) {
  melodyEvents.push({ frequency, start: melodyTime, duration: Math.min(duration, 2.3) });
  melodyTime += duration;
}

const pcm = Buffer.alloc(frameCount * 4);
for (let frame = 0; frame < frameCount; frame++) {
  const time = frame / sampleRate;
  const chord = chords[Math.floor(time / 3) % chords.length];
  let value = 0;
  for (let i = 0; i < chord.length; i++) {
    const frequency = chord[i];
    const phase = 2 * Math.PI * frequency * time;
    value += (Math.sin(phase) + 0.18 * Math.sin(2 * phase)) * (i === 0 ? 0.14 : 0.09);
  }
  for (const note of melodyEvents) {
    const elapsed = time - note.start;
    if (elapsed < 0 || elapsed > note.duration) continue;
    const attack = Math.min(1, elapsed / 0.12);
    const release = Math.min(1, (note.duration - elapsed) / 0.35);
    const envelope = attack * release;
    value += Math.sin(2 * Math.PI * note.frequency * elapsed) * envelope * 0.075;
  }
  const fade = Math.min(1, time / 0.35, (seconds - time) / 0.35);
  const sample = Math.max(-1, Math.min(1, value * fade * 0.72));
  const encoded = Math.round(sample * 32767);
  pcm.writeInt16LE(encoded, frame * 4);
  pcm.writeInt16LE(encoded, frame * 4 + 2);
}

function chunk(name, data) {
  const header = Buffer.alloc(8);
  header.write(name, 0, 4, 'ascii');
  header.writeUInt32LE(data.length, 4);
  return Buffer.concat([header, data]);
}

const fmt = Buffer.alloc(16);
fmt.writeUInt16LE(1, 0);
fmt.writeUInt16LE(2, 2);
fmt.writeUInt32LE(sampleRate, 4);
fmt.writeUInt32LE(sampleRate * 4, 8);
fmt.writeUInt16LE(4, 12);
fmt.writeUInt16LE(16, 14);
const wav = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.alloc(4),
  Buffer.from('WAVE'),
  chunk('fmt ', fmt),
  chunk('data', pcm),
]);
wav.writeUInt32LE(wav.length - 8, 4);
fs.writeFileSync(new URL('../assets/soft-background-music.wav', import.meta.url), wav);
