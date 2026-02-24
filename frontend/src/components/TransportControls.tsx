import React from 'react';
import { Play, Square, RotateCcw, Minus, Plus, ListMusic } from 'lucide-react';

interface TransportControlsProps {
  isPlaying: boolean;
  bpm: number;
  onPlay: () => void;
  onStop: () => void;
  onReset: () => void;
  onBpmChange: (bpm: number) => void;
  onOpenSequences: () => void;
}

export function TransportControls({
  isPlaying,
  bpm,
  onPlay,
  onStop,
  onReset,
  onBpmChange,
  onOpenSequences,
}: TransportControlsProps) {
  const handleBpmInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) onBpmChange(val);
  };

  const handleBpmBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val)) onBpmChange(120);
    else onBpmChange(Math.max(40, Math.min(240, val)));
  };

  return (
    <div className="flex items-center gap-4 flex-wrap">
      {/* Transport buttons */}
      <div className="flex items-center gap-2">
        <button
          className={`transport-btn play w-12 h-10 ${isPlaying ? 'active' : ''}`}
          onClick={isPlaying ? onStop : onPlay}
          title={isPlaying ? 'Stop' : 'Play'}
        >
          {isPlaying ? <Square size={14} /> : <Play size={14} />}
        </button>
        <button
          className="transport-btn stop w-10 h-10"
          onClick={onStop}
          title="Stop"
        >
          <Square size={14} />
        </button>
        <button
          className="transport-btn reset w-10 h-10"
          onClick={onReset}
          title="Reset"
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* BPM Control */}
      <div className="flex items-center gap-2">
        <span className="orbitron text-[10px] tracking-widest text-studio-teal uppercase">BPM</span>
        <button
          className="w-7 h-7 flex items-center justify-center rounded-sm bg-studio-surface border border-studio-border hover:border-studio-teal text-studio-muted hover:text-foreground transition-colors"
          onClick={() => onBpmChange(Math.max(40, bpm - 1))}
        >
          <Minus size={12} />
        </button>
        <div className="led-display text-lg w-16 text-center select-none">
          {bpm}
        </div>
        <button
          className="w-7 h-7 flex items-center justify-center rounded-sm bg-studio-surface border border-studio-border hover:border-studio-teal text-studio-muted hover:text-foreground transition-colors"
          onClick={() => onBpmChange(Math.min(240, bpm + 1))}
        >
          <Plus size={12} />
        </button>
        <input
          type="range"
          min={40}
          max={240}
          value={bpm}
          onChange={handleBpmInput}
          onBlur={handleBpmBlur}
          className="w-24 h-1 accent-studio-amber cursor-pointer"
          style={{ accentColor: 'oklch(0.78 0.19 55)' }}
        />
      </div>

      {/* Playing indicator */}
      <div className="flex items-center gap-2">
        <div
          className={`w-2 h-2 rounded-full transition-all ${
            isPlaying
              ? 'bg-studio-green animate-pulse-amber'
              : 'bg-studio-dim'
          }`}
          style={isPlaying ? { boxShadow: '0 0 8px oklch(0.72 0.2 145)' } : {}}
        />
        <span className="mono-text text-xs text-studio-muted">
          {isPlaying ? 'PLAYING' : 'STOPPED'}
        </span>
      </div>

      {/* Sequences button */}
      <button
        className="flex items-center gap-1.5 px-3 py-2 rounded-sm orbitron text-[10px] tracking-wider font-semibold transition-all"
        style={{
          background: 'oklch(0.65 0.18 195 / 0.15)',
          border: '1px solid oklch(0.65 0.18 195 / 0.5)',
          color: 'oklch(0.72 0.17 195)',
          boxShadow: '0 0 8px oklch(0.65 0.18 195 / 0.2)',
        }}
        onClick={onOpenSequences}
        title="Browse saved sequences"
      >
        <ListMusic size={13} />
        Sequences
      </button>
    </div>
  );
}
