import { INSTRUMENT_COUNT, STEP_COUNT } from '../types/sequencer';

export type GenreKey = 'HipHop' | 'Dancehall' | 'Reggae' | 'Soca' | 'RnB' | 'Jazz' | 'Trap';

export interface GenrePreset {
  label: string;
  bpm: number;
  steps: boolean[][];
  color: string;
}

function makeGrid(patterns: number[][]): boolean[][] {
  // Ensure we always have INSTRUMENT_COUNT rows
  const rows = Array.from({ length: INSTRUMENT_COUNT }, (_, i) => {
    const row = new Array(STEP_COUNT).fill(false);
    const pattern = patterns[i] ?? [];
    pattern.forEach(idx => { if (idx < STEP_COUNT) row[idx] = true; });
    return row;
  });
  return rows;
}

export const GENRE_PRESETS: Record<GenreKey, GenrePreset> = {
  HipHop: {
    label: 'Hip-Hop',
    bpm: 90,
    color: '#ff9500',
    steps: makeGrid([
      // Kick
      [0, 6, 8, 14],
      // Snare
      [4, 12],
      // HH Closed
      [0, 2, 4, 6, 8, 10, 12, 14],
      // HH Open
      [6, 14],
      // Clap
      [4, 12],
      // Rimshot
      [2, 10],
      // Tom
      [6, 10],
      // Cymbal
      [0, 8],
      // 808
      [0, 8],
    ]),
  },
  Dancehall: {
    label: 'Dancehall',
    bpm: 100,
    color: '#00d9ff',
    steps: makeGrid([
      // Kick
      [0, 3, 8, 11],
      // Snare
      [4, 12],
      // HH Closed
      [0, 2, 4, 6, 8, 10, 12, 14],
      // HH Open
      [4, 12],
      // Clap
      [4, 8, 12],
      // Rimshot
      [2, 6, 10, 14],
      // Tom
      [3, 11],
      // Cymbal
      [0, 8],
      // 808
      [0, 3, 8, 11],
    ]),
  },
  Reggae: {
    label: 'Reggae',
    bpm: 80,
    color: '#22c55e',
    steps: makeGrid([
      // Kick
      [0, 8],
      // Snare
      [4, 12],
      // HH Closed
      [2, 6, 10, 14],
      // HH Open
      [4, 12],
      // Clap
      [4, 12],
      // Rimshot
      [0, 8],
      // Tom
      [6, 14],
      // Cymbal
      [2, 10],
      // 808
      [0, 8],
    ]),
  },
  Soca: {
    label: 'Soca',
    bpm: 120,
    color: '#f59e0b',
    steps: makeGrid([
      // Kick
      [0, 4, 8, 12],
      // Snare
      [2, 6, 10, 14],
      // HH Closed
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      // HH Open
      [3, 7, 11, 15],
      // Clap
      [4, 12],
      // Rimshot
      [2, 6, 10, 14],
      // Tom
      [5, 13],
      // Cymbal
      [0, 8],
      // 808
      [0, 4, 8, 12],
    ]),
  },
  RnB: {
    label: 'R&B',
    bpm: 85,
    color: '#a855f7',
    steps: makeGrid([
      // Kick
      [0, 5, 8, 13],
      // Snare
      [4, 12],
      // HH Closed
      [0, 2, 4, 6, 8, 10, 12, 14],
      // HH Open
      [6, 14],
      // Clap
      [4, 12],
      // Rimshot
      [3, 11],
      // Tom
      [7, 15],
      // Cymbal
      [0, 8],
      // 808
      [0, 5, 8],
    ]),
  },
  Jazz: {
    label: 'Jazz',
    bpm: 140,
    color: '#ec4899',
    steps: makeGrid([
      // Kick
      [0, 9],
      // Snare
      [4, 12],
      // HH Closed
      [0, 3, 6, 9, 12, 15],
      // HH Open
      [3, 9, 15],
      // Clap
      [6, 14],
      // Rimshot
      [2, 8],
      // Tom
      [5, 13],
      // Cymbal
      [0, 6, 12],
      // 808
      [],
    ]),
  },
  Trap: {
    label: 'Trap',
    bpm: 140,
    color: '#7c3aed',
    steps: makeGrid([
      // Kick — beat 1 and 3 (steps 0 and 8)
      [0, 8],
      // Snare — beat 3 (step 8)
      [8],
      // HH Closed — rapid 16th-note rolls
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
      // HH Open — accents on offbeats
      [3, 7, 11, 15],
      // Clap — beat 3
      [8],
      // Rimshot — ghost notes
      [2, 6, 10, 14],
      // Tom
      [5, 13],
      // Cymbal
      [],
      // 808 — prominent bass hits
      [0, 3, 8, 11, 14],
    ]),
  },
};

export const GENRE_KEYS: GenreKey[] = ['HipHop', 'Dancehall', 'Reggae', 'Soca', 'RnB', 'Jazz', 'Trap'];

export function emptyGrid(): boolean[][] {
  return Array.from({ length: INSTRUMENT_COUNT }, () => new Array(STEP_COUNT).fill(false));
}
