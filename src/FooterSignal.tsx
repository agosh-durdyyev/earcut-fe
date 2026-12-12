import { useEffect, useRef, useState } from "react";

const GLYPHS = "01ACEFKMNRSXZ/+×#";
const PEAKS = [1, 2, 2, 4, 3, 5, 7, 4, 6, 8, 5, 3, 2, 4, 6, 4, 3, 2, 1];
const COLOR = ["#8e9d86", "#bdcab4", "#e4eddd"];
const DROP_DURATION = 1_150;
const ASSEMBLY_DURATION = 900;

export function FooterSignal() {
  const ref = useRef<HTMLCanvasElement>(null);
  const toggle = useRef<() => void>(undefined);
  const [dropped, setDropped] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let interval: number | undefined;
    let animationFrame = 0;
    let isDropped = false;
    let dropStartedAt = 0;
    let dropTime = 0;
    let assemblyStartedAt = 0;
    let assemblyTime = ASSEMBLY_DURATION;
    let pointer = { x: 0, y: 0, active: false };
    let hoverAmount = 0;
    let width = 0;
    let height = 0;

    function draw() {
      if (!context || !width || !height) return;
      const step = Math.min(22, Math.max(14, width / 40));
      const rows = 17;
      const columns = Math.floor(width / step) - 3;
      const rowHeight = Math.min(step, height / (rows + 2));
      const left = (width - columns * step) / 2;
      const mid = height / 2;
      context.clearRect(0, 0, width, height);
      context.font = `500 ${Math.min(step, rowHeight) * 0.92}px ui-monospace, monospace`;
      context.textAlign = "center";
      context.textBaseline = "middle";

      for (let column = 0; column < columns; column++) {
        const peak = PEAKS[Math.floor(column / columns * PEAKS.length)];
        const offset = (column % 3) * 0.4;
        for (let row = -peak; row <= peak; row++) {
          const seed = column * 73 + (row + 8) * 37;
          const phase = seed % 4 === frame % 4 ? frame : Math.floor(frame / 4);
          const color = Math.abs(row) <= 1 ? 2 : Math.abs(row) > peak - 2 ? 0 : 1;
          let x = left + (column + 0.5) * step;
          let y = mid + (row + offset - 0.4) * rowHeight;
          if (assemblyTime < ASSEMBLY_DURATION) {
            const delay = seed % 120;
            const remaining = 1 - Math.min(1, Math.max(0, (assemblyTime - delay) / 760));
            const scatteredX = width * (0.08 + ((seed * 31) % 887) / 887 * 0.84);
            const scatteredY = height * (0.1 + ((seed * 59) % 659) / 659 * 0.78);
            x += (scatteredX - x) * remaining ** 2;
            y += (scatteredY - y) * remaining ** 2;
          }
          if (isDropped) {
            const stackIndex = peak - row;
            const floor = height - rowHeight * (1.2 + Math.floor(stackIndex / 2) * 0.88);
            const elapsed = Math.max(0, dropTime - seed % 140);
            const progress = Math.min(1, elapsed / 650);
            const bounce = Math.min(1, Math.max(0, (elapsed - 650) / 340));
            x += (stackIndex % 2 ? 0.23 : -0.23) * step * progress;
            y += (floor - y) * progress ** 2;
            y -= rowHeight * 1.15 * Math.sin(bounce * Math.PI) * (1 - bounce);
          } else if (hoverAmount > 0) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const proximity = Math.max(0, 1 - Math.hypot(dx, dy) / (step * 5));
            x += dx * proximity * hoverAmount * 0.8;
            y += dy * proximity * hoverAmount * 0.8;
          }
          context.fillStyle = !isDropped && hoverAmount > 0.2 && Math.hypot(x - pointer.x, y - pointer.y) < step * 2 ? COLOR[2] : COLOR[color];
          context.fillText(GLYPHS[(seed + phase * 7) % GLYPHS.length], x, y);
        }
      }
    }

    function resize() {
      if (!canvas || !context) return;
      ({ width, height } = canvas.getBoundingClientRect());
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * scale);
      canvas.height = Math.floor(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      draw();
    }

    function animate(now: number) {
      animationFrame = 0;
      if (isDropped) dropTime = Math.min(DROP_DURATION, now - dropStartedAt);
      if (assemblyTime < ASSEMBLY_DURATION) assemblyTime = Math.min(ASSEMBLY_DURATION, now - assemblyStartedAt);
      const target = pointer.active && !isDropped ? 1 : 0;
      const difference = target - hoverAmount;
      hoverAmount = Math.abs(difference) < 0.015 ? target : hoverAmount + difference * 0.24;
      draw();
      if ((isDropped && dropTime < DROP_DURATION) || assemblyTime < ASSEMBLY_DURATION || hoverAmount !== target) scheduleFrame();
    }

    function scheduleFrame() {
      if (!animationFrame && visible && !document.hidden && !motion.matches) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    }

    function syncMotion() {
      window.clearInterval(interval);
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      if (motion.matches || !visible || document.hidden) {
        if (motion.matches) frame = 0;
        if (isDropped) dropTime = DROP_DURATION;
        assemblyTime = ASSEMBLY_DURATION;
        hoverAmount = 0;
      } else {
        if (!isDropped) interval = window.setInterval(() => { frame++; draw(); }, 180);
        scheduleFrame();
      }
      draw();
    }

    toggle.current = () => {
      isDropped = !isDropped;
      setDropped(isDropped);
      dropStartedAt = performance.now();
      dropTime = 0;
      syncMotion();
    };

    function movePointer(event: PointerEvent) {
      if (!canvas || event.pointerType === "touch" || motion.matches || isDropped) return;
      const bounds = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, active: true };
      scheduleFrame();
    }

    function leavePointer() {
      pointer.active = false;
      scheduleFrame();
    }

    const resizeObserver = new ResizeObserver(resize);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      const inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
      if (inView && !visible) {
        isDropped = false;
        setDropped(false);
        assemblyTime = motion.matches ? ASSEMBLY_DURATION : 0;
        assemblyStartedAt = performance.now();
      }
      if (!inView) pointer.active = false;
      visible = inView;
      syncMotion();
    }, { threshold: 0.15 });
    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    canvas.addEventListener("pointermove", movePointer);
    canvas.addEventListener("pointerleave", leavePointer);
    resize();

    return () => {
      window.clearInterval(interval);
      window.cancelAnimationFrame(animationFrame);
      toggle.current = undefined;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
      canvas.removeEventListener("pointermove", movePointer);
      canvas.removeEventListener("pointerleave", leavePointer);
    };
  }, []);

  return (
    <button type="button" aria-label={dropped ? "Reset waveform" : "Drop waveform characters"} onClick={() => toggle.current?.()}
      className="block h-[clamp(16rem,75vw,22rem)] w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hot md:h-80">
      <canvas ref={ref} aria-hidden="true" className="block h-full w-full" />
    </button>
  );
}
