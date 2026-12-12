import { useEffect, useRef } from 'react';
import { createLiquidPointer } from './pointerInkRenderer';

export default function LiquidPointer() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvas.current) return;
    return createLiquidPointer(canvas.current);
  }, []);

  return <canvas ref={canvas} className="liquid-pointer" aria-hidden="true" />;
}
