import React, { useMemo } from 'react';
import { TONAL_INSTRUMENTS } from '../types/sequencer';

interface MiniPianoKeyboardProps {
  selectedInstrument: number;
  pitch: number;
  onPitchChange: (note: number) => void;
}

// 2 octaves starting from C3 (MIDI 48)
const START_NOTE = 48;
const OCTAVES = 2;
const NOTES_PER_OCTAVE = 12;
const TOTAL_NOTES = OCTAVES * NOTES_PER_OCTAVE;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const BLACK_KEY_POSITIONS = new Set([1, 3, 6, 8, 10]); // C#, D#, F#, G#, A#

function isBlackKey(noteInOctave: number) {
  return BLACK_KEY_POSITIONS.has(noteInOctave);
}

export function MiniPianoKeyboard({ selectedInstrument, pitch, onPitchChange }: MiniPianoKeyboardProps) {
  const isTonal = TONAL_INSTRUMENTS.has(selectedInstrument);

  const whiteKeys = useMemo(() => {
    const keys: { midiNote: number; label: string }[] = [];
    for (let i = 0; i < TOTAL_NOTES; i++) {
      const noteInOctave = i % NOTES_PER_OCTAVE;
      if (!isBlackKey(noteInOctave)) {
        const midiNote = START_NOTE + i;
        const octave = Math.floor(midiNote / 12) - 1;
        const noteName = NOTE_NAMES[noteInOctave];
        keys.push({ midiNote, label: noteName === 'C' ? `${noteName}${octave}` : '' });
      }
    }
    return keys;
  }, []);

  const blackKeys = useMemo(() => {
    const keys: { midiNote: number; whiteIndex: number }[] = [];
    let whiteIdx = 0;
    for (let i = 0; i < TOTAL_NOTES; i++) {
      const noteInOctave = i % NOTES_PER_OCTAVE;
      if (isBlackKey(noteInOctave)) {
        keys.push({ midiNote: START_NOTE + i, whiteIndex: whiteIdx - 1 });
      } else {
        whiteIdx++;
      }
    }
    return keys;
  }, []);

  const whiteKeyWidth = 18;
  const whiteKeyHeight = 56;
  const blackKeyWidth = 11;
  const blackKeyHeight = 34;
  const totalWidth = whiteKeys.length * whiteKeyWidth;

  return (
    <div className="flex flex-col gap-1">
      <div className="panel-header">
        Piano — {isTonal ? `Note: ${NOTE_NAMES[(pitch - START_NOTE) % 12] ?? '?'}${Math.floor(pitch / 12) - 1}` : 'Non-pitched instrument'}
      </div>
      <div className="p-2">
        {!isTonal && (
          <div className="text-center mono-text text-[10px] text-studio-muted mb-1">
            Select TOM or CYMBAL to assign pitch
          </div>
        )}
        <div
          className="relative overflow-x-auto"
          style={{ width: '100%', overflowX: 'auto' }}
        >
          <div
            className="relative"
            style={{ width: totalWidth, height: whiteKeyHeight + 4 }}
          >
            {/* White keys */}
            {whiteKeys.map((key, idx) => (
              <div
                key={key.midiNote}
                className={`piano-key-white absolute ${!isTonal ? 'opacity-40 cursor-not-allowed' : ''} ${key.midiNote === pitch && isTonal ? 'active' : ''}`}
                style={{
                  left: idx * whiteKeyWidth,
                  top: 0,
                  width: whiteKeyWidth - 1,
                  height: whiteKeyHeight,
                }}
                onClick={() => isTonal && onPitchChange(key.midiNote)}
                title={`${NOTE_NAMES[(key.midiNote - START_NOTE) % 12]}${Math.floor(key.midiNote / 12) - 1}`}
              >
                {key.label && (
                  <span
                    className="absolute bottom-1 left-0 right-0 text-center mono-text"
                    style={{ fontSize: 7, color: 'oklch(0.4 0.01 260)' }}
                  >
                    {key.label}
                  </span>
                )}
              </div>
            ))}
            {/* Black keys */}
            {blackKeys.map((key) => (
              <div
                key={key.midiNote}
                className={`piano-key-black ${!isTonal ? 'opacity-40 cursor-not-allowed' : ''} ${key.midiNote === pitch && isTonal ? 'active' : ''}`}
                style={{
                  left: key.whiteIndex * whiteKeyWidth + whiteKeyWidth - blackKeyWidth / 2,
                  top: 0,
                  width: blackKeyWidth,
                  height: blackKeyHeight,
                }}
                onClick={() => isTonal && onPitchChange(key.midiNote)}
                title={`${NOTE_NAMES[(key.midiNote - START_NOTE) % 12]}${Math.floor(key.midiNote / 12) - 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
