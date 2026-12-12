import type React from "react";
import { FooterSignal } from "./FooterSignal";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL ?? "http://localhost:5173";

const steps = [
  { n: "01", title: "Add your song", body: "Upload the file or paste a YouTube or SoundCloud link. Earcut finds the tempo, the beat and the 15 seconds most likely to stop a stranger." },
  { n: "02", title: "Pick a look", body: "Cinematic, hype, dreamy, raw, retro or dark. Or let Earcut read the song and choose the type, the colour grade and the pace for you." },
  { n: "03", title: "Get finished videos", body: "Lyrics on screen, footage cut on the beat, an opening line written to stop the scroll. In English and Romanian." },
  { n: "04", title: "Edit and post", body: "Move the hook, drag the cuts, swap a clip, rewrite a line. Download the MP4s or put them on the calendar." },
];

const looks: { name: string; line: string; bg: string; sample: string; type: React.CSSProperties }[] = [
  { name: "Cinematic", line: "Slow cuts, film grain, an elegant serif", bg: "linear-gradient(160deg,#1b1a17,#5a4a35 55%,#c9a46a)", sample: "out now", type: { fontFamily: "Georgia, serif", fontStyle: "italic" } },
  { name: "Hype", line: "Cuts on every other beat, flashes, huge words", bg: "linear-gradient(160deg,#1a0b2e,#e3236b 55%,#ffcf3a)", sample: "OUT NOW", type: { fontWeight: 900, letterSpacing: "-0.02em" } },
  { name: "Dreamy", line: "Soft glow, lyrics word by word", bg: "linear-gradient(160deg,#2c2440,#b28fd6 55%,#ffd9ec)", sample: "out now", type: { fontFamily: "Georgia, serif", fontStyle: "italic" } },
  { name: "Raw", line: "Phone-shot feel with native captions", bg: "linear-gradient(160deg,#202020,#4f5b4a 55%,#a9b59c)", sample: "out now", type: { fontWeight: 800 } },
  { name: "Retro", line: "Scanlines, marker type, zoom hits", bg: "linear-gradient(160deg,#25122b,#e0673b 55%,#38c9c0)", sample: "Out now!", type: { fontFamily: "'Comic Sans MS', cursive", fontWeight: 700 } },
  { name: "Dark", line: "Black and white, hard flashes, poster type", bg: "linear-gradient(160deg,#050505,#3a3a3a 55%,#bdbdbd)", sample: "OUT NOW", type: { fontWeight: 900 } },
];

const tiles = [
  { fmt: "POV text", hook: "pov: it's 3am and this comes on", g: "from-[#3b2b6b] to-hot" },
  { fmt: "Reply to fan", hook: "replying to @mara: yes, this line", g: "from-[#14304a] to-[#2a7fa8]" },
  { fmt: "Green screen", hook: "story time: why we wrote this", g: "from-[#4a3a10] to-[#e0a21a]" },
  { fmt: "Lyric react", hook: "wait for the second line", g: "from-[#0f3a2c] to-[#1fae7a]" },
  { fmt: "POV text", hook: "the drop at 0:42 >>>", g: "from-[#3b2b6b] to-[#c4407a]" },
  { fmt: "Reply to fan", hook: "you asked for the chorus", g: "from-[#14304a] to-vio" },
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
  return (
    <header className="sticky top-3 z-30 mx-auto max-w-6xl px-4 sm:px-6">
      <div className="relative -mb-3 flex min-h-14 items-center justify-between rounded-2xl bg-[#2b2d29]/95 px-3 shadow-[0_8px_30px_#0005] ring-1 ring-white/10 backdrop-blur-md sm:px-5">
        <a href="/" aria-label="Earcut home" className="grid min-h-11 place-items-center rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-hot">
          <img src="/brand/logo-light.png" alt="Earcut" className="h-9 w-auto" />
        </a>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <a href="#how" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot sm:flex">How it works</a>
          <a href="#looks" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot sm:flex">Looks</a>
          <a href={STUDIO_URL} className="flex min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot">Sign in</a>
          <a href={STUDIO_URL} className="flex min-h-10 items-center rounded-xl bg-hot px-4 text-sm font-semibold text-ink hover:brightness-110 focus-visible:outline-2 focus-visible:outline-paper">Open Studio</a>
        </nav>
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
          <h1 className="rise text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl" style={{ animationDelay: "80ms" }}>
            Your song in.<br />
            Videos people <span className="text-hot">stop for</span> out.
          </h1>
          <p className="rise mt-7 max-w-xl text-lg leading-relaxed text-paper/70" style={{ animationDelay: "160ms" }}>
            Add a song and Earcut makes the short videos: lyrics on screen, footage cut to the beat and an opening line
            written to stop the scroll. Change anything you like, then post to TikTok, Reels and Shorts.
          </p>
          <div className="rise mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "240ms" }}>
            <a href={STUDIO_URL} className="rounded-full bg-hot px-7 py-3.5 font-semibold text-ink shadow-[0_10px_40px_-10px] shadow-hot/70 transition hover:-translate-y-0.5">
              Drop your song →
            </a>
            <a href="#how" className="font-medium text-paper/70 hover:text-paper">See how it works</a>
          </div>
          <p className="mt-6 text-sm text-paper/45">Made for artists and their teams, in English and Romanian.</p>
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
          <h2 className="mt-3 max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">From one song to a feed full of videos.</h2>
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

      {/* Looks */}
      <section id="looks" className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">Looks</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">Six looks, or one picked for your song.</h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-paper/65">Earcut listens to the tempo, the energy and the lyrics, then chooses the type, the colour grade, the cutting pace and the shots to search for.</p>
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3">
          {looks.map((l) => (
            <div key={l.name} className="overflow-hidden rounded-2xl border border-white/10">
              <div className="flex h-36 items-end p-4" style={{ background: l.bg }}><span className="text-3xl leading-none text-white drop-shadow" style={l.type}>{l.sample}</span></div>
              <div className="bg-white/[0.03] p-4"><p className="font-bold">{l.name}</p><p className="mt-1 text-sm text-paper/55">{l.line}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* Edit */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-24 md:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">Edit anything</p>
          <h3 className="mt-3 text-3xl font-black tracking-tight">Your cut, not ours.</h3>
          <p className="mt-4 leading-relaxed text-paper/65">Drag the hook to the part of the song you love. Move a cut, swap a clip, rewrite the opening line. Every change is saved as a new version.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-vio">Ask the agent</p>
          <h3 className="mt-3 text-3xl font-black tracking-tight">Say it in plain words.</h3>
          <p className="mt-4 leading-relaxed text-paper/65">“Make it more cinematic.” “Show the sea.” “Write three Romanian openings for the chorus.” The agent changes the videos for you.</p>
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
            <span>Hooks and plans written with Claude (Anthropic). Sample artist and song are fictional.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
