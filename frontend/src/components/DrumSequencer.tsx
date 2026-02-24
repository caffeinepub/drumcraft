import React, { useCallback, useRef } from 'react';
import { INSTRUMENT_NAMES, INSTRUMENT_COUNT, STEP_COUNT, InstrumentType, TONAL_INSTRUMENTS } from '../types/sequencer';
import { InstrumentControls } from './InstrumentControls';
import { Music2 } from 'lucide-react';

interface DrumSequencerProps {
  steps: boolean[][];
  currentStep: number;
  isPlaying: boolean;
  selectedInstrument: number;
  instrumentParams: {
    volume: number;
    cut: number;
    boost: number;
    pitch: number;
    customSampleName?: string;
  }[];
  onToggleStep: (instrumentIndex: number, stepIndex: number) => void;
  onSelectInstrument: (instrumentIndex: number) => void;
  onVolumeChange: (instrumentIndex: number, value: number) => void;
  onCutChange: (instrumentIndex: number, value: number) => void;
  onBoostChange: (instrumentIndex: number, value: number) => void;
  onDropSample: (instrumentIndex: number, file: File) => void;
  onTriggerInstrument: (instrumentIndex: number) => void;
}

const BEAT_GROUPS = [0, 4, 8, 12]; // Beat markers

// Special color for 808 row
const INSTRUMENT_ROW_COLORS: Partial<Record<InstrumentType, { active: string; glow: string; label: string }>> = {
  [InstrumentType.Bass808]: {
    active: 'oklch(0.62 0.22 290)',
    glow: 'oklch(0.62 0.22 290 / 0.6)',
    label: 'oklch(0.72 0.22 290)',
  },
};

export function DrumSequencer({
  steps,
  currentStep,
  isPlaying,
  selectedInstrument,
  instrumentParams,
  onToggleStep,
  onSelectInstrument,
  onVolumeChange,
  onCutChange,
  onBoostChange,
  onDropSample,
  onTriggerInstrument,
}: DrumSequencerProps) {
  const dragOverRef = useRef<number | null>(null);
  const [dragOverInstrument, setDragOverInstrument] = React.useState<number | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent, instrIdx: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverInstrument(instrIdx);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDragOverInstrument(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, instrIdx: number) => {
    e.preventDefault();
    setDragOverInstrument(null);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const validTypes = ['audio/wav', 'audio/mpeg', 'audio/ogg', 'audio/mp3'];
    const validExts = ['.wav', '.mp3', '.ogg'];
    const isValid = validTypes.includes(file.type) || validExts.some(ext => file.name.toLowerCase().endsWith(ext));
    if (!isValid) {
      alert('Unsupported file type. Please drop a WAV, MP3, or OGG file.');
      return;
    }
    onDropSample(instrIdx, file);
  }, [onDropSample]);

  return (
    <div className="panel overflow-x-auto">
      <div className="panel-header">Step Sequencer — 16 Steps</div>
      <div className="p-2">
        {/* Step number header */}
        <div className="flex items-center mb-1">
          <div className="w-[120px] shrink-0" />
          <div className="w-[108px] shrink-0" />
          <div className="flex gap-0.5 flex-1">
            {Array.from({ length: STEP_COUNT }, (_, i) => (
              <div
                key={i}
                className="flex-1 text-center mono-text leading-none"
                style={{
                  fontSize: 8,
                  color: BEAT_GROUPS.includes(i)
                    ? 'oklch(0.72 0.17 195)'
                    : 'oklch(0.35 0.01 260)',
                  minWidth: 20,
                }}
              >
                {BEAT_GROUPS.includes(i) ? i / 4 + 1 : '·'}
              </div>
            ))}
          </div>
        </div>

        {/* Instrument rows */}
        {Array.from({ length: INSTRUMENT_COUNT }, (_, instrIdx) => {
          const params = instrumentParams[instrIdx];
          const isTonal = TONAL_INSTRUMENTS.has(instrIdx);
          const isSelected = selectedInstrument === instrIdx;
          const customName = params?.customSampleName;
          const is808 = instrIdx === InstrumentType.Bass808;
          const rowColors = INSTRUMENT_ROW_COLORS[instrIdx as InstrumentType];

          return (
            <div
              key={instrIdx}
              className={`flex items-center gap-0.5 mb-1 rounded-sm transition-colors ${
                isSelected ? (is808 ? 'bg-purple-900/10' : 'bg-studio-teal/5') : ''
              } ${dragOverInstrument === instrIdx ? 'drag-over' : ''}`}
              onDragOver={(e) => handleDragOver(e, instrIdx)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, instrIdx)}
            >
              {/* Instrument label */}
              <button
                className={`w-[120px] shrink-0 text-left px-2 py-1 rounded-sm transition-all ${
                  isSelected
                    ? is808
                      ? 'border bg-purple-900/20'
                      : 'text-studio-teal border border-studio-teal/40 bg-studio-teal/10'
                    : 'text-studio-muted border border-transparent hover:text-foreground'
                }`}
                style={
                  isSelected && is808
                    ? {
                        borderColor: 'oklch(0.62 0.22 290 / 0.5)',
                        color: 'oklch(0.72 0.22 290)',
                      }
                    : {}
                }
                onClick={() => {
                  onSelectInstrument(instrIdx);
                  onTriggerInstrument(instrIdx);
                }}
                title={`Click to preview ${INSTRUMENT_NAMES[instrIdx as InstrumentType]}`}
              >
                <div className="flex items-center gap-1.5">
                  {is808 && (
                    <span
                      className="text-[8px] font-bold px-1 rounded-sm"
                      style={{
                        background: 'oklch(0.62 0.22 290 / 0.2)',
                        color: 'oklch(0.72 0.22 290)',
                        border: '1px solid oklch(0.62 0.22 290 / 0.4)',
                      }}
                    >
                      SUB
                    </span>
                  )}
                  {isTonal && !is808 && (
                    <Music2
                      size={9}
                      className="shrink-0"
                      style={{ color: 'oklch(0.72 0.17 195)' }}
                    />
                  )}
                  <span
                    className="orbitron text-[10px] tracking-wider font-semibold truncate"
                    style={
                      is808
                        ? { color: isSelected ? 'oklch(0.72 0.22 290)' : 'oklch(0.55 0.15 290)' }
                        : {}
                    }
                  >
                    {customName ?? INSTRUMENT_NAMES[instrIdx as InstrumentType]}
                  </span>
                </div>
              </button>

              {/* Instrument controls */}
              <div className="w-[108px] shrink-0">
                <InstrumentControls
                  volume={params?.volume ?? 0.8}
                  cut={params?.cut ?? 1.0}
                  boost={params?.boost ?? 1.0}
                  onVolumeChange={(v) => onVolumeChange(instrIdx, v)}
                  onCutChange={(v) => onCutChange(instrIdx, v)}
                  onBoostChange={(v) => onBoostChange(instrIdx, v)}
                />
              </div>

              {/* Step buttons */}
              <div className="flex gap-0.5 flex-1">
                {Array.from({ length: STEP_COUNT }, (_, stepIdx) => {
                  const isActive = steps[instrIdx]?.[stepIdx] ?? false;
                  const isCurrent = isPlaying && currentStep === stepIdx;
                  const isBeat = BEAT_GROUPS.includes(stepIdx);

                  return (
                    <button
                      key={stepIdx}
                      className="flex-1 rounded-sm transition-all"
                      style={{
                        minWidth: 20,
                        height: 28,
                        background: isActive
                          ? is808
                            ? isCurrent
                              ? 'oklch(0.72 0.22 290)'
                              : 'oklch(0.55 0.22 290)'
                            : isCurrent
                            ? 'oklch(0.78 0.19 55)'
                            : isBeat
                            ? 'oklch(0.65 0.18 195)'
                            : 'oklch(0.55 0.18 195)'
                          : isCurrent
                          ? 'oklch(0.28 0.02 260)'
                          : isBeat
                          ? 'oklch(0.2 0.01 260)'
                          : 'oklch(0.17 0.008 260)',
                        border: isActive
                          ? is808
                            ? `1px solid ${isCurrent ? 'oklch(0.82 0.22 290)' : 'oklch(0.62 0.22 290 / 0.8)'}`
                            : `1px solid ${isCurrent ? 'oklch(0.88 0.19 55)' : 'oklch(0.65 0.18 195 / 0.8)'}`
                          : `1px solid ${isCurrent ? 'oklch(0.35 0.02 260)' : 'oklch(0.24 0.01 260)'}`,
                        boxShadow: isActive && isCurrent
                          ? is808
                            ? '0 0 8px oklch(0.72 0.22 290 / 0.7)'
                            : '0 0 8px oklch(0.78 0.19 55 / 0.7)'
                          : isActive
                          ? is808
                            ? '0 0 4px oklch(0.55 0.22 290 / 0.4)'
                            : '0 0 4px oklch(0.55 0.18 195 / 0.4)'
                          : 'none',
                      }}
                      onClick={() => onToggleStep(instrIdx, stepIdx)}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
