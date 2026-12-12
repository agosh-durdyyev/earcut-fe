type Point = { x: number; y: number; time: number };
type Drop = {
  x: number; y: number; radius: number; age: number; life: number;
  angle: number; vx: number; vy: number; wobble: number;
};
type Rect = { x: number; y: number; width: number; height: number };

const MAX_DROPS = 120;
const MAX_PIXELS = 2_400_000;
const STAMP_SIZE = 128;

// Precomputed smoothstep alpha ramp eliminates hard pixel staircases on metaball edges.
const ALPHA_LUT = new Uint8Array(256);
for (let a = 0; a < 256; a++) {
  const t = Math.max(0, Math.min(1, (a - 88) / (152 - 88)));
  ALPHA_LUT[a] = Math.round(t * t * (3 - 2 * t) * 255);
}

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
  let sheen: CanvasGradient;
  let previousBounds: Rect | null = null;

  stamp.width = stamp.height = STAMP_SIZE;
  const half = STAMP_SIZE / 2;
  const falloff = stampContext.createRadialGradient(half, half, 0, half, half, half);
  falloff.addColorStop(0, 'rgba(255,255,255,1)');
  falloff.addColorStop(.25, 'rgba(255,255,255,.92)');
  falloff.addColorStop(.55, 'rgba(255,255,255,.55)');
  falloff.addColorStop(.8, 'rgba(255,255,255,.18)');
  falloff.addColorStop(1, 'rgba(255,255,255,0)');
  stampContext.fillStyle = falloff;
  stampContext.fillRect(0, 0, STAMP_SIZE, STAMP_SIZE);

  function supported() { return fine.matches && !motion.matches; }
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    drops = [];
    last = null;
    pressed = false;
    if (previousBounds) {
      const { x, y, width, height } = previousBounds;
      context!.clearRect(x, y, width, height);
      fieldContext!.clearRect(x, y, width, height);
      previousBounds = null;
    }
  }
  function resize() {
    clear();
    canvas.hidden = !supported();
    if (!supported()) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ratio = Math.min(dpr, Math.sqrt(MAX_PIXELS / Math.max(1, innerWidth * innerHeight)));
    field.width = canvas.width = Math.ceil(innerWidth * ratio);
    field.height = canvas.height = Math.ceil(innerHeight * ratio);
    fieldContext!.imageSmoothingEnabled = true;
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
      context!.clearRect(x, y, width, height);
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
    // Smoothly threshold only the active bounding box of the density field.
    const image = fc.getImageData(left, top, right - left, bottom - top);
    const pixels = image.data;
    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i + 3] = ALPHA_LUT[pixels[i + 3]];
      pixels[i] = pixels[i + 1] = pixels[i + 2] = 255;
    }
    context!.putImageData(image, left, top);
    context!.globalCompositeOperation = 'source-in';
    context!.fillStyle = sheen;
    context!.fillRect(left, top, right - left, bottom - top);
    context!.globalCompositeOperation = 'source-over';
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
