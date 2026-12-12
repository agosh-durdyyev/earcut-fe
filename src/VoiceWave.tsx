import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

// Half-heights trace one phrase, with quiet gaps between its syllables.
const peaks = [
  1, 1, 2, 3, 5, 3, 2, 1, 2, 4, 6, 4, 3, 6, 8, 7, 4, 3, 2,
  3, 6, 8, 10, 9, 6, 7, 4, 3, 2, 1, 1, 2, 3, 5, 7, 6, 4,
  3, 5, 4, 3, 2, 1, 2, 3, 2, 1, 0,
];
const alphabet = "EARCUT01+/×#MSNZKF";
const columns = peaks.map((peak, i) => {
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
  };
}));

export default function VoiceWave() {
  const [phase, setPhase] = useState<Phase>("voice");
  const [origin, setOrigin] = useState({ x: 0.5, y: 0.5, aspect: 2.2 });
  const ring = useRef<HTMLSpanElement>(null);

  const surface = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const field = surface.current;
    const cursor = ring.current;
    const phrase = field?.querySelector<HTMLElement>(".voice-wave__phrase");
    if (!field || !cursor || !phrase) return;

    const glyphs = Array.from(phrase.querySelectorAll<HTMLElement>(".voice-wave__letter"),
      node => ({ node, x: 0, y: 0 }));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let previousTime = 0;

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
        let targetX = 0;
        let targetY = 0;
        if (hovering && pointer) {
          const letter = letters[index];
          const scatter = scatterTransforms?.[index];
          // The transform also centers the glyph by half its own dimensions.
          const centerX = scatter?.x ?? 0;
          const centerY = scatter?.y ?? 0;
          const dx = bounds.left + bounds.width * letter.x + centerX - pointer.x;
          const dy = bounds.top + bounds.height * letter.y + centerY - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < radius) {
            const t = 1 - distance / radius;
            const weight = t * t * (3 - 2 * t);
            const angle = Math.atan2(dy, dx) + time * 0.00115 + letter.drift * 0.55;
            const orbit = 29 + distance * 0.44 + letter.spread * 7;
            targetX = (Math.cos(angle) * orbit - dx) * weight;
            targetY = (Math.sin(angle) * orbit - dy) * weight;
            moving = true;
          }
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
      cursor!.style.translate = `${event.offsetX}px ${event.offsetY}px`;
      cursor!.hidden = false;
      wake();
    }
    function leave() {
      pointer = null;
      cursor!.hidden = true;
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

  useEffect(() => {
    // Hold the landed letters for 1.2s. Unlock after the last return ripple settles.
    if (phase !== "fallen" && phase !== "returning") return;
    const timer = window.setTimeout(
      () => setPhase(phase === "fallen" ? "returning" : "voice"),
      phase === "fallen" ? 1900 : 1440,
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
      aria-label={phase === "scattered" ? "Drop the scattered letters" : "Scatter the voice waveform"}
      aria-disabled={phase === "fallen" || phase === "returning"}
      onClick={activate}>
      <span className="voice-wave__phrase" aria-hidden="true">
        {letters.map((letter, index) => {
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
            <span className="voice-wave__letter" key={index} style={{
              "--home-x": `${letter.x * 100}%`,
              "--home-y": `${letter.y * 100}%`,
              opacity: letter.opacity,
              "--scatter-x": `${offsetX * 100}cqw`,
              "--scatter-y": `${offsetY * 25}em`,
              "--drop-y": `${(letter.restY - letter.y) * 25}em`,
              "--angle": `${letter.rotation}deg`,
              "--out-delay": `${Math.min(distance * 95, 160)}ms`,
              "--return-delay": `${letter.x * 240 + letter.spread * 40}ms`,
              "--fall-time": `${380 + (1 - letter.y - offsetY) * 320}ms`,
            } as CSSProperties}>{letter.glyph}</span>
          );
        })}
      </span>
      <span className="voice-wave__cursor" ref={ring} hidden aria-hidden="true" />
    </button>
  );
}
