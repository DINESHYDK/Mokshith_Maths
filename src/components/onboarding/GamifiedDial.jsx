import { useCallback, useRef } from 'react';
import { Minus, Plus } from 'lucide-react';
import './GamifiedDial.css';

// Arc spans 240° from bottom-left (-120° from top) to bottom-right (+120° from top)
const START_ANGLE = -120;
const END_ANGLE = 120;
const SWEEP = END_ANGLE - START_ANGLE;
const CX = 110;
const CY = 108;
const R = 82;

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx, cy, r, startDeg, endDeg) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArc = endDeg - startDeg <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

/**
 * Reusable tactile rotary/arc dial for kid-friendly onboarding pickers.
 * Supports: dragging the dial face, tapping any stop pill, keyboard arrows, and -/+ buttons.
 */
export function GamifiedDial({
  options,
  value,
  onChange,
  label,
  valueLabel,
  subLabel,
  accent = 'lime',
  formatStop = (v) => String(v),
}) {
  const svgRef = useRef(null);
  const draggingRef = useRef(false);

  const count = options.length;
  const activeIndex = Math.max(0, options.findIndex((o) => o === value));
  const ratio = count > 1 ? activeIndex / (count - 1) : 1;
  const currentAngle = START_ANGLE + ratio * SWEEP;

  const trackPath = describeArc(CX, CY, R, START_ANGLE, END_ANGLE);
  const activePath =
    ratio > 0 ? describeArc(CX, CY, R, START_ANGLE, currentAngle) : '';
  const knobPos = polarToCartesian(CX, CY, R, currentAngle);

  const selectFromPointer = useCallback(
    (clientX, clientY) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const px = ((clientX - rect.left) / rect.width) * 220;
      const py = ((clientY - rect.top) / rect.height) * 190;
      // Angle measured clockwise from 12 o'clock (top)
      let deg = (Math.atan2(px - CX, -(py - CY)) * 180) / Math.PI;
      if (deg < START_ANGLE) deg = START_ANGLE;
      if (deg > END_ANGLE) deg = END_ANGLE;
      const norm = (deg - START_ANGLE) / SWEEP;
      const idx = Math.max(0, Math.min(count - 1, Math.round(norm * (count - 1))));
      if (options[idx] !== value) {
        onChange?.(options[idx]);
      }
    },
    [count, onChange, options, value]
  );

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    selectFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    selectFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const nudge = (delta) => {
    const nextIdx = Math.max(0, Math.min(count - 1, activeIndex + delta));
    if (options[nextIdx] !== value) {
      onChange?.(options[nextIdx]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      nudge(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      nudge(-1);
    }
  };

  return (
    <div className={`gd gd--${accent}`}>
      <div className="gd__stage">
        <button
          type="button"
          className="gd__nudge"
          onClick={() => nudge(-1)}
          disabled={activeIndex <= 0}
          aria-label={`Decrease ${label}`}
        >
          <Minus size={20} strokeWidth={2.8} aria-hidden="true" />
        </button>

        <div
          className="gd__dial-wrap"
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={count - 1}
          aria-valuenow={activeIndex}
          aria-valuetext={`${valueLabel} ${subLabel || ''}`.trim()}
          onKeyDown={handleKeyDown}
        >
          <svg
            ref={svgRef}
            className="gd__svg"
            viewBox="0 0 220 190"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            {/* Outer decorative track */}
            <path d={trackPath} className="gd__track" />

            {/* Tick marks at each stop */}
            {options.map((opt, idx) => {
              const tRatio = count > 1 ? idx / (count - 1) : 1;
              const tAngle = START_ANGLE + tRatio * SWEEP;
              const inner = polarToCartesian(CX, CY, R - 18, tAngle);
              const outer = polarToCartesian(CX, CY, R - 11, tAngle);
              const lit = idx <= activeIndex;
              return (
                <line
                  key={opt}
                  x1={inner.x}
                  y1={inner.y}
                  x2={outer.x}
                  y2={outer.y}
                  className={`gd__tick ${lit ? 'gd__tick--lit' : ''}`}
                />
              );
            })}

            {/* Lit progress arc */}
            {activePath ? <path d={activePath} className="gd__fill" /> : null}

            {/* Center hub */}
            <circle cx={CX} cy={CY} r="50" className="gd__hub" />

            {/* Draggable thumb knob */}
            <circle cx={knobPos.x} cy={knobPos.y} r="14" className="gd__knob" />
            <circle cx={knobPos.x} cy={knobPos.y} r="5.5" className="gd__knob-dot" />
          </svg>

          <div className="gd__center" aria-hidden="true">
            <span className="gd__value">{valueLabel}</span>
            {subLabel ? <span className="gd__sub">{subLabel}</span> : null}
          </div>
        </div>

        <button
          type="button"
          className="gd__nudge"
          onClick={() => nudge(1)}
          disabled={activeIndex >= count - 1}
          aria-label={`Increase ${label}`}
        >
          <Plus size={20} strokeWidth={2.8} aria-hidden="true" />
        </button>
      </div>

      {/* Quick-tap stop pills below the dial */}
      <div className="gd__stops">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            className={`gd__stop ${opt === value ? 'gd__stop--active' : ''}`}
            onClick={() => onChange?.(opt)}
          >
            {formatStop(opt)}
          </button>
        ))}
      </div>
    </div>
  );
}
