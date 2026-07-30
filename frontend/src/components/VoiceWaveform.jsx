import React, { useEffect, useRef, useState } from 'react';

/**
 * VoiceWaveform — Live audio waveform visualizer
 *
 * Props:
 *  active   : bool   — show animated bars when true
 *  color    : string — CSS color for bars
 *  label    : string — text label above waveform
 *  analyser : AnalyserNode | null — if provided, uses real audio data
 */
export default function VoiceWaveform({
  active = false,
  color = 'var(--accent-primary)',
  label = '',
  analyser = null,
}) {
  const BAR_COUNT = 16;
  const animFrameRef = useRef(null);
  const [barHeights, setBarHeights] = useState(Array(BAR_COUNT).fill(0.05));

  useEffect(() => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    if (!active) {
      /* Fade bars to flat when inactive */
      setBarHeights(Array(BAR_COUNT).fill(0.05));
      return;
    }

    if (analyser) {
      /* Real-time audio frequency data from AnalyserNode */
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const step = Math.floor(bufferLength / BAR_COUNT);

      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        const heights = Array.from({ length: BAR_COUNT }, (_, i) => {
          const val = dataArray[Math.floor(i * step)] / 255;
          return Math.max(0.06, val);
        });
        setBarHeights(heights);
        animFrameRef.current = requestAnimationFrame(tick);
      };
      animFrameRef.current = requestAnimationFrame(tick);
    } else {
      /* Synthetic sine-wave animation when no audio source provided */
      const tick = () => {
        const t = Date.now();
        const heights = Array.from({ length: BAR_COUNT }, (_, i) => {
          const wave1 = Math.sin((t + i * 120) / 280);
          const wave2 = Math.sin((t + i * 80) / 180) * 0.5;
          return 0.15 + 0.6 * Math.abs(wave1 + wave2) * 0.5;
        });
        setBarHeights(heights);
        animFrameRef.current = requestAnimationFrame(tick);
      };
      animFrameRef.current = requestAnimationFrame(tick);
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [active, analyser]);

  return (
    <div className="voice-waveform-container">
      {label && (
        <span className="waveform-label" style={{ color: active ? color : 'var(--text-tertiary)' }}>
          {active && <span className="waveform-dot" style={{ background: color }} />}
          {label}
        </span>
      )}
      <div className="waveform-bars-row">
        {barHeights.map((h, i) => (
          <div
            key={i}
            className="waveform-bar"
            style={{
              height: `${Math.round(h * 48)}px`,
              background: active ? color : 'var(--border-color)',
              opacity: active ? 0.55 + h * 0.45 : 0.25,
              transition: active ? 'none' : 'height 0.6s ease, opacity 0.6s ease',
              animationDelay: `${i * 40}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
