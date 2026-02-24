export const INSTRUMENT_COUNT = 9;
export const STEP_COUNT = 16;

export enum InstrumentType {
  Kick = 0,
  Snare = 1,
  HiHatClosed = 2,
  HiHatOpen = 3,
  Clap = 4,
  Rimshot = 5,
  Tom = 6,
  Cymbal = 7,
  Bass808 = 8,
}

export const INSTRUMENT_NAMES: Record<InstrumentType, string> = {
  [InstrumentType.Kick]: 'KICK',
  [InstrumentType.Snare]: 'SNARE',
  [InstrumentType.HiHatClosed]: 'HH CLS',
  [InstrumentType.HiHatOpen]: 'HH OPN',
  [InstrumentType.Clap]: 'CLAP',
  [InstrumentType.Rimshot]: 'RIM',
  [InstrumentType.Tom]: 'TOM',
  [InstrumentType.Cymbal]: 'CYMBAL',
  [InstrumentType.Bass808]: '808',
};

export const INSTRUMENT_MIDI_NOTES: Record<InstrumentType, number> = {
  [InstrumentType.Kick]: 36,
  [InstrumentType.Snare]: 38,
  [InstrumentType.HiHatClosed]: 42,
  [InstrumentType.HiHatOpen]: 46,
  [InstrumentType.Clap]: 39,
  [InstrumentType.Rimshot]: 37,
  [InstrumentType.Tom]: 45,
  [InstrumentType.Cymbal]: 49,
  [InstrumentType.Bass808]: 35,
};

export const TONAL_INSTRUMENTS = new Set([InstrumentType.Tom, InstrumentType.Cymbal]);

export interface InstrumentParams {
  volume: number;   // 0-1
  cut: number;      // 0-1 (low-pass filter: 0=fully cut, 1=fully open)
  boost: number;    // 0-2 (gain multiplier)
  pitch: number;    // MIDI note number (for tonal instruments)
  customSampleName?: string;
}

export interface SequencerState {
  steps: boolean[][];  // [instrumentIndex][stepIndex]
  bpm: number;
  genre: string;
  instrumentParams: InstrumentParams[];
  selectedInstrument: number;
}

export const DEFAULT_INSTRUMENT_PARAMS: InstrumentParams = {
  volume: 0.8,
  cut: 1.0,
  boost: 1.0,
  pitch: 60,
};

export const INSTRUMENT_DEFAULT_PITCHES: Record<InstrumentType, number> = {
  [InstrumentType.Kick]: 36,
  [InstrumentType.Snare]: 38,
  [InstrumentType.HiHatClosed]: 42,
  [InstrumentType.HiHatOpen]: 46,
  [InstrumentType.Clap]: 39,
  [InstrumentType.Rimshot]: 37,
  [InstrumentType.Tom]: 45,
  [InstrumentType.Cymbal]: 57,
  [InstrumentType.Bass808]: 36,
};
