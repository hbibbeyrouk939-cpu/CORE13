import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface CountUpMetricProps {
  value: string;
  reducedMotion?: boolean;
  durationMs?: number;
  className?: string;
}

/**
 * Smoothly animates numeric statistics (e.g. "24g", "76", "100%", "500ml", "3–5g")
 * from 0 to their target value once when entering the viewport.
 * Never used for prices. Respects prefers-reduced-motion.
 */
export const CountUpMetric: React.FC<CountUpMetricProps> = ({
  value,
  reducedMotion = false,
  durationMs = 950,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });

  // Parse the first number in the string (e.g. "24g" -> prefix="", num=24, suffix="g")
  const match = value.match(/^([^0-9]*)(\d+(?:\.\d+)?)(.*)$/);
  const targetNum = match ? parseFloat(match[2]) : null;
  const decimals = match && match[2].includes('.') ? match[2].split('.')[1].length : 0;

  const [display, setDisplay] = useState<string>(() => {
    if (reducedMotion || targetNum === null || targetNum === 0) return value;
    return `${match![1]}0${match![3]}`;
  });

  useEffect(() => {
    if (reducedMotion || targetNum === null || targetNum === 0) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    let rafId = 0;
    const startTime = performance.now();
    const prefix = match![1];
    const suffix = match![3];

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out for a crisp, natural deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = targetNum * eased;
      const formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toString();
      setDisplay(`${prefix}${formatted}${suffix}`);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, reducedMotion, value, targetNum, decimals, durationMs]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
};
