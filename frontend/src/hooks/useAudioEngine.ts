import { useRef, useState, useCallback, useEffect } from 'react';
import { INSTRUMENT_COUNT, STEP_COUNT, InstrumentType } from '../types/sequencer';

interface InstrumentAudioNodes {
  gainNode: GainNode;
  filterNode: BiquadFilterNode;
  boostNode: GainNode;
}

interface AudioEngineState {
  isPlaying: boolean;
  currentStep: number;
  bpm: number;
}

// Synthesize drum sounds using Web Audio API
function synthKick(ctx: AudioContext, time: number, gainNode: GainNode) {
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.15);
  oscGain.gain.setValueAtTime(1.5, time);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
  osc.connect(oscGain);
  oscGain.connect(gainNode);
  osc.start(time);
  osc.stop(time + 0.35);
}

function synthSnare(ctx: AudioContext, time: number, gainNode: GainNode) {
  const bufferSize = ctx.sampleRate * 0.2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.value = 3000;
  noiseFilter.Q.value = 0.5;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.8, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(gainNode);
  noise.start(time);
  noise.stop(time + 0.2);

  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(185, time);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.6, time);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
  osc.connect(oscGain);
  oscGain.connect(gainNode);
  osc.start(time);
  osc.stop(time + 0.1);
}

function synthHiHatClosed(ctx: AudioContext, time: number, gainNode: GainNode) {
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
  noiseGain.connect(gainNode);
  noise.start(time);
  noise.stop(time + 0.05);
}

function synthHiHatOpen(ctx: AudioContext, time: number, gainNode: GainNode) {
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
  noiseGain.connect(gainNode);
  noise.start(time);
  noise.stop(time + 0.3);
}

function synthClap(ctx: AudioContext, time: number, gainNode: GainNode) {
  const bufferSize = ctx.sampleRate * 0.1;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1200;
  filter.Q.value = 0.8;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(1.0, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(gainNode);
  noise.start(time);
  noise.stop(time + 0.1);
}

function synthRimshot(ctx: AudioContext, time: number, gainNode: GainNode) {
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(400, time);
  osc.frequency.exponentialRampToValueAtTime(200, time + 0.05);
  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.8, time);
  oscGain.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  osc.connect(oscGain);
  oscGain.connect(gainNode);
  osc.start(time);
  osc.stop(time + 0.05);
}

function synthTom(ctx: AudioContext, time: number, gainNode: GainNode, pitch?: number) {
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
  oscGain.connect(gainNode);
  osc.start(time);
  osc.stop(time + 0.3);
}

function synthCymbal(ctx: AudioContext, time: number, gainNode: GainNode, pitch?: number) {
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
  filter.Q.value = 0.5;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.4, time);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(gainNode);
  noise.start(time);
  noise.stop(time + 0.5);
}

// 808 sub-bass: deep sine oscillator with pitch sweep from ~150Hz to ~30Hz and long decay
function synth808Bass(ctx: AudioContext, time: number, gainNode: GainNode) {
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
  oscGain.connect(gainNode);
  osc.start(time);
  osc.stop(time + 0.85);
}

// All synth functions share the same signature with optional pitch
type SynthFn = (ctx: AudioContext, time: number, gainNode: GainNode, pitch?: number) => void;

const SYNTH_FUNCTIONS: SynthFn[] = [
  synthKick,
  synthSnare,
  synthHiHatClosed,
  synthHiHatOpen,
  synthClap,
  synthRimshot,
  synthTom,
  synthCymbal,
  synth808Bass,
];

export function useAudioEngine() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<InstrumentAudioNodes[]>([]);
  const stepsRef = useRef<boolean[][]>(
    Array.from({ length: INSTRUMENT_COUNT }, () => new Array(STEP_COUNT).fill(false))
  );
  const paramsRef = useRef({
    volumes: new Array(INSTRUMENT_COUNT).fill(0.8),
    cuts: new Array(INSTRUMENT_COUNT).fill(1.0),
    boosts: new Array(INSTRUMENT_COUNT).fill(1.0),
    pitches: new Array(INSTRUMENT_COUNT).fill(60),
  });
  const customBuffersRef = useRef<(AudioBuffer | null)[]>(new Array(INSTRUMENT_COUNT).fill(null));
  const customNamesRef = useRef<(string | undefined)[]>(new Array(INSTRUMENT_COUNT).fill(undefined));

  const schedulerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextStepTimeRef = useRef(0);
  const currentStepRef = useRef(0);
  const bpmRef = useRef(120);
  const isPlayingRef = useRef(false);

  const [state, setState] = useState<AudioEngineState>({
    isPlaying: false,
    currentStep: -1,
    bpm: 120,
  });

  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
      // Create per-instrument audio nodes
      nodesRef.current = Array.from({ length: INSTRUMENT_COUNT }, () => {
        const ctx = audioCtxRef.current!;
        const gainNode = ctx.createGain();
        const filterNode = ctx.createBiquadFilter();
        const boostNode = ctx.createGain();
        filterNode.type = 'lowpass';
        filterNode.frequency.value = 20000;
        gainNode.gain.value = 0.8;
        boostNode.gain.value = 1.0;
        gainNode.connect(filterNode);
        filterNode.connect(boostNode);
        boostNode.connect(ctx.destination);
        return { gainNode, filterNode, boostNode };
      });
    }
    return audioCtxRef.current;
  }, []);

  const triggerInstrument = useCallback((instrumentIndex: number, time: number) => {
    const ctx = getAudioContext();
    const nodes = nodesRef.current[instrumentIndex];
    if (!nodes) return;

    const customBuffer = customBuffersRef.current[instrumentIndex];
    if (customBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = customBuffer;
      const pitch = paramsRef.current.pitches[instrumentIndex];
      source.playbackRate.value = Math.pow(2, (pitch - 60) / 12);
      source.connect(nodes.gainNode);
      source.start(time);
      return;
    }

    const pitch = paramsRef.current.pitches[instrumentIndex];
    const synthFn = SYNTH_FUNCTIONS[instrumentIndex];
    if (synthFn) {
      synthFn(ctx, time, nodes.gainNode, pitch);
    }
  }, [getAudioContext]);

  const scheduleStep = useCallback(() => {
    const ctx = getAudioContext();
    const secondsPerBeat = 60.0 / bpmRef.current;
    const secondsPerStep = secondsPerBeat / 4;
    const scheduleAheadTime = 0.1;

    while (nextStepTimeRef.current < ctx.currentTime + scheduleAheadTime) {
      const step = currentStepRef.current;
      for (let i = 0; i < INSTRUMENT_COUNT; i++) {
        if (stepsRef.current[i]?.[step]) {
          triggerInstrument(i, nextStepTimeRef.current);
        }
      }
      currentStepRef.current = (step + 1) % STEP_COUNT;
      nextStepTimeRef.current += secondsPerStep;
    }
  }, [getAudioContext, triggerInstrument]);

  const play = useCallback(() => {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    isPlayingRef.current = true;
    nextStepTimeRef.current = ctx.currentTime;
    currentStepRef.current = 0;

    if (schedulerRef.current) clearInterval(schedulerRef.current);
    schedulerRef.current = setInterval(() => {
      scheduleStep();
      setState(prev => ({ ...prev, currentStep: currentStepRef.current }));
    }, 25);

    setState(prev => ({ ...prev, isPlaying: true, currentStep: 0 }));
  }, [getAudioContext, scheduleStep]);

  const stop = useCallback(() => {
    isPlayingRef.current = false;
    if (schedulerRef.current) {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }
    setState(prev => ({ ...prev, isPlaying: false, currentStep: -1 }));
  }, []);

  const reset = useCallback(() => {
    stop();
    currentStepRef.current = 0;
    setState(prev => ({ ...prev, currentStep: -1 }));
  }, [stop]);

  const setBPM = useCallback((bpm: number) => {
    const clamped = Math.max(40, Math.min(240, bpm));
    bpmRef.current = clamped;
    setState(prev => ({ ...prev, bpm: clamped }));
  }, []);

  const setSteps = useCallback((steps: boolean[][]) => {
    stepsRef.current = steps;
  }, []);

  const setInstrumentVolume = useCallback((instrumentIndex: number, volume: number) => {
    paramsRef.current.volumes[instrumentIndex] = volume;
    const nodes = nodesRef.current[instrumentIndex];
    if (nodes) nodes.gainNode.gain.value = volume;
  }, []);

  const setInstrumentCut = useCallback((instrumentIndex: number, cut: number) => {
    paramsRef.current.cuts[instrumentIndex] = cut;
    const nodes = nodesRef.current[instrumentIndex];
    if (nodes) {
      const freq = 200 + cut * 19800;
      nodes.filterNode.frequency.value = freq;
    }
  }, []);

  const setInstrumentBoost = useCallback((instrumentIndex: number, boost: number) => {
    paramsRef.current.boosts[instrumentIndex] = boost;
    const nodes = nodesRef.current[instrumentIndex];
    if (nodes) nodes.boostNode.gain.value = boost;
  }, []);

  const setInstrumentPitch = useCallback((instrumentIndex: number, pitch: number) => {
    paramsRef.current.pitches[instrumentIndex] = pitch;
  }, []);

  const loadCustomSample = useCallback(async (instrumentIndex: number, arrayBuffer: ArrayBuffer, sampleName: string) => {
    const ctx = getAudioContext();
    try {
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
      customBuffersRef.current[instrumentIndex] = audioBuffer;
      customNamesRef.current[instrumentIndex] = sampleName;
      return true;
    } catch {
      return false;
    }
  }, [getAudioContext]);

  const clearCustomSample = useCallback((instrumentIndex: number) => {
    customBuffersRef.current[instrumentIndex] = null;
    customNamesRef.current[instrumentIndex] = undefined;
  }, []);

  const getCustomSampleName = useCallback((instrumentIndex: number) => {
    return customNamesRef.current[instrumentIndex];
  }, []);

  const getAudioContextForExport = useCallback(() => {
    return getAudioContext();
  }, [getAudioContext]);

  const getCustomBuffers = useCallback(() => {
    return customBuffersRef.current;
  }, []);

  const getCurrentParams = useCallback(() => {
    return paramsRef.current;
  }, []);

  useEffect(() => {
    return () => {
      if (schedulerRef.current) clearInterval(schedulerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  return {
    state,
    play,
    stop,
    reset,
    setBPM,
    setSteps,
    setInstrumentVolume,
    setInstrumentCut,
    setInstrumentBoost,
    setInstrumentPitch,
    loadCustomSample,
    clearCustomSample,
    getCustomSampleName,
    getAudioContextForExport,
    getCustomBuffers,
    getCurrentParams,
    triggerInstrument,
  };
}
