import type React from "react";
import VoiceWave from "./VoiceWave";
import LiquidPointer from "./LiquidPointer";
import cinematic from "./assets/looks/cinematic.webp";
import dark from "./assets/looks/dark.webp";
import dreamy from "./assets/looks/dreamy.webp";
import hype from "./assets/looks/hype.webp";
import raw from "./assets/looks/raw.webp";
import retro from "./assets/looks/retro.webp";

import { ThemeToggle } from "./ThemeToggle";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL ?? "http://localhost:5173";

const steps = [
  { n: "01", title: "Add your song", body: "Upload the audio or the music video, or paste a SoundCloud link. Earcut reads the tempo and beat and picks a section to cut around." },
  { n: "02", title: "Pick a look", body: "Cinematic, hype, dreamy, raw, retro or dark. Or let Earcut read the song and choose the type, the colour grade and the pace for you." },
  { n: "03", title: "Get video drafts", body: "Review short videos with on-screen lyrics, footage cut to the beat, and opening lines you can rewrite." },
  { n: "04", title: "Edit and post", body: "Move the hook, drag the cuts, swap a clip, rewrite a line. Download the MP4s or put them on the calendar." },
];

const looks: { name: string; line: string; image: string; position?: string; sample: string; type: React.CSSProperties }[] = [
  { name: "Cinematic", line: "Slow cuts, film grain, an elegant serif", image: cinematic, sample: "out now", type: { fontFamily: "Georgia, serif", fontStyle: "italic" } },
  { name: "Hype", line: "Cuts on every other beat, flashes, huge words", image: hype, sample: "OUT NOW", type: { fontWeight: 900, letterSpacing: "-0.02em" } },
  { name: "Dreamy", line: "Soft glow, lyrics word by word", image: dreamy, position: "center 40%", sample: "out now", type: { fontFamily: "Georgia, serif", fontStyle: "italic" } },
  { name: "Raw", line: "Phone-shot feel with native captions", image: raw, position: "25% center", sample: "out now", type: { fontWeight: 800 } },
  { name: "Retro", line: "Scanlines, marker type, zoom hits", image: retro, position: "center 43%", sample: "Out now!", type: { fontFamily: "'Comic Sans MS', cursive", fontWeight: 700 } },
  { name: "Dark", line: "Black and white, hard flashes, poster type", image: dark, sample: "OUT NOW", type: { fontWeight: 900 } },
];

// Hero reels: each one shows a different look (type, grade, motion). Artists are fictional.
type Tile = { look: string; hook: string; lyric: string; user: string; song: string; c1: string; c2: string; c3: string; font: React.CSSProperties; reply?: string; bw?: boolean; box?: boolean };
const tiles: Tile[] = [
  { look: "Cinematic", hook: "pov: it's 3am and this comes on", lyric: "headlights on the empty road", user: "neonharbor", song: "Lights Out", c1: "#1b1a17", c2: "#c9a46a", c3: "#5a4a35", font: { fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: "italic", fontWeight: 400 } },
  { look: "Raw", hook: "yes, it's out. start at the bridge", lyric: "say it like you mean it", user: "mara.sings", song: "Paper Moon", c1: "#14304a", c2: "#2a7fa8", c3: "#0d1b26", font: { fontWeight: 800 }, reply: "song name pls 😭", box: true },
  { look: "Hype", hook: "THE DROP AT 0:42", lyric: "WE DON'T SLOW DOWN", user: "vlad.wav", song: "Overdrive", c1: "#1a0b2e", c2: "#e3236b", c3: "#ffcf3a", font: { fontFamily: "'Anton', Impact, sans-serif", letterSpacing: "0.01em", fontWeight: 400 } },
  { look: "Dreamy", hook: "this one feels like summer ending", lyric: "stay a little longer", user: "lunaria", song: "Golden Hour", c1: "#2c2440", c2: "#b28fd6", c3: "#ffd9ec", font: { fontFamily: "'Instrument Serif', Georgia, serif", fontStyle: "italic", fontWeight: 400 } },
  { look: "Retro", hook: "Wait for the second line!", lyric: "dancing in the kitchen", user: "the.fizz", song: "Soda Pop", c1: "#25122b", c2: "#e0673b", c3: "#38c9c0", font: { fontFamily: "'Permanent Marker', cursive", fontWeight: 400 } },
  { look: "Dark", hook: "YOU ASKED FOR THE CHORUS", lyric: "NOTHING LEFT TO LOSE", user: "noir.collective", song: "Static", c1: "#050505", c2: "#7a7a7a", c3: "#1c1c1c", font: { fontFamily: "'Anton', Impact, sans-serif", letterSpacing: "0.02em", fontWeight: 400 }, bw: true },
];


function Phone({ t, delay }: { t: Tile; delay: number }) {
  const d = `${(delay % 7) * 0.37}s`;
  return (
    <div className="rise reel relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl" style={{ animationDelay: `${delay}ms`, filter: t.bw ? "grayscale(1) contrast(1.2)" : undefined }}>
      {/* the "footage": drifting light over a graded base, slow push-in */}
      <div className="reel-scene absolute -inset-6" style={{ animationDelay: `-${d}`, background: `radial-gradient(circle at 30% 30%, ${t.c2}cc, transparent 45%), radial-gradient(circle at 75% 70%, ${t.c3}bb, transparent 50%), linear-gradient(160deg, ${t.c1}, ${t.c3})` }} />
      <div className="reel-light absolute inset-0" style={{ animationDelay: `-${d}` }} />
      <div className="reel-grain absolute inset-0" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.6)_100%)]" />

      <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between text-[9px] font-semibold text-white/85">
        <span className="rounded-full bg-black/40 px-1.5 py-0.5 uppercase tracking-wider">{t.look}</span>
        <span className="rounded-full bg-black/40 px-1.5 py-0.5">AI</span>
      </div>

      {t.reply && (
        <div className="absolute left-2.5 right-6 top-9 flex items-center gap-1.5 rounded-lg bg-white px-2 py-1.5 text-black shadow-lg">
          <span className="size-4 shrink-0 rounded-full bg-gradient-to-br from-hot to-[#3f7f8f]" />
          <span className="min-w-0 leading-tight"><span className="block text-[7px] text-black/50">Reply to @late.drives</span><span className="block truncate text-[10px] font-bold">{t.reply}</span></span>
        </div>
      )}

      <p className={`absolute left-3 right-7 text-center leading-[1.05] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] ${t.reply ? "top-[34%]" : "top-[22%]"} ${t.box ? "" : "text-[15px] sm:text-[17px]"}`} style={t.font}>
        {t.box ? <span className="box-decoration-clone rounded-md bg-white px-1.5 py-0.5 text-[12px] font-extrabold leading-[1.7] text-black sm:text-[13px]">{t.hook}</span> : t.hook}
      </p>

      <p className={`reel-lyric absolute left-3 right-8 ${t.reply ? "top-[66%]" : "top-[58%]"} text-center text-[13px] leading-tight sm:text-[15px]`} style={{ ...t.font, animationDelay: `-${d}` }}>{t.lyric}</p>

      <div className="absolute bottom-10 right-1.5 flex flex-col items-center gap-2 text-white/90" aria-hidden>
        {[0, 1, 2].map((k) => <span key={k} className="grid size-5 place-items-center rounded-full bg-black/30"><span className="size-2 rounded-full bg-white/85" /></span>)}
      </div>
      <div className="absolute bottom-3.5 left-2.5 right-8 text-white">
        <p className="truncate text-[10px] font-bold">@{t.user}</p>
        <p className="mt-0.5 flex items-center gap-1 truncate text-[9px] text-white/75"><span className="reel-disc inline-block size-2.5 rounded-full border border-white/70" />{t.song}</p>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20"><div className="reel-progress h-full bg-white" style={{ animationDelay: `-${d}` }} /></div>
    </div>
  );
}

function SiteNav() {
  return (
    <header className="sticky top-3 z-30 mx-auto max-w-6xl px-4 sm:px-6">
      <div className="relative -mb-3 flex min-h-14 items-center justify-between rounded-2xl bg-[#2b2d29]/95 nav-bar px-3 shadow-[0_8px_30px_#0005] ring-1 ring-white/10 backdrop-blur-md sm:px-5">
        <a href="/" aria-label="Earcut home" className="grid min-h-11 place-items-center rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-hot">
          <img src="/brand/logo-light.png" alt="Earcut" className="logo-on-dark h-9 w-auto" /><img src="/brand/logo-dark.png" alt="" aria-hidden className="logo-on-light hidden h-9 w-auto" />
        </a>
        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <a href="#how" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot sm:flex">How it works</a>
          <a href="#looks" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot sm:flex">Looks</a>
          <a href="#brands" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot sm:flex">For brands</a>
          <a href="/pitch" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot sm:flex">Pitch</a>
          <ThemeToggle />
          <a href={STUDIO_URL} className="flex min-h-10 items-center rounded-xl bg-hot px-4 text-sm font-semibold text-ink hover:brightness-110 focus-visible:outline-2 focus-visible:outline-paper">Open Studio</a>
        </nav>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <LiquidPointer />
      <SiteNav />

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-16 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
        <div>
          <h1 className="rise text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl" style={{ animationDelay: "80ms" }}>
            Short videos built around <span className="text-hot">your song.</span>
          </h1>
          <p className="rise mt-7 max-w-xl text-lg leading-relaxed text-paper/70" style={{ animationDelay: "160ms" }}>
            Earcut picks a section of your track, cuts footage to the beat, and puts your lyrics on screen. Edit the shots,
            timing, and text, then export for TikTok, Reels, or Shorts.
          </p>
          <div className="rise mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "240ms" }}>
            <a href={STUDIO_URL} className="rounded-full bg-hot px-7 py-3.5 font-semibold text-ink shadow-[0_10px_40px_-10px] shadow-hot/70 transition hover:-translate-y-0.5">
              Add your song →
            </a>
            <a href="#how" className="font-medium text-paper/70 hover:text-paper">See how it works</a>
          </div>
          <p className="mt-6 text-sm text-paper/60">Start with an audio file, the music video or a SoundCloud link. Brands can sponsor the videos too.</p>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {tiles.map((t, i) => (
            <div key={i} className={i % 3 === 1 ? "translate-y-8" : ""}>
              <Phone t={t} delay={300 + i * 90} />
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
              <div className="relative flex h-36 items-end overflow-hidden bg-black p-4">
                <img src={l.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover opacity-60" style={{ objectPosition: l.position }} />
                <span className="relative text-2xl leading-none text-white drop-shadow-[0_1px_4px_#000] sm:text-3xl" style={l.type}>{l.sample}</span>
              </div>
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

      {/* Brand partners */}
      <section id="brands" className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-8 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-8 md:grid-cols-[1.2fr_1fr] md:p-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">Brand partners</p>
            <h2 className="mt-3 text-4xl font-black tracking-tight">Brands meet artists here.</h2>
            <p className="mt-4 max-w-xl leading-relaxed text-paper/65">A brand posts an offer: the product, a short brief, a budget. An artist accepts it for a song, and Earcut makes the videos with the product in them. Every post is marked as a paid partnership.</p>
            <p className="mt-3 text-sm text-paper/50">How Earcut earns: a small percentage of each brand deal.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`${STUDIO_URL}/?as=brand`} className="rounded-full bg-hot px-6 py-3 font-semibold text-ink transition hover:-translate-y-0.5">Post an offer →</a>
              <a href={STUDIO_URL} className="rounded-full px-6 py-3 font-semibold text-paper/80 ring-1 ring-white/20 hover:text-paper">See offers as an artist</a>
            </div>
          </div>
          <ol className="space-y-4 self-center text-sm">
            {["Brand posts the product, brief and budget", "Artist accepts it for one of their songs", "Earcut makes the videos: product on screen, #ad in captions", "Both review, then the artist posts"].map((t, i) => (
              <li key={t} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-xs">{i + 1}</span><span className="pt-1 text-paper/80">{t}</span></li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-28 text-center">
        <h2 className="text-4xl font-black tracking-tight sm:text-6xl">Your next release deserves<br />more than one video.</h2>
        <a href={STUDIO_URL} className="mt-10 inline-block rounded-full bg-hot px-8 py-4 text-lg font-semibold text-ink transition hover:-translate-y-0.5">Add your song →</a>
      </section>

      <footer className="bg-[#151714]">
        <div className="mx-auto max-w-6xl px-6 pt-12 pb-7 sm:pt-16">
          <div className="grid items-center gap-8 pb-9 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] md:gap-14">
            <VoiceWave />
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
