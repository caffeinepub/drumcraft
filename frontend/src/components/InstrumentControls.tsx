import React from 'react';
import { RotaryKnob } from './RotaryKnob';

interface InstrumentControlsProps {
  volume: number;
  cut: number;
  boost: number;
  onVolumeChange: (v: number) => void;
  onCutChange: (v: number) => void;
  onBoostChange: (v: number) => void;
}

export function InstrumentControls({
  volume,
  cut,
  boost,
  onVolumeChange,
  onCutChange,
  onBoostChange,
}: InstrumentControlsProps) {
  return (
    <div className="flex items-center gap-1.5">
      {/* Volume fader - vertical slider using CSS transform trick */}
      <div className="flex flex-col items-center gap-0.5">
        <div className="relative h-14 w-3 fader-track flex items-end justify-center overflow-visible">
          <div
            className="absolute w-5 h-2 fader-thumb rounded-sm pointer-events-none"
            style={{
              bottom: `${volume * 100}%`,
              transform: 'translateY(50%) translateX(-25%)',
            }}
          />
          {/* Rotated range input to act as vertical fader */}
          <div
            className="absolute"
            style={{
              width: 56,
              height: 12,
              transform: 'rotate(-90deg)',
              transformOrigin: 'center center',
              top: '50%',
              left: '50%',
              marginTop: -6,
              marginLeft: -28,
            }}
          >
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-full h-full opacity-0 cursor-pointer"
            />
          </div>
        </div>
        <span className="mono-text text-[8px] text-studio-muted uppercase">VOL</span>
      </div>

      {/* Cut knob */}
      <RotaryKnob
        value={cut}
        min={0}
        max={1}
        label="CUT"
        color="oklch(0.72 0.17 195)"
        size={28}
        onChange={onCutChange}
      />

      {/* Boost knob */}
      <RotaryKnob
        value={boost}
        min={0}
        max={2}
        label="BOOST"
        color="oklch(0.78 0.19 55)"
        size={28}
        onChange={onBoostChange}
      />
    </div>
  );
}
