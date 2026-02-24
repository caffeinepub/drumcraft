import { INSTRUMENT_MIDI_NOTES, InstrumentType, STEP_COUNT } from '../types/sequencer';

function writeVarLen(value: number): number[] {
  const bytes: number[] = [];
  bytes.push(value & 0x7f);
  value >>= 7;
  while (value > 0) {
    bytes.unshift((value & 0x7f) | 0x80);
    value >>= 7;
  }
  return bytes;
}

function writeUint32BE(value: number): number[] {
  return [
    (value >> 24) & 0xff,
    (value >> 16) & 0xff,
    (value >> 8) & 0xff,
    value & 0xff,
  ];
}

function writeUint16BE(value: number): number[] {
  return [(value >> 8) & 0xff, value & 0xff];
}

export function generateMidiFile(steps: boolean[][], bpm: number): ArrayBuffer {
  const ticksPerBeat = 96;
  const ticksPerStep = ticksPerBeat / 4; // 16th notes

  // Tempo in microseconds per beat
  const microsecondsPerBeat = Math.round(60_000_000 / bpm);

  const trackEvents: number[] = [];

  // Tempo event
  trackEvents.push(
    0x00, // delta time
    0xff, 0x51, 0x03, // tempo meta event
    (microsecondsPerBeat >> 16) & 0xff,
    (microsecondsPerBeat >> 8) & 0xff,
    microsecondsPerBeat & 0xff,
  );

  // Time signature 4/4
  trackEvents.push(
    0x00, // delta time
    0xff, 0x58, 0x04, // time signature meta event
    0x04, 0x02, 0x18, 0x08,
  );

  // Collect all note events
  interface NoteEvent {
    tick: number;
    type: 'on' | 'off';
    note: number;
    velocity: number;
  }

  const noteEvents: NoteEvent[] = [];

  for (let instrIdx = 0; instrIdx < steps.length; instrIdx++) {
    // Use INSTRUMENT_MIDI_NOTES for all instruments including 808 (index 8 → note 35)
    const midiNote = INSTRUMENT_MIDI_NOTES[instrIdx as InstrumentType] ?? 36;
    for (let stepIdx = 0; stepIdx < STEP_COUNT; stepIdx++) {
      if (steps[instrIdx]?.[stepIdx]) {
        const tick = stepIdx * ticksPerStep;
        noteEvents.push({ tick, type: 'on', note: midiNote, velocity: 100 });
        noteEvents.push({ tick: tick + ticksPerStep - 1, type: 'off', note: midiNote, velocity: 0 });
      }
    }
  }

  // Sort by tick
  noteEvents.sort((a, b) => a.tick - b.tick || (a.type === 'off' ? -1 : 1));

  let currentTick = 0;
  for (const event of noteEvents) {
    const delta = event.tick - currentTick;
    currentTick = event.tick;
    trackEvents.push(...writeVarLen(delta));
    if (event.type === 'on') {
      trackEvents.push(0x99, event.note, event.velocity); // channel 10 (drums)
    } else {
      trackEvents.push(0x89, event.note, event.velocity);
    }
  }

  // End of track
  trackEvents.push(0x00, 0xff, 0x2f, 0x00);

  // Build MIDI file
  const header = [
    0x4d, 0x54, 0x68, 0x64, // MThd
    ...writeUint32BE(6),     // header length
    ...writeUint16BE(0),     // format 0
    ...writeUint16BE(1),     // 1 track
    ...writeUint16BE(ticksPerBeat),
  ];

  const trackHeader = [
    0x4d, 0x54, 0x72, 0x6b, // MTrk
    ...writeUint32BE(trackEvents.length),
  ];

  const allBytes = [...header, ...trackHeader, ...trackEvents];

  // Build a proper ArrayBuffer from the byte array
  const arrayBuffer = new ArrayBuffer(allBytes.length);
  const view = new Uint8Array(arrayBuffer);
  for (let i = 0; i < allBytes.length; i++) {
    view[i] = allBytes[i];
  }
  return arrayBuffer;
}

export function downloadMidi(steps: boolean[][], bpm: number, filename = 'drumcraft-pattern.mid') {
  const arrayBuffer = generateMidiFile(steps, bpm);
  const blob = new Blob([arrayBuffer], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
