import React, { useState } from 'react';
import { Download, FileAudio, Loader2 } from 'lucide-react';
import { downloadMidi } from '../utils/midiExport';
import { renderWav, downloadWav } from '../utils/wavExport';

interface ExportControlsProps {
  steps: boolean[][];
  bpm: number;
  volumes: number[];
  cuts: number[];
  boosts: number[];
  pitches: number[];
  customBuffers: (AudioBuffer | null)[];
}

export function ExportControls({
  steps,
  bpm,
  volumes,
  cuts,
  boosts,
  pitches,
  customBuffers,
}: ExportControlsProps) {
  const [bars, setBars] = useState(4);
  const [isExportingWav, setIsExportingWav] = useState(false);

  const handleExportMidi = () => {
    downloadMidi(steps, bpm);
  };

  const handleExportWav = async () => {
    setIsExportingWav(true);
    try {
      const blob = await renderWav(steps, bpm, bars, volumes, cuts, boosts, pitches, customBuffers);
      downloadWav(blob);
    } catch (err) {
      console.error('WAV export failed:', err);
      alert('WAV export failed. Please try again.');
    } finally {
      setIsExportingWav(false);
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">Export</div>
      <div className="p-3 flex items-center gap-4 flex-wrap">
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-semibold transition-all orbitron tracking-wider"
          style={{
            background: 'oklch(0.22 0.01 260)',
            border: '1px solid oklch(0.72 0.17 195)',
            color: 'oklch(0.72 0.17 195)',
          }}
          onClick={handleExportMidi}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 12px oklch(0.72 0.17 195 / 0.4)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
          }}
        >
          <FileAudio size={14} />
          Export MIDI
        </button>

        <div className="flex items-center gap-2">
          <span className="mono-text text-[10px] text-studio-muted uppercase">Bars:</span>
          <input
            type="number"
            min={1}
            max={16}
            value={bars}
            onChange={(e) => setBars(Math.max(1, Math.min(16, parseInt(e.target.value) || 1)))}
            className="w-12 text-center mono-text text-sm rounded-sm px-1 py-0.5"
            style={{
              background: 'oklch(0.12 0.005 260)',
              border: '1px solid oklch(0.28 0.01 260)',
              color: 'oklch(0.78 0.19 55)',
            }}
          />
        </div>

        <button
          className="flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-semibold transition-all orbitron tracking-wider disabled:opacity-50"
          style={{
            background: 'oklch(0.22 0.01 260)',
            border: '1px solid oklch(0.78 0.19 55)',
            color: 'oklch(0.78 0.19 55)',
          }}
          onClick={handleExportWav}
          disabled={isExportingWav}
          onMouseEnter={(e) => {
            if (!isExportingWav) (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 0 12px oklch(0.78 0.19 55 / 0.4)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
          }}
        >
          {isExportingWav ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Download size={14} />
          )}
          {isExportingWav ? 'Rendering...' : 'Export WAV'}
        </button>

        <span className="mono-text text-[9px] text-studio-dim">
          MIDI imports into any DAW · WAV renders {bars} bar{bars !== 1 ? 's' : ''} at {bpm} BPM
        </span>
      </div>
    </div>
  );
}
