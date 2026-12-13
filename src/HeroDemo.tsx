import { useId, useRef, useState, type KeyboardEvent } from "react";

// Animated Studio walkthrough for the hero. Every name, brand and number here is fictional demo data.
// Each scene replays its CSS animations on mount (key={step}); the active tab's progress bar ending advances the demo.

const STEPS = [
  { id: "offer", label: "Accept a brand offer" },
  { id: "analyze", label: "Earcut reads the song" },
  { id: "cut", label: "Cuts on the beat" },
  { id: "post", label: "Drafts ready to post" },
] as const;

const STEP_MS = 5600;
const ms = (n: number) => ({ animationDelay: `${n}ms` });

// Deterministic "waveform": louder in the chorus (bars 26-40).
const BARS = Array.from({ length: 64 }, (_, i) => {
  const chorus = i >= 26 && i <= 40 ? 0.35 : 0;
  const v = 0.28 + chorus + 0.3 * Math.abs(Math.sin(i * 1.7)) * Math.abs(Math.cos(i * 0.45));
  return Math.min(1, v);
});

function Rail({ step }: { step: number }) {
  const items = ["Offers", "Songs", "Videos", "Calendar"];
  const active = [0, 1, 2, 3][step];
  return (
    <aside className="hidden w-36 shrink-0 flex-col gap-1 border-r border-white/10 p-3 text-[12px] sm:flex">
      <img src="/brand/logo-light.png" alt="" aria-hidden className="mb-3 h-6 w-auto self-start" />
      {items.map((t, i) => (
        <span key={t} className={`rounded-md px-2 py-1.5 transition-colors duration-500 ${i === active ? "bg-white/10 text-white" : "text-white/45"}`}>{t}</span>
      ))}
      <span className="mt-auto rounded-md bg-white/5 px-2 py-1.5 text-[11px] text-white/50">mara.sings · artist</span>
    </aside>
  );
}

function OfferScene() {
  return (
    <div className="grid h-full gap-4 p-4 sm:p-6 md:grid-cols-[1fr_200px]">
      <div className="d-in flex flex-col rounded-xl border border-white/10 bg-white/[0.04] p-4" style={ms(100)}>
        <div className="flex items-center gap-2 text-[11px] text-white/50">
          <span className="rounded-full bg-[#74A54D]/20 px-2 py-0.5 font-semibold text-[#9fd17a]">Bid for you</span>
          <span>from Fizz &amp; Co</span>
        </div>
        <div className="mt-3 flex gap-4">
          <img src="/hero/fizz.jpg" alt="" aria-hidden className="h-24 w-20 shrink-0 rounded-lg object-cover" />
          <div className="min-w-0">
            <p className="text-lg font-black leading-tight text-white">Sparkling Lime: summer launch</p>
            <p className="mt-1 text-[12px] leading-snug text-white/55">Show the can in the first 3 seconds. Keep it fun and outdoors. CTA: "Find it in stores".</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-[11px]">
          {[["Budget", "€800"], ["Videos", "3"], ["Deadline", "20 Dec"]].map(([k, v], i) => (
            <div key={k} className="d-in rounded-lg bg-white/5 px-2.5 py-2" style={ms(350 + i * 120)}>
              <span className="block text-white/45">{k}</span>
              <span className="block text-sm font-bold text-white">{v}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-4">
          <div className="d-in flex flex-1 items-center justify-between rounded-lg border border-white/15 px-3 py-2 text-[12px] text-white/80" style={ms(700)}>
            <span><span className="text-white/45">Song · </span>Paper Moon</span><span className="text-white/40">▾</span>
          </div>
          <div className="relative">
            <span className="d-accept relative grid place-items-center overflow-hidden rounded-lg bg-[#74A54D] px-4 py-2 text-[12px] font-bold text-[#1a1a1a]">
              <span className="d-accept-a">Accept bid</span>
              <span className="d-accept-b absolute inset-0 grid place-items-center">Accepted ✓</span>
            </span>
            <svg className="d-cursor pointer-events-none absolute left-1/2 top-1/2 size-5 drop-shadow" viewBox="0 0 24 24" aria-hidden><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          </div>
        </div>
      </div>
      <div className="hidden flex-col gap-2 md:flex">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">Open offers</p>
        {[["Velour", "Glow lipstick", "€1,200"], ["Lumen", "Lumen X phone", "€650"], ["Nordwind", "Rain jacket", "€500"]].map(([b, p, v], i) => (
          <div key={b} className="d-in rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px]" style={ms(250 + i * 120)}>
            <span className="block font-bold text-white/85">{b}</span>
            <span className="flex justify-between text-white/45"><span>{p}</span><span>{v}</span></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyzeScene() {
  const lines = [["0:42", "paper moon over the city"], ["0:46", "you said we'd never fall"], ["0:50", "hold me like the summer"], ["0:54", "hold me through it all"]];
  return (
    <div className="flex h-full flex-col gap-4 p-4 sm:p-6">
      <div className="d-in flex items-center justify-between" style={ms(0)}>
        <div>
          <p className="text-lg font-black text-white">Paper Moon</p>
          <p className="text-[11px] text-white/45">mara.sings · 3:12</p>
        </div>
        <div className="flex gap-2 text-[11px]">
          <span className="d-in rounded-full bg-white/10 px-2.5 py-1 text-white/80" style={ms(1500)}>104 BPM</span>
          <span className="d-in rounded-full bg-white/10 px-2.5 py-1 text-white/80" style={ms(1700)}>4/4 · 82 bars</span>
        </div>
      </div>

      <div className="relative h-28 rounded-xl border border-white/10 bg-black/30 px-2 sm:h-32">
        <div className="d-hook absolute inset-y-1 rounded-lg border border-[#74A54D] bg-[#74A54D]/15" style={{ left: "40%", width: "24%" }}>
          <span className="absolute -top-px left-1.5 -translate-y-full rounded-t bg-[#74A54D] px-1.5 text-[10px] font-bold text-[#1a1a1a]">Strongest part · 0:42–0:57</span>
        </div>
        <div className="absolute inset-x-2 inset-y-3 flex items-center gap-[2px]">
          {BARS.map((h, i) => (
            <span key={i} className="d-bar flex-1 rounded-full bg-white/60" style={{ height: `${h * 100}%`, animationDelay: `${i * 14}ms` }} />
          ))}
        </div>
        <div className="d-grid absolute inset-x-2 bottom-1 flex justify-between" aria-hidden>
          {Array.from({ length: 33 }, (_, i) => <span key={i} className={`w-px ${i % 4 === 0 ? "h-2 bg-white/50" : "h-1 bg-white/25"}`} />)}
        </div>
      </div>

      <div className="grid flex-1 gap-1.5 text-[12px]">
        {lines.map(([t, l], i) => (
          <div key={t} className="d-in flex items-center gap-3 rounded-lg bg-white/[0.03] px-3 py-1.5" style={ms(2300 + i * 260)}>
            <span className="font-mono text-[10px] text-[#9fd17a]">{t}</span>
            <span className="text-white/80">{l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CutScene() {
  const clips = [
    { img: "/hero/fizz.jpg", w: 22, label: "Product · can" },
    { img: "/hero/crowd.jpg", w: 26, label: "AI shot · rooftop" },
    { img: "/hero/fireworks.jpg", w: 18, label: "AI shot · city lights" },
    { img: "/hero/dancer.jpg", w: 34, label: "Your clip · stage" },
  ];
  return (
    <div className="grid h-full gap-4 p-4 sm:p-6 md:grid-cols-[1fr_150px]">
      <div className="flex min-w-0 flex-col gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/40">Sequence · 15 s · cuts on bars</p>
        <div className="relative rounded-xl border border-white/10 bg-black/30 p-2">
          <div className="flex h-16 gap-1 sm:h-20">
            {clips.map((c, i) => (
              <div key={c.label} className="d-clip relative overflow-hidden rounded-md" style={{ width: `${c.w}%`, animationDelay: `${300 + i * 577}ms` }}>
                <img src={c.img} alt="" aria-hidden className="h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-1 text-[9px] text-white/85">{c.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex h-6 items-end gap-[3px]" aria-hidden>
            {BARS.slice(24, 56).map((h, i) => <span key={i} className="flex-1 rounded-[1px] bg-[#74A54D]/60" style={{ height: `${h * 100}%` }} />)}
          </div>
          <span className="d-playhead absolute inset-y-1 w-0.5 rounded bg-white shadow-[0_0_8px_#fff]" style={{ left: "0.5rem" }} />
        </div>

        <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-white/40">Openings</p>
        <div className="grid gap-1.5 text-[12px]">
          {[["EN", "summer tastes like this"], ["RO", "așa are gust vara"], ["EN", "wait for the chorus 🍋"]].map(([lang, t], i) => (
            <div key={t} className="d-in flex items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-1.5" style={ms(2700 + i * 300)}>
              <span className="rounded bg-white/10 px-1.5 font-mono text-[10px] text-white/60">{lang}</span>
              <span className="d-type overflow-hidden whitespace-nowrap text-white/85" style={ms(2800 + i * 300)}>{t}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="hidden flex-col gap-2 text-[11px] md:flex">
        <p className="font-semibold uppercase tracking-wider text-white/40">Vibe</p>
        {["cinematic", "hype", "dreamy", "raw"].map((v, i) => (
          <span key={v} className={`d-in rounded-lg px-3 py-1.5 capitalize ${i === 1 ? "bg-[#74A54D] font-bold text-[#1a1a1a]" : "bg-white/5 text-white/60"}`} style={ms(200 + i * 100)}>{v}</span>
        ))}
        <div className="d-in mt-auto rounded-lg border border-white/10 p-2 text-white/60" style={ms(1800)}>
          <span className="block text-white/40">Agent</span>“Show the can sooner”
        </div>
      </div>
    </div>
  );
}

function Draft({ poster, video, hook, delay }: { poster: string; video?: string; hook: string; delay: number }) {
  return (
    <div className="d-pop relative aspect-[9/16] w-full overflow-hidden rounded-xl border border-white/10 bg-black" style={ms(delay)}>
      {video
        ? <video src={video} poster={poster} autoPlay muted loop playsInline preload="none" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        : <img src={poster} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70" />
      <span className="absolute left-1.5 top-1.5 rounded-full bg-[#36271f]/85 px-1.5 text-[7px] text-[#f4dfc8]">AI-generated</span>
      <p className="absolute inset-x-2 top-[24%] text-center text-[11px] font-extrabold leading-tight text-white drop-shadow sm:text-[13px]">{hook}</p>
      <div className="absolute inset-x-2 top-[54%] rounded bg-white/95 px-1.5 py-0.5 text-black">
        <span className="block text-[6px] font-bold uppercase tracking-wider text-black/50">Fizz &amp; Co</span>
        <span className="block truncate text-[9px] font-bold">Sparkling Lime</span>
      </div>
      <div className="absolute inset-x-2 bottom-2 text-white">
        <p className="text-[9px] font-bold">@mara.sings</p>
        <p className="text-[7px] text-white/80">Paid partnership</p>
      </div>
    </div>
  );
}

function PostScene() {
  return (
    <div className="grid h-full gap-4 p-4 sm:p-6 md:grid-cols-[1fr_170px]">
      <div className="mx-auto grid w-full max-w-[500px] grid-cols-3 items-start gap-3 self-center">
        <Draft poster="/hero/fizz.jpg" hook="summer tastes like this" delay={100} />
        <Draft poster="/hero/crowd.jpg" video="/hero/crowd.mp4" hook="așa are gust vara" delay={260} />
        <Draft poster="/hero/fireworks.jpg" hook="wait for the chorus 🍋" delay={420} />
      </div>
      <div className="flex flex-col gap-2 text-[11px]">
        <p className="font-semibold uppercase tracking-wider text-white/40">Schedule</p>
        {[["Sat 14 Dec", "TikTok · 19:00"], ["Mon 16 Dec", "Reels · 18:30"], ["Wed 18 Dec", "Shorts · 20:00"]].map(([d, p], i) => (
          <div key={d} className="d-in flex items-center gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5" style={ms(900 + i * 220)}>
            <span className="size-1.5 rounded-full bg-[#74A54D]" />
            <span><span className="block font-bold text-white/85">{d}</span><span className="text-white/45">{p}</span></span>
          </div>
        ))}
        <span className="d-in mt-auto rounded-lg bg-[#74A54D] px-3 py-2 text-center font-bold text-[#1a1a1a]" style={ms(1800)}>Download pack · 3 MP4</span>
        <span className="d-in text-center text-white/40" style={ms(2000)}>You post from your own account</span>
      </div>
    </div>
  );
}

const SCENES = [OfferScene, AnalyzeScene, CutScene, PostScene];

export default function HeroDemo() {
  const [step, setStep] = useState(0);
  const [focused, setFocused] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const panelId = `${id}-panel`;
  const Scene = SCENES[step];
  const next = () => setStep((s) => (s + 1) % STEPS.length);

  function navigateTabs(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let destination: number;
    switch (event.key) {
      case "ArrowRight": destination = (index + 1) % STEPS.length; break;
      case "ArrowLeft": destination = (index + STEPS.length - 1) % STEPS.length; break;
      case "Home": destination = 0; break;
      case "End": destination = STEPS.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setStep(destination);
    tabs.current[destination]?.focus();
  }

  return (
    <div
      className="demo-app rise relative mx-auto w-full max-w-5xl"
      style={ms(320)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="absolute -inset-x-10 -inset-y-6 -z-10 rounded-[3rem] bg-[#74A54D]/15 blur-3xl" aria-hidden />

      {/* step tabs */}
      <div role="tablist" aria-label="How Earcut works" className="mb-3 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            ref={(node) => { tabs.current[i] = node; }}
            id={`${id}-tab-${s.id}`}
            role="tab"
            aria-selected={i === step}
            aria-controls={panelId}
            tabIndex={i === step ? 0 : -1}
            onKeyDown={(event) => navigateTabs(event, i)}
            onClick={() => setStep(i)}
            className={`group min-h-11 text-left text-[11px] font-semibold transition-colors sm:text-[13px] ${i === step ? "text-white" : "text-white/45 hover:text-white/75"}`}
          >
            <span className="relative mb-2 block h-0.5 overflow-hidden rounded-full bg-white/15">
              {i < step && <span className="absolute inset-0 bg-[#74A54D]" />}
              {i === step && (
                <span
                  key={step}
                  className="d-progress absolute inset-y-0 left-0 bg-[#74A54D]"
                  style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: focused ? "paused" : "running" }}
                  onAnimationEnd={next}
                />
              )}
            </span>
            <span className="font-mono text-white/35">0{i + 1}</span> <span className="hidden sm:inline">{s.label}</span>
          </button>
        ))}
      </div>

      {/* app window */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#1b1c1a] shadow-[0_40px_120px_-30px_#000]">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" />
          <span className="mx-auto rounded-md bg-white/5 px-3 py-0.5 font-mono text-[11px] text-white/40">app.earcut.com</span>
        </div>
        <div className="flex h-[400px]">
          <Rail step={step} />
          <div key={step} id={panelId} role="tabpanel" aria-labelledby={`${id}-tab-${STEPS[step].id}`} tabIndex={0} className="min-w-0 flex-1" aria-live="polite">
            <Scene />
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-white/35">Demo with fictional artists and brands.</p>
    </div>
  );
}
