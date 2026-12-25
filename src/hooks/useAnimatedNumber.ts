import { useEffect, useRef, useState } from 'react';

export interface UseAnimatedNumberOptions {
  durationMs?: number;
  reducedMotion?: boolean;
}

function easeOutCubic(t: number): number {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function normalizeTarget(value: number): number {
  return Number.isFinite(value) ? Math.round(value) : 0;
}

/**
 * Smoothly rolls an integer display value toward `target` using `easeOutCubic`
 * via `requestAnimationFrame`. Snaps immediately when `reducedMotion` is true,
 * `durationMs <= 0`, or during SSR.
 */
export function useAnimatedNumber(
  target: number,
  options?: UseAnimatedNumberOptions,
): number {
  const safeTarget = normalizeTarget(target);
  const durationMs = Math.max(0, options?.durationMs ?? 380);
  const reducedMotion = Boolean(options?.reducedMotion);

  const [displayValue, setDisplayValue] = useState<number>(safeTarget);
  const currentValueRef = useRef<number>(safeTarget);

  useEffect(() => {
    const startValue = currentValueRef.current;

    if (
      reducedMotion ||
      durationMs <= 0 ||
      startValue === safeTarget ||
      typeof window === 'undefined' ||
      typeof requestAnimationFrame === 'undefined'
    ) {
      currentValueRef.current = safeTarget;
      setDisplayValue(safeTarget);
      return;
    }

    let rafId: number | null = null;
    let startTime: number | null = null;
    const delta = safeTarget - startValue;

    const step = (timestamp: number): void => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(1, Math.max(0, elapsed / durationMs));
      const eased = easeOutCubic(progress);
      const nextValue =
        progress >= 1 ? safeTarget : Math.round(startValue + delta * eased);

      if (nextValue !== currentValueRef.current) {
        currentValueRef.current = nextValue;
        setDisplayValue(nextValue);
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
        cancelAnimationFrame(rafId);
      }
    };
  }, [safeTarget, durationMs, reducedMotion]);

  return displayValue;
}

export default useAnimatedNumber;
