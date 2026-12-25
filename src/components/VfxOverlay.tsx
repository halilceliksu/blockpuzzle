import React, { useEffect, useRef } from 'react';
import type { BoardTension } from '../types/game';
import { vfxEngine } from '../vfx/vfxEngine';

export interface VfxOverlayProps {
  reducedMotion?: boolean;
  feverActive?: boolean;
  tension?: BoardTension;
}

export const VfxOverlay: React.FC<VfxOverlayProps> = ({
  reducedMotion = false,
  feverActive = false,
  tension = 'safe',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    vfxEngine.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return vfxEngine.attachCanvas(canvas);
  }, []);

  useEffect(() => {
    vfxEngine.setFeverMode(feverActive);
    return () => {
      if (feverActive) {
        vfxEngine.setFeverMode(false);
      }
    };
  }, [feverActive]);

  useEffect(() => {
    vfxEngine.setTension(tension);
    return () => {
      if (tension !== 'safe') {
        vfxEngine.setTension('safe');
      }
    };
  }, [tension]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="aurelia-vfx-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 60,
        display: 'block',
      }}
    />
  );
};

export default VfxOverlay;
