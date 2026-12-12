import { useEffect, useRef } from "react";
import { FooterSignal } from "./FooterSignal";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL ?? "http://localhost:5173";

const steps = [
  { n: "01", title: "Upload one MP3", body: "Drop your song. Earcut finds the tempo, the beat grid and the 15 seconds most likely to hook a stranger." },
  { n: "02", title: "AI writes the hooks", body: "Claude writes opening lines that sound like a real person posted them — each with a different angle and a reason why it should stop the scroll." },
  { n: "03", title: "Pick your markets", body: "Romania, Spain, Turkey, Brazil… Hooks and captions are written natively for each audience — adapted, not translated." },
  { n: "04", title: "Get the release week", body: "A Release Pack per market, cut to the beat, laid out as a day-by-day posting plan from teaser to drop to momentum." },
];

const tiles = [
  { fmt: "POV text", hook: "pov: it's 3am and this comes on", g: "from-[#3b2b6b] to-hot" },
  { fmt: "Reply to fan", hook: "replying to @mara: yes, this line", g: "from-[#14304a] to-[#2a7fa8]" },
  { fmt: "Green screen", hook: "story time: why we wrote this", g: "from-[#4a3a10] to-[#e0a21a]" },
  { fmt: "Lyric react", hook: "wait for the second line", g: "from-[#0f3a2c] to-[#1fae7a]" },
  { fmt: "POV text", hook: "the drop at 0:42 >>>", g: "from-[#3b2b6b] to-[#c4407a]" },
  { fmt: "Reply to fan", hook: "you asked for the chorus", g: "from-[#14304a] to-vio" },
];

const markets = [
  { code: "RO", name: "Romania", hook: "POV: e 2 noaptea și nu vrei să ajungi acasă", note: "Gen-Z Romanian, Bucharest evening peaks" },
  { code: "ES", name: "Spain", hook: "POV: son las 3 de la mañana y no quieres volver a casa", note: "Late-night Spanish timing, local slang" },
  { code: "TR", name: "Turkey", hook: "POV: gece 2, sahil yolu boş, kafanı dağıtman lazım", note: "Istanbul night-drive culture" },
];

const week = [
  { day: "D−3", time: "20:30", fmt: "POV text", hook: "it's 2am and you don't want to go home", goal: "Tease the mood" },
  { day: "D−1", time: "21:00", fmt: "Green screen", hook: "this song sounds like a night drive", goal: "Build anticipation" },
  { day: "Drop", time: "18:00", fmt: "Lyric react", hook: "“We drive till the city forgets our names”", goal: "Peak on the hook line" },
  { day: "Drop", time: "21:30", fmt: "POV text", hook: "you pressed play and you're in your own music video", goal: "Second evening push" },
  { day: "D+2", time: "19:30", fmt: "Reply to fan", hook: "replying to @andreea: “what's this song?”", goal: "Turn views into streams" },
  { day: "D+4", time: "20:00", fmt: "Lyric react", hook: "show me your city on this line", goal: "Spark fan videos" },
  { day: "D+6", time: "21:00", fmt: "Green screen", hook: "how this became my song of the week", goal: "Keep momentum" },
];

function Wave({ className = "" }: { className?: string }) {
  const h = [30, 55, 80, 45, 95, 60, 35, 70, 100, 50, 75, 40, 85, 55, 30, 65, 90, 45];
  return (
    <div className={`wave flex items-end gap-[3px] ${className}`} aria-hidden>
      {h.map((v, i) => (
        <span key={i} className="w-[4px] rounded-full bg-hot" style={{ height: `${v}%`, animationDelay: `${i * 70}ms` }} />
      ))}
    </div>
  );
}

function Phone({ fmt, hook, g, delay }: { fmt: string; hook: string; g: string; delay: number }) {
  return (
    <div className="rise relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b shadow-2xl" style={{ animationDelay: `${delay}ms` }}>
      <div className={`absolute inset-0 bg-gradient-to-b ${g}`} />
      <div className="absolute inset-x-3 top-3 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-white/80">
        <span className="truncate pr-2">{fmt}</span>
        <span className="shrink-0 whitespace-nowrap rounded-full bg-black/35 px-1.5 py-0.5 normal-case tracking-normal">AI</span>
      </div>
      <p className="absolute inset-x-3 top-1/3 text-center text-sm font-extrabold leading-tight text-white drop-shadow sm:text-base">{hook}</p>
      <div className="absolute inset-x-3 bottom-3"><Wave className="h-5 opacity-80" /></div>
    </div>
  );
}

function SiteNav() {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function dismiss(event: PointerEvent) {
      const current = menu.current;
      if (current?.open && event.target instanceof Node && !current.contains(event.target)) current.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);

  const close = () => { if (menu.current) menu.current.open = false; };
  return (
    <header className="sticky top-3 z-30 mx-auto max-w-6xl px-4 sm:px-6">
      <div className="relative -mb-3 flex min-h-14 items-center justify-between rounded-2xl bg-[#2b2d29]/95 px-3 shadow-[0_8px_30px_#0005] ring-1 ring-white/10 backdrop-blur-md sm:px-5">
        <a href="/" aria-label="Earcut home" className="grid min-h-11 place-items-center rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-hot">
          <img src="/brand/logo-light.png" alt="Earcut" className="h-9 w-auto" />
        </a>
        <details ref={menu} className="group" onKeyDown={(event) => {
          if (event.key === "Escape" && menu.current?.open) {
            close();
            menu.current.querySelector("summary")?.focus();
          }
        }}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg px-3 text-sm font-medium text-paper focus-visible:outline-2 focus-visible:outline-hot [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Menu</span><span className="hidden group-open:inline">Close</span>
            <span aria-hidden="true" className="grid gap-1"><span className="h-px w-3.5 bg-current transition-transform group-open:translate-y-[2.5px] group-open:rotate-45 motion-reduce:transition-none" /><span className="h-px w-3.5 bg-current transition-transform group-open:-translate-y-[2.5px] group-open:-rotate-45 motion-reduce:transition-none" /></span>
          </summary>
          <nav aria-label="Main" className="absolute inset-x-0 top-[calc(100%+0.5rem)] grid gap-1 rounded-2xl bg-[#292c27] p-2 shadow-2xl ring-1 ring-white/10 sm:inset-x-auto sm:right-0 sm:w-64">
            <a href="#how" onClick={close} className="flex min-h-11 items-center rounded-xl px-3 text-sm text-paper/85 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-hot">How it works</a>
            <a href="#honest" onClick={close} className="flex min-h-11 items-center rounded-xl px-3 text-sm text-paper/85 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-hot">Honest labels</a>
            <a href={STUDIO_URL} onClick={close} className="flex min-h-11 items-center justify-between rounded-xl bg-hot px-3 text-sm font-semibold text-ink hover:brightness-110 focus-visible:outline-2 focus-visible:outline-paper">Open Studio <span aria-hidden="true">↗</span></a>
          </nav>
        </details>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <SiteNav />

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-16 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div>
          <p className="rise mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs font-medium text-paper/70">
            <span className="h-1.5 w-1.5 rounded-full bg-hot" /> For artists and labels
          </p>
          <h1 className="rise text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl" style={{ animationDelay: "80ms" }}>
            One MP3 in.<br />
            A week of <span className="text-hot">UGC videos</span> out.
          </h1>
          <p className="rise mt-7 max-w-xl text-lg leading-relaxed text-paper/70" style={{ animationDelay: "160ms" }}>
            Earcut turns one MP3 into ready-to-post UGC videos. Upload your song, and AI finds the hook, writes the opening lines and
            cuts the videos to the beat — so your idea becomes a week of TikToks in minutes, in every market you release in.
          </p>
          <div className="rise mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "240ms" }}>
            <a href={STUDIO_URL} className="rounded-full bg-hot px-7 py-3.5 font-semibold text-ink shadow-[0_10px_40px_-10px] shadow-hot/70 transition hover:-translate-y-0.5">
              Drop your song →
            </a>
            <a href="#how" className="font-medium text-paper/70 hover:text-paper">See how it works</a>
          </div>
          <p className="mt-6 text-sm text-paper/45">For labels, artists and creators · 10 markets · TikTok, Reels & Shorts</p>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {tiles.map((t, i) => (
            <div key={i} className={i % 3 === 1 ? "translate-y-8" : ""}>
              <Phone {...t} delay={300 + i * 90} />
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-white/10 bg-paper text-ink">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">How it works</p>
          <h2 className="mt-3 max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">From one song to a whole release week.</h2>
          <div className="mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="border-t-2 border-ink pt-6">
                <span className="font-mono text-sm text-ink/50">{s.n}</span>
                <h3 className="mt-2 text-2xl font-extrabold">{s.title}</h3>
                <p className="mt-3 leading-relaxed text-ink/70">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Every market */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">Every market at once</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">One song. Ten markets. Hooks that sound local.</h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/65">Releasing in more than one country? Earcut writes each market's hooks in its own language and slang, and keeps the original lyric where fans would quote it.</p>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {markets.map((m) => (
            <div key={m.code} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-center justify-between text-sm"><span className="font-bold">{m.name}</span><span className="font-mono text-paper/40">{m.code}</span></div>
              <p className="mt-4 text-xl font-extrabold leading-snug">“{m.hook}”</p>
              <p className="mt-3 text-sm text-paper/50">{m.note}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-paper/60">
          {["RO", "ES", "LATAM", "BR", "TR", "PL", "DE", "FR", "IT", "US/UK"].map((c) => <span key={c} className="rounded-full border border-white/15 px-3 py-1">{c}</span>)}
        </div>
      </section>

      {/* Release week */}
      <section className="border-y border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-vio">Release-week calendar</p>
          <h2 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">Not just videos. A plan for the whole week.</h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/65">Every post gets a day, a local time and a job: tease before the drop, peak on release day, keep the momentum after.</p>
          <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {week.map((p) => (
              <div key={p.day + p.time} className={`rounded-2xl border p-4 ${p.day === "Drop" ? "border-hot bg-hot/10" : "border-white/10 bg-ink"}`}>
                <div className="flex items-baseline justify-between"><span className="text-sm font-black">{p.day}</span><span className="font-mono text-xs text-paper/45">{p.time}</span></div>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-paper/45">{p.fmt}</p>
                <p className="mt-1 text-sm font-bold leading-snug">{p.hook}</p>
                <p className="mt-3 text-xs text-paper/50">{p.goal}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Swap + creators */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-24 md:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">Swap hook</p>
          <h3 className="mt-3 text-3xl font-black tracking-tight">Test a new opening in seconds.</h3>
          <p className="mt-4 leading-relaxed text-paper/65">Only the first seconds re-render, so trying a new hook is instant. Keep the winners, drop the rest.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-vio">Real creators</p>
          <h3 className="mt-3 text-3xl font-black tracking-tight">Send the best format to a human.</h3>
          <p className="mt-4 leading-relaxed text-paper/65">Brief verified creators with the format that's already working. Their videos carry a source-reviewed badge.</p>
        </div>
      </section>

      {/* Honest labels */}
      <section id="honest" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-3xl bg-gradient-to-br from-vio/25 to-hot/20 p-10 sm:p-14">
          <h2 className="max-w-3xl text-3xl font-black tracking-tight sm:text-4xl">Every video says how it was made.</h2>
          <div className="mt-8 flex flex-wrap gap-3 text-sm font-semibold">
            <span className="rounded-full bg-ink/60 px-4 py-2">AI-assisted</span>
            <span className="rounded-full bg-ink/60 px-4 py-2">Human-filmed · source reviewed</span>
            <span className="rounded-full bg-ink/60 px-4 py-2">Mixed</span>
          </div>
          <p className="mt-6 max-w-2xl leading-relaxed text-paper/75">No fake faces, no fake voices. AI videos use the artist's own official assets, and every export carries its label.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-28 text-center">
        <h2 className="text-4xl font-black tracking-tight sm:text-6xl">Your next release deserves<br />more than one video.</h2>
        <a href={STUDIO_URL} className="mt-10 inline-block rounded-full bg-hot px-8 py-4 text-lg font-semibold text-ink transition hover:-translate-y-0.5">Drop your song →</a>
      </section>

      <footer className="bg-[#151714]">
        <div className="mx-auto max-w-6xl px-6 pt-12 pb-7 sm:pt-16">
          <div className="grid items-center gap-8 pb-9 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] md:gap-14">
            <FooterSignal />
            <div className="space-y-5">
              <a href="/" aria-label="Earcut home" className="inline-block rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-hot"><img src="/brand/logo.png" alt="Earcut" className="h-12 w-auto" /></a>
              <nav aria-label="Footer" className="grid max-w-sm grid-cols-2 gap-x-4 text-sm text-paper/75">
                <a href={STUDIO_URL} className="flex min-h-11 items-center gap-2 rounded hover:text-paper focus-visible:outline-2 focus-visible:outline-hot">Open Studio <span aria-hidden="true">↗</span></a>
                <a href="#how" className="flex min-h-11 items-center rounded hover:text-paper focus-visible:outline-2 focus-visible:outline-hot">How it works</a>
                <a href="/privacy" className="flex min-h-11 items-center rounded hover:text-paper focus-visible:outline-2 focus-visible:outline-hot">Privacy</a>
                <a href="/terms" className="flex min-h-11 items-center rounded hover:text-paper focus-visible:outline-2 focus-visible:outline-hot">Terms</a>
              </nav>
            </div>
          </div>
          <div className="flex flex-col gap-2 pt-6 text-sm text-paper/60 sm:flex-row sm:justify-between">
            <span className="shrink-0">© 2026 Earcut</span>
            <span>Hooks and plans written with Claude (Anthropic). Sample artist and song are fictional. AI content is labelled.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
