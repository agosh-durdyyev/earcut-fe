import { liquidContours } from './liquidContours.ts';

type Point = { x: number; y: number; time: number };
type Drop = {
  x: number; y: number; radius: number; age: number; life: number;
  angle: number; vx: number; vy: number; wobble: number;
};
type Rect = { x: number; y: number; width: number; height: number };

const MAX_DROPS = 120;
const MAX_PIXELS = 360_000;

/** Owns one decorative canvas and returns complete React Strict Mode-safe cleanup. */
export function createLiquidPointer(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  const field = document.createElement('canvas');
  const fieldContext = field.getContext('2d', { willReadFrequently: true });
  const stamp = document.createElement('canvas');
  const stampContext = stamp.getContext('2d');
  if (!context || !fieldContext || !stampContext) return () => {};

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(any-pointer: fine)');
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  let drops: Drop[] = [];
  let last: Point | null = null;
  let pressed = false;
  let frame = 0;
  let previousTime = 0;
  let ratio = 1;
  let displayRatio = 1;
  let displayScale = 1;
  let sheen: CanvasGradient;
  let previousBounds: Rect | null = null;

  stamp.width = stamp.height = 64;
  const falloff = stampContext.createRadialGradient(32, 32, 0, 32, 32, 32);
  falloff.addColorStop(0, '#fff');
  falloff.addColorStop(.35, 'rgba(255,255,255,.9)');
  falloff.addColorStop(1, 'rgba(255,255,255,0)');
  stampContext.fillStyle = falloff;
  stampContext.fillRect(0, 0, 64, 64);

  function supported() { return fine.matches && !motion.matches; }
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    drops = [];
    last = null;
    pressed = false;
    if (previousBounds) {
      const { x, y, width, height } = previousBounds;
      clearDisplay(previousBounds);
      fieldContext!.clearRect(x, y, width, height);
      previousBounds = null;
    }
  }
  function clearDisplay(bounds: Rect) {
    // Include the native antialiasing edge when clearing the previous path.
    const padding = Math.ceil(displayRatio * 2);
    context!.clearRect(
      Math.floor(bounds.x * displayScale) - padding,
      Math.floor(bounds.y * displayScale) - padding,
      Math.ceil(bounds.width * displayScale) + padding * 2 + 1,
      Math.ceil(bounds.height * displayScale) + padding * 2 + 1,
    );
  }
  function resize() {
    clear();
    canvas.hidden = !supported();
    if (!supported()) return;
    // This field supplies geometry, never display pixels. The outline is drawn
    // as curves directly at the display resolution, without magnifying a mask.
    ratio = Math.min(.7, Math.sqrt(MAX_PIXELS / (innerWidth * innerHeight)));
    displayRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(innerWidth * displayRatio);
    canvas.height = Math.ceil(innerHeight * displayRatio);
    field.width = Math.ceil(innerWidth * ratio);
    field.height = Math.ceil(innerHeight * ratio);
    // Use identical axes when mapping the field onto the high-resolution canvas.
    displayScale = displayRatio / ratio;
    sheen = context!.createLinearGradient(0, 0, canvas.width, canvas.height * .6);
    [
      [0, '#f5f8ee'], [.16, '#dde8dc'], [.23, '#7b9282'], [.27, '#ffffff'],
      [.35, '#d7dfd8'], [.42, '#96a69b'], [.46, '#ffffff'], [.57, '#edf4ec'],
      [.64, '#768b7d'], [.68, '#fafef8'], [.82, '#d6e5d7'], [1, '#ffffff'],
    ].forEach(([position, color]) => sheen.addColorStop(position as number, color as string));
  }

  function draw(now: number) {
    frame = 0;
    if (!supported() || document.hidden) { clear(); return; }
    const dt = Math.min(40, now - previousTime);
    previousTime = now;
    const fc = fieldContext!;
    if (previousBounds) {
      const { x, y, width, height } = previousBounds;
      fc.clearRect(x, y, width, height);
      clearDisplay(previousBounds);
    }
    let left = field.width;
    let top = field.height;
    let right = 0;
    let bottom = 0;
    drops = drops.filter(drop => {
      drop.age += dt;
      if (drop.age >= drop.life) return false;
      const age = drop.age / drop.life;
      drop.x += drop.vx * dt / 1000;
      drop.y += drop.vy * dt / 1000;
      const radius = drop.radius * Math.pow(1 - age, .72) * ratio;
      const wobble = Math.sin(age * 5 + drop.wobble);
      // Include the complete rotated ellipse and antialiasing edge. This bounds
      // readback and pixel processing to the stroke rather than the viewport.
      const extent = radius * 1.65 + 2;
      left = Math.min(left, drop.x * ratio - extent);
      top = Math.min(top, drop.y * ratio - extent);
      right = Math.max(right, drop.x * ratio + extent);
      bottom = Math.max(bottom, drop.y * ratio + extent);
      fc.save();
      fc.translate(drop.x * ratio, drop.y * ratio);
      fc.rotate(drop.angle + wobble * .4);
      fc.scale(1.2 + age * .3, .85 + wobble * .12);
      fc.drawImage(stamp, -radius, -radius, radius * 2, radius * 2);
      fc.restore();
      return true;
    });
    if (!drops.length) { clear(); return; }
    left = Math.max(0, Math.floor(left));
    top = Math.max(0, Math.floor(top));
    right = Math.min(field.width, Math.ceil(right));
    bottom = Math.min(field.height, Math.ceil(bottom));
    if (right <= left || bottom <= top) { clear(); return; }
    previousBounds = { x: left, y: top, width: right - left, height: bottom - top };
    // Convert the density boundary into floating-point contours. Drawing these
    // as quadratic curves gives sharp, native antialiasing at any display scale.
    const image = fc.getImageData(left, top, right - left, bottom - top);
    const contours = liquidContours(image.data, right - left, bottom - top);
    context!.beginPath();
    for (const points of contours) {
      const last = points[points.length - 1];
      context!.moveTo((left + (last.x + points[0].x) * .5) * displayScale,
        (top + (last.y + points[0].y) * .5) * displayScale);
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        const next = points[(i + 1) % points.length];
        context!.quadraticCurveTo((left + point.x) * displayScale,
          (top + point.y) * displayScale,
          (left + (point.x + next.x) * .5) * displayScale,
          (top + (point.y + next.y) * .5) * displayScale);
      }
      context!.closePath();
    }
    context!.fillStyle = sheen;
    context!.fill('evenodd');
    frame = requestAnimationFrame(draw);
  }

  function move(event: PointerEvent) {
    if (!supported() || document.hidden || event.pointerType !== 'mouse') return;
    // Keep a continuous trail over links, buttons, logos and interactive artwork.
    // The canvas is pointer-transparent, so it never blocks their normal actions.
    const explicitlyDisabled = event.target instanceof Element && event.target.closest('[data-pointer-ink="off"]');
    if (explicitlyDisabled || window.getSelection()?.isCollapsed === false) {
      clear();
      return;
    }
    const now = performance.now();
    const next = { x: event.clientX, y: event.clientY, time: now };
    const previous = last;
    last = next;
    if (!previous || now - previous.time > 160) return;
    const dx = next.x - previous.x;
    const dy = next.y - previous.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 2 || distance > 450) return;
    const speed = Math.min(1, distance / Math.max(8, now - previous.time) / 3);
    const count = Math.min(18, Math.ceil(distance / 12));
    const angle = Math.atan2(dy, dx);
    for (let step = 1; step <= count; step++) {
      const phase = now * .018 + step * .7;
      const side = Math.sin(phase * .7) * speed * 9;
      drops.push({
        x: previous.x + dx * step / count - Math.sin(angle) * side,
        y: previous.y + dy * step / count + Math.cos(angle) * side,
        radius: (15 + speed * 26) * (.8 + Math.sin(phase) * .27) * (pressed ? 1.4 : 1),
        age: 0, life: 530 + Math.random() * 400, angle,
        vx: dx / distance * (5 + speed * 22), vy: dy / distance * 10 - 8,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    if (speed > .35) {
      drops.push({ x: next.x - Math.sin(angle) * 24, y: next.y + Math.cos(angle) * 24,
        radius: 5 + Math.random() * 8, age: 0, life: 600, angle,
        vx: -Math.sin(angle) * 25, vy: Math.cos(angle) * 25, wobble: Math.random() * 6 });
    }
    if (drops.length > MAX_DROPS) drops.splice(0, drops.length - MAX_DROPS);
    if (!frame) { previousTime = now; frame = requestAnimationFrame(draw); }
  }

  window.addEventListener('pointermove', move, options);
  window.addEventListener('pointerdown', event => { if (event.pointerType === 'mouse' && event.button === 0) pressed = true; }, options);
  window.addEventListener('pointerup', () => { pressed = false; }, options);
  window.addEventListener('pointercancel', clear, options);
  document.documentElement.addEventListener('pointerleave', () => { last = null; pressed = false; }, options);
  window.addEventListener('blur', clear, options);
  window.addEventListener('scroll', clear, options);
  window.addEventListener('resize', resize, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); }, options);
  motion.addEventListener('change', resize, options);
  fine.addEventListener('change', resize, options);
  resize();

  return () => { events.abort(); clear(); };
}
