import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

// Half-heights trace one phrase, with quiet gaps between its syllables.
const peaks = [
  1, 1, 2, 3, 5, 3, 2, 1, 2, 4, 6, 4, 3, 6, 8, 7, 4, 3, 2,
  3, 6, 8, 10, 9, 6, 7, 4, 3, 2, 1, 1, 2, 3, 5, 7, 6, 4,
  3, 5, 4, 3, 2, 1, 2, 3, 2, 1, 0,
];
const alphabet = "EARCUT01+/×#MSNZKF";
const densePeaks = Array.from({ length: 96 }, (_, i) => {
  const position = i / 95 * (peaks.length - 1);
  const left = Math.floor(position);
  return Math.round((peaks[left] + (peaks[Math.min(left + 1, peaks.length - 1)] - peaks[left]) * (position - left)) * 1.08);
});
const columns = densePeaks.map((peak, i) => {
  const lower = Math.max(0, Math.round(peak * (0.85 + 0.19 * Math.sin(i * 0.9))));
  return Array.from({ length: peak + lower + 1 }, (_, j) => {
    const row = j - peak;
    const glyph = alphabet[(i * 13 + j * 7 + i * j) % alphabet.length];
    const distance = Math.abs(row) / Math.max(1, row < 0 ? peak : lower);
    return { row, glyph, opacity: 1 - distance * 0.46 };
  });
});

type Phase = "voice" | "scattered" | "fallen" | "returning";

function sample(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

const letters = columns.flatMap((column, i) => column.map((letter, j) => {
  const seed = i * 31 + j + 1;
  return {
    ...letter,
    x: (i + 0.5) / columns.length,
    y: 0.5 + letter.row / 25,
    spread: sample(seed),
    drift: sample(seed + 151) - 0.5,
    restY: 0.96 - sample(seed + 277) ** 2 * 0.09,
    rotation: (sample(seed + 401) - 0.5) * 56,
    brand: false,
    mobileSkip: i % 2 === 1,
  };
}));

// The wordmark shares the same scatter, drop and return physics as the voice.
// No waveform characters exist underneath it, including the letter counters.
const signatureLetters = Array.from("EARCUT", (glyph, i) => ({
  glyph, x: 0.32 + (i + 0.5) * 0.06, y: 0.5, opacity: 1,
  spread: sample(i + 701), drift: sample(i + 811) - 0.5,
  restY: 0.84 + sample(i + 913) * 0.06,
  rotation: (sample(i + 1013) - 0.5) * 48, brand: true, mobileSkip: false,
}));
const allLetters = [...letters, ...signatureLetters];
const RETURN_DURATION = 3100;
const RETURN_STAGGER = 280;

// Sample the continuous curve once; the browser interpolates transforms on its
// animation timeline, without running a JavaScript loop for hundreds of letters.
const returnCurve = Array.from({ length: 97 }, (_, index) => {
  const t = index / 96;
  return {
    t,
    remaining: 1 - t ** 3 * (10 - 15 * t + 6 * t ** 2),
    envelope: Math.sin(Math.PI * t) ** 2,
  };
});

export default function SignatureWave() {
  const [phase, setPhase] = useState<Phase>("voice");
  const [origin, setOrigin] = useState({ x: 0.5, y: 0.5, aspect: 2.2 });

  const surface = useRef<HTMLButtonElement>(null);
  const [placement, setPlacement] = useState<{ x: number; hidden: boolean }[]>([]);

  useEffect(() => {
    const field = surface.current;
    const phrase = field?.querySelector<HTMLElement>(".voice-wave__phrase");
    if (!field || !phrase) return;

    const glyphs = Array.from(phrase.querySelectorAll<HTMLElement>(".voice-wave__letter"),
      (node, index) => ({ node, x: 0, y: 0, homeX: allLetters[index].x, homeY: allLetters[index].y }));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let previousTime = 0;
    let clearance: { left: number; right: number; top: number; bottom: number; glyph: string }[] = [];
    let clearanceMargin = 4;
    let smallGlyphWidth = 0;
    let smallGlyphHeight = 0;
    let capHeight = 0;

    function touchesBrand(x: number, y: number, followPointer = false) {
      return clearance.some((box, index) => {
        const brand = glyphs[letters.length + index];
        const shiftX = followPointer ? brand.x : 0;
        const shiftY = followPointer ? brand.y : 0;
        const top = box.top + shiftY;
        const bottom = box.bottom + shiftY;
        const belowCap = box.glyph === "T" && y - smallGlyphHeight > top + capHeight * 0.26;
        const center = (box.left + box.right) / 2 + shiftX;
        const left = belowCap ? center - capHeight * 0.14 : box.left + shiftX;
        const right = belowCap ? center + capHeight * 0.14 : box.right + shiftX;
        return x + smallGlyphWidth > left - clearanceMargin && x - smallGlyphWidth < right + clearanceMargin &&
          y + smallGlyphHeight > top - clearanceMargin && y - smallGlyphHeight < bottom + clearanceMargin;
      });
    }

    // Resolve typography once per resize, never during the animation loop.
    // Each brand glyph gets its natural advance rather than a fixed-width cell.
    function layoutSignature() {
      const width = phrase!.clientWidth;
      const height = phrase!.clientHeight;
      const brand = glyphs.slice(letters.length);
      if (!width || !height || !brand.length) return;
      const style = getComputedStyle(brand[0].node);
      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;
      const fontSize = parseFloat(style.fontSize);
      context.font = `${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
      const tracking = -fontSize * 0.035;
      const widths = brand.map(g => context.measureText(g.node.textContent!).width);
      const total = widths.reduce((a, b) => a + b, 0) + tracking * (brand.length - 1);
      let cursor = (width - total) / 2;
      const boxes = brand.map((g, index) => {
        const centerX = cursor + widths[index] / 2;
        cursor += widths[index] + tracking;
        g.homeX = centerX / width;
        g.node.style.setProperty("--home-x", `${g.homeX * 100}%`);
        // Match the visible cap height, not the font's empty line-box space.
        const top = height / 2 - fontSize * 0.37;
        return { glyph: signatureLetters[index].glyph, left: centerX - widths[index] / 2, right: centerX + widths[index] / 2, top, bottom: top + fontSize * 0.74 };
      });
      const small = width < 650;
      const sampleGlyph = glyphs[0].node;
      const smallFont = parseFloat(getComputedStyle(sampleGlyph).fontSize);
      smallGlyphWidth = smallFont * 0.31;
      smallGlyphHeight = smallFont * 0.42;
      clearanceMargin = small ? 2 : 4;
      capHeight = fontSize * 0.74;
      clearance = boxes;
      const nextPlacement = glyphs.map((g, index) => {
        const letter = allLetters[index];
        const hidden = !letter.brand && (touchesBrand(letter.x * width, letter.y * height) || (small && letter.mobileSkip));
        g.node.hidden = hidden;
        return { x: g.homeX, hidden };
      });
      setPlacement(previous => JSON.stringify(previous) === JSON.stringify(nextPlacement) ? previous : nextPlacement);
    }
    const resize = new ResizeObserver(layoutSignature);
    resize.observe(phrase);
    layoutSignature();
    let mounted = true;
    void document.fonts.ready.then(() => { if (mounted) layoutSignature(); });

    function draw(time: number) {
      frame = 0;
      const dt = Math.min(64, previousTime ? time - previousTime : 16);
      previousTime = time;
      const blend = reduced.matches ? 1 : 1 - Math.exp(-dt / 65);
      const bounds = phrase!.getBoundingClientRect();
      const radius = Math.max(54, Math.min(120, bounds.height * 0.29));
      const scattered = field!.dataset.phase === "scattered";
      const hovering = pointer && !reduced.matches &&
        (field!.dataset.phase === "voice" || scattered);
      // Read transforms before writing hover offsets. These include the current
      // scatter transition, while the independent translate holds the orbit.
      const scatterTransforms = hovering && scattered
        ? glyphs.map(({ node }) => {
          const transform = new DOMMatrixReadOnly(getComputedStyle(node).transform);
          return {
            x: transform.m41 + node.offsetWidth / 2,
            y: transform.m42 + node.offsetHeight / 2,
          };
        })
        : null;
      let moving = false;

      // Keep the orbit centered on each glyph's current scatter position.
      glyphs.forEach((g, index) => {
        if (g.node.hidden) return;
        let targetX = 0;
        let targetY = 0;
        if (hovering && pointer) {
          const letter = allLetters[index];
          const scatter = scatterTransforms?.[index];
          // The transform also centers the glyph by half its own dimensions.
          const centerX = scatter?.x ?? 0;
          const centerY = scatter?.y ?? 0;
          const dx = bounds.left + bounds.width * g.homeX + centerX - pointer.x;
          const dy = bounds.top + bounds.height * g.homeY + centerY - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < radius) {
            const t = 1 - distance / radius;
            const weight = t * t * (3 - 2 * t);
            const angle = Math.atan2(dy, dx) + time * 0.00115 + letter.drift * 0.55;
            const orbit = (letter.brand ? 14 : 29) + distance * 0.44 + letter.spread * 7;
            targetX = (Math.cos(angle) * orbit - dx) * weight;
            targetY = (Math.sin(angle) * orbit - dy) * weight;
            moving = true;
          }
        }
        if (!allLetters[index].brand) {
          const overlaps = field!.dataset.phase === "voice" && touchesBrand(
            bounds.width * g.homeX + g.x, bounds.height * g.homeY + g.y, true,
          );
          g.node.style.opacity = overlaps ? "0" : String(allLetters[index].opacity);
        }
        if (!targetX && !targetY && !g.x && !g.y) return;
        g.x += (targetX - g.x) * blend;
        g.y += (targetY - g.y) * blend;
        if (!targetX && !targetY && Math.abs(g.x) + Math.abs(g.y) < 0.15) {
          g.x = g.y = 0;
          g.node.style.removeProperty("translate");
        } else {
          g.node.style.translate = `${g.x.toFixed(2)}px ${g.y.toFixed(2)}px`;
          moving = true;
        }
      });
      if (moving || hovering && scattered) frame = requestAnimationFrame(draw);
      else previousTime = 0;
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      wake();
    }
    function leave() {
      pointer = null;
      wake();
    }

    // Resume hover under a stationary mouse when the click sequence finishes.
    const phases = new MutationObserver(wake);
    phases.observe(field, { attributes: true, attributeFilter: ["data-phase"] });
    field.addEventListener("pointermove", move);
    field.addEventListener("pointerenter", move);
    field.addEventListener("pointerleave", leave);
    field.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    reduced.addEventListener("change", wake);
    return () => {
      mounted = false;
      resize.disconnect();
      phases.disconnect();
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerenter", move);
      field.removeEventListener("pointerleave", leave);
      field.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      reduced.removeEventListener("change", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    if (phase !== "returning") return;
    const field = surface.current;
    const phrase = field?.querySelector<HTMLElement>(".voice-wave__phrase");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!phrase || reduced.matches) return;
    const { width, height } = phrase.getBoundingClientRect();
    const animations = Array.from(phrase.querySelectorAll<HTMLElement>(".voice-wave__letter")).flatMap((node, index) => {
      if (node.hidden) return [];
      const letter = allLetters[index];
      const startX = parseFloat(node.style.getPropertyValue("--scatter-x")) * width / 100;
      const startY = (letter.restY - letter.y) * height;
      const homeX = parseFloat(node.style.getPropertyValue("--home-x")) * width / 100;
      const direction = letter.drift < 0 ? -1 : 1;
      const turns = 1.65 + letter.spread * 0.5;
      // Narrow the orbit at the edges so even the outer glyphs stay in view.
      const roomX = Math.max(0, Math.min(homeX, homeX + startX, width - homeX, width - homeX - startX) - node.offsetWidth / 2);
      const radiusX = Math.min(width * (letter.brand ? 0.045 : 0.065 + letter.spread * 0.035), roomX * 0.8);
      const radiusY = height * (letter.brand ? 0.11 : 0.12 + letter.spread * 0.07);
      const keyframes = returnCurve.map(({ t, remaining, envelope }) => {
        const angle = direction * t * Math.PI * 2 * turns;
        const x = startX * remaining + Math.sin(angle) * radiusX * envelope;
        const y = startY * remaining + Math.cos(angle) * radiusY * envelope;
        const tilt = letter.rotation * 1.5 * remaining + Math.sin(angle) * (letter.brand ? 5 : 12) * envelope;
        return { offset: t, transform: `translate(-50%, -50%) translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) rotate(${tilt.toFixed(3)}deg)` };
      });
      return [node.animate(keyframes, {
        duration: RETURN_DURATION - letter.spread * 360,
        delay: letter.x * 240 + letter.spread * 40,
        easing: "linear",
        fill: "both",
      })];
    });
    const finish = () => { if (reduced.matches) animations.forEach(animation => animation.finish()); };
    reduced.addEventListener("change", finish);
    return () => {
      reduced.removeEventListener("change", finish);
      animations.forEach(animation => animation.cancel());
    };
  }, [phase]);

  useEffect(() => {
    // Let the fall land, then unlock after the last orbit eases to rest.
    if (phase !== "fallen" && phase !== "returning") return;
    const timer = window.setTimeout(
      () => setPhase(phase === "fallen" ? "returning" : "voice"),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : phase === "fallen" ? 1900 : RETURN_DURATION + RETURN_STAGGER + 40,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  function activate(event: MouseEvent<HTMLButtonElement>) {
    if (phase === "scattered") {
      setPhase("fallen");
    } else if (phase === "voice") {
      const field = event.currentTarget.querySelector(".voice-wave__phrase")!.getBoundingClientRect();
      setOrigin({
        aspect: field.width / field.height,
        x: event.detail === 0 ? 0.5 : (event.clientX - field.left) / field.width,
        y: event.detail === 0 ? 0.5 : (event.clientY - field.top) / field.height,
      });
      setPhase("scattered");
    }
  }

  return (
    <button type="button" className="voice-wave" id="voice-wave" ref={surface} data-phase={phase}
      aria-label={phase === "scattered" ? "Drop the scattered letters and Earcut wordmark" : "Scatter the voice waveform and Earcut wordmark"}
      aria-disabled={phase === "fallen" || phase === "returning"}
      onClick={activate}>
      <span className="voice-wave__phrase" aria-hidden="true">
        {allLetters.map((letter, index) => {
          // A pressure wave travels out from the pointer. Nearby letters share
          // a direction, with a little angular drift to loosen the silhouette.
          const dx = (letter.x - origin.x) * origin.aspect;
          const dy = letter.y - origin.y;
          const distance = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx) + letter.drift * 1.45;
          const reach = (0.18 + 0.28 * letter.spread) / (1 + distance * 0.8);
          const travelX = Math.cos(angle) * reach / origin.aspect;
          const travelY = Math.sin(angle) * reach;
          // Ease displacement near the boundary so peaks don't pile up on an edge.
          const roomX = travelX < 0 ? letter.x : 1 - letter.x;
          const roomY = travelY < 0 ? letter.y : 1 - letter.y;
          const offsetX = roomX * Math.tanh(travelX / roomX);
          const offsetY = roomY * Math.tanh(travelY / roomY);
          return (
            <span className={`voice-wave__letter${letter.brand ? " signature-brand-letter" : ""}`} key={index} hidden={placement[index]?.hidden ?? !letter.brand} style={{
              "--home-x": `${(placement[index]?.x ?? letter.x) * 100}%`,
              "--home-y": `${letter.y * 100}%`,
              opacity: letter.opacity,
              "--scatter-x": `${offsetX * 100}cqw`,
              "--scatter-y": `${offsetY * 100}cqh`,
              "--drop-y": `${(letter.restY - letter.y) * 100}cqh`,
              "--angle": `${letter.rotation}deg`,
              "--out-delay": `${Math.min(distance * 95, 160)}ms`,
              "--fall-time": `${380 + (1 - letter.y - offsetY) * 320}ms`,
            } as CSSProperties}>{letter.glyph}</span>
          );
        })}
      </span>
    </button>
  );
}
