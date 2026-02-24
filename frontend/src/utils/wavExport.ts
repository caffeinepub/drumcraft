import { INSTRUMENT_COUNT, STEP_COUNT } from '../types/sequencer';

function encodeWav(audioBuffer: AudioBuffer): Blob {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const numSamples = audioBuffer.length;
  const bitsPerSample = 16;
  const blockAlign = numChannels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * blockAlign;
  const bufferSize = 44 + dataSize;

  const buffer = new ArrayBuffer(bufferSize);
  const view = new DataView(buffer);

  function writeString(offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  writeString(0, 'RIFF');
  view.setUint32(4, bufferSize - 8, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, audioBuffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

// Synth functions for offline rendering
function synthKickOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode) {
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.15);
  oscGain.gain.setValueAtTime(1.5, time);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
  osc.connect(oscGain);
  oscGain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.35);
}

function synthSnareOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode) {
  const bufferSize = ctx.sampleRate * 0.2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 3000;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.8, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(dest);
  noise.start(time);
  noise.stop(time + 0.2);
}

function synthHHClosedOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode) {
  const bufferSize = ctx.sampleRate * 0.05;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.6, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(dest);
  noise.start(time);
  noise.stop(time + 0.05);
}

function synthHHOpenOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode) {
  const bufferSize = ctx.sampleRate * 0.3;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 6000;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.5, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(dest);
  noise.start(time);
  noise.stop(time + 0.3);
}

function synthClapOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode) {
  const bufferSize = ctx.sampleRate * 0.1;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1200;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(1.0, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(dest);
  noise.start(time);
  noise.stop(time + 0.1);
}

function synthRimshotOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(400, time);
  osc.frequency.exponentialRampToValueAtTime(200, time + 0.05);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.8, time);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  osc.connect(oscGain);
  oscGain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.05);
}

function synthTomOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode, pitch?: number) {
  const resolvedPitch = pitch ?? 45;
  const freq = 440 * Math.pow(2, (resolvedPitch - 69) / 12);
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.5, time + 0.2);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(1.0, time);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
  osc.connect(oscGain);
  oscGain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.3);
}

function synthCymbalOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode, pitch?: number) {
  const resolvedPitch = pitch ?? 57;
  const freq = 440 * Math.pow(2, (resolvedPitch - 69) / 12);
  const bufferSize = ctx.sampleRate * 0.5;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq * 2;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.4, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(dest);
  noise.start(time);
  noise.stop(time + 0.5);
}

// 808 sub-bass offline render
function synth808BassOffline(ctx: OfflineAudioContext, time: number, dest: AudioNode) {
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.08);
  osc.frequency.exponentialRampToValueAtTime(30, time + 0.6);
  oscGain.gain.setValueAtTime(0, time);
  oscGain.gain.linearRampToValueAtTime(2.0, time + 0.005);
  oscGain.gain.exponentialRampToValueAtTime(1.2, time + 0.1);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.8);
  osc.connect(oscGain);
  oscGain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.85);
}

// All offline synth functions share the same signature with optional pitch
type OfflineSynthFn = (ctx: OfflineAudioContext, time: number, dest: AudioNode, pitch?: number) => void;

const OFFLINE_SYNTHS: OfflineSynthFn[] = [
  synthKickOffline,
  synthSnareOffline,
  synthHHClosedOffline,
  synthHHOpenOffline,
  synthClapOffline,
  synthRimshotOffline,
  synthTomOffline,
  synthCymbalOffline,
  synth808BassOffline,
];

export async function renderWav(
  steps: boolean[][],
  bpm: number,
  bars: number,
  volumes: number[],
  cuts: number[],
  boosts: number[],
  pitches: number[],
  customBuffers: (AudioBuffer | null)[],
): Promise<Blob> {
  const secondsPerBeat = 60 / bpm;
  const secondsPerStep = secondsPerBeat / 4;
  const totalSteps = STEP_COUNT * bars;
  const totalDuration = totalSteps * secondsPerStep + 1;
  const sampleRate = 44100;

  const offlineCtx = new OfflineAudioContext(2, Math.ceil(totalDuration * sampleRate), sampleRate);

  for (let bar = 0; bar < bars; bar++) {
    for (let stepIdx = 0; stepIdx < STEP_COUNT; stepIdx++) {
      const globalStep = bar * STEP_COUNT + stepIdx;
      const time = globalStep * secondsPerStep;

      for (let instrIdx = 0; instrIdx < INSTRUMENT_COUNT; instrIdx++) {
        if (!steps[instrIdx]?.[stepIdx]) continue;

        const gainNode = offlineCtx.createGain();
        const filterNode = offlineCtx.createBiquadFilter();
        const boostNode = offlineCtx.createGain();

        gainNode.gain.value = volumes[instrIdx] ?? 0.8;
        filterNode.type = 'lowpass';
        filterNode.frequency.value = 200 + (cuts[instrIdx] ?? 1) * 19800;
        boostNode.gain.value = boosts[instrIdx] ?? 1;

        gainNode.connect(filterNode);
        filterNode.connect(boostNode);
        boostNode.connect(offlineCtx.destination);

        const customBuffer = customBuffers[instrIdx];
        if (customBuffer) {
          const source = offlineCtx.createBufferSource();
          source.buffer = customBuffer;
          const pitch = pitches[instrIdx] ?? 60;
          source.playbackRate.value = Math.pow(2, (pitch - 60) / 12);
          source.connect(gainNode);
          source.start(time);
        } else {
          const synthFn = OFFLINE_SYNTHS[instrIdx];
          if (synthFn) {
            synthFn(offlineCtx, time, gainNode, pitches[instrIdx] ?? 60);
          }
        }
      }
    }
  }

  const renderedBuffer = await offlineCtx.startRendering();
  return encodeWav(renderedBuffer);
}

export function downloadWav(blob: Blob, filename = 'drumcraft-pattern.wav') {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
