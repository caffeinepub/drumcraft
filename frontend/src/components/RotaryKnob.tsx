import React, { useRef, useCallback } from 'react';

interface RotaryKnobProps {
  value: number;       // 0-1
  min?: number;
  max?: number;
  label: string;
  color?: string;
  size?: number;
  onChange: (value: number) => void;
}

export function RotaryKnob({
  value,
  min = 0,
  max = 1,
  label,
  color = 'oklch(0.72 0.17 195)',
  size = 32,
  onChange,
}: RotaryKnobProps) {
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startValue = useRef(0);

  const normalized = (value - min) / (max - min);
  // Rotation: -135deg to +135deg
  const rotation = -135 + normalized * 270;

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    startY.current = e.clientY;
    startValue.current = value;
    e.preventDefault();

    const handleMouseMove = (ev: MouseEvent) => {
      if (!isDragging.current) return;
      const delta = (startY.current - ev.clientY) / 100;
      const newNorm = Math.max(0, Math.min(1, (startValue.current - min) / (max - min) + delta));
      onChange(min + newNorm * (max - min));
    };

    const handleMouseUp = () => {
      isDragging.current = false;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }, [value, min, max, onChange]);

  const handleDoubleClick = useCallback(() => {
    onChange((min + max) / 2);
  }, [min, max, onChange]);

  const r = size / 2 - 3;
  const cx = size / 2;
  const cy = size / 2;
  const indicatorAngle = (rotation * Math.PI) / 180;
  const ix = cx + r * 0.7 * Math.sin(indicatorAngle);
  const iy = cy - r * 0.7 * Math.cos(indicatorAngle);

  return (
    <div className="knob-container" title={`${label}: ${Math.round(normalized * 100)}%`}>
      <svg
        width={size}
        height={size}
        onMouseDown={handleMouseDown}
        onDoubleClick={handleDoubleClick}
        style={{ cursor: 'ns-resize', userSelect: 'none' }}
      >
        {/* Track arc */}
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="oklch(0.12 0.005 260)"
          stroke="oklch(0.28 0.01 260)"
          strokeWidth="1.5"
        />
        {/* Value arc */}
        <circle
          cx={cx}
          cy={cy}
          r={r - 2}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={`${normalized * (2 * Math.PI * (r - 2) * 0.75)} ${2 * Math.PI * (r - 2)}`}
          strokeDashoffset={2 * Math.PI * (r - 2) * 0.125}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 3px ${color})` }}
          transform={`rotate(-135 ${cx} ${cy})`}
        />
        {/* Indicator dot */}
        <circle
          cx={ix}
          cy={iy}
          r={2}
          fill={color}
          style={{ filter: `drop-shadow(0 0 3px ${color})` }}
        />
        {/* Center dot */}
        <circle cx={cx} cy={cy} r={2.5} fill="oklch(0.35 0.01 260)" />
      </svg>
      <span className="mono-text text-[9px] text-studio-muted uppercase tracking-wider leading-none">
        {label}
      </span>
    </div>
  );
}
