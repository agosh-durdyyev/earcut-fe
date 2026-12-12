import VoiceWave from "./VoiceWave";
import LiquidPointer from "./LiquidPointer";

import { ThemeToggle } from "./ThemeToggle";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL ?? "http://localhost:5173";

const steps = [
  { n: "01", title: "Add your song", body: "Upload the audio or the music video, or paste a SoundCloud link. Earcut reads the tempo and beat and picks a section to cut around." },
  { n: "02", title: "Pick the footage", body: "AI shots written from your lyrics, your music video, or your own clips. Earcut picks the look and the cutting pace to fit the song." },
  { n: "03", title: "Get video drafts", body: "Review short videos with on-screen lyrics, footage cut to the beat, and opening lines you can rewrite." },
  { n: "04", title: "Edit and post", body: "Move the hook, drag the cuts, swap a clip, rewrite a line. Download the MP4s or put them on the calendar." },
];

const useCases: { title: string; who: string; body: string; poster: string; video?: string }[] = [
  { title: "Release videos", who: "for artists", body: "Add the song. Earcut finds the strongest sections, writes a shot list from the lyrics, generates the shots and cuts them on the beat.", poster: "/hero/crowd.jpg", video: "/hero/crowd.mp4" },
  { title: "Music video cutdowns", who: "for artists and labels", body: "Upload the official music video. Earcut picks the best moments and cuts vertical shorts in sync with the singing.", poster: "/hero/fireworks.jpg", video: "/hero/fireworks.mp4" },
  { title: "Brand tests", who: "for brand owners", body: "Put two or three products in front of the same artist's audience before paying for a shoot. Every video is marked as a paid partnership.", poster: "/hero/velour.jpg" },
  { title: "Your own footage", who: "for artists", body: "Drop phone clips from shows and backstage. Earcut edits them to the beat and adds the opening line.", poster: "/hero/sunline.jpg" },
];

// Hero reels: what Earcut makes today. Song videos cut from AI shots, and brand-partnership videos.
// All media is AI-generated; handles, songs and brands are fictional.
type Tile = { kind: "song" | "brand"; video?: string; poster: string; hook: string; user: string; song?: string; brand?: string; product?: string };
const tiles: Tile[] = [
  { kind: "song", video: "/hero/crowd.mp4", poster: "/hero/crowd.jpg", hook: "the drop hits at 0:42", user: "neonharbor", song: "Rooftop" },
  { kind: "brand", poster: "/hero/fizz.jpg", hook: "summer tastes like this", user: "mara.sings", brand: "Fizz & Co", product: "Sparkling Lime" },
  { kind: "song", video: "/hero/fireworks.mp4", poster: "/hero/fireworks.jpg", hook: "this one's for the last night of summer", user: "lunaria", song: "Golden Hour" },
  { kind: "brand", poster: "/hero/velour.jpg", hook: "ten minutes to stage", user: "vlad.wav", brand: "Velour", product: "Glow lipstick, Coral 07" },
  { kind: "song", video: "/hero/dancer.mp4", poster: "/hero/dancer.jpg", hook: "wait for the second line", user: "the.fizz", song: "Olé" },
  { kind: "brand", poster: "/hero/lumen.jpg", hook: "front row, every night", user: "noir.collective", brand: "Lumen", product: "Shot on Lumen X" },
];

function Phone({ t, delay }: { t: Tile; delay: number }) {
  return (
    <div className="rise reel relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl" style={{ animationDelay: `${delay}ms` }}>
      {t.video
        ? <video src={t.video} poster={t.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        : <img src={t.poster} alt="" aria-hidden className="reel-scene absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/70" />
      <div className="absolute inset-x-2.5 top-2.5 flex flex-wrap gap-1 text-[9px] font-semibold text-white">
        <span className="rounded-full bg-black/50 px-1.5 py-0.5">{t.kind === "brand" ? "Paid partnership" : "AI shots"}</span>
        <span className="rounded-full bg-black/50 px-1.5 py-0.5">AI-generated</span>
      </div>
      <p className="absolute left-3 right-3 top-[30%] text-center text-[15px] font-extrabold leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] sm:text-[17px]">{t.hook}</p>
      {t.kind === "brand" && (
        <div className="absolute inset-x-2.5 bottom-11 rounded-lg bg-white px-2 py-1.5 text-black shadow-lg">
          <span className="block text-[8px] font-bold uppercase tracking-wider text-black/50">{t.brand}</span>
          <span className="block truncate text-[11px] font-bold">{t.product}</span>
        </div>
      )}
      <div className="absolute bottom-3 left-2.5 right-2.5 text-white">
        <p className="truncate text-[10px] font-bold">@{t.user}</p>
        {t.song && <p className="mt-0.5 flex items-center gap-1 truncate text-[9px] text-white/75"><span className="reel-disc inline-block size-2.5 rounded-full border border-white/70" />{t.song}</p>}
      </div>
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
          <a href="#use-cases" className="hidden min-h-11 items-center rounded-lg px-3 text-sm text-paper/80 hover:text-paper focus-visible:outline-2 focus-visible:outline-hot sm:flex">Use cases</a>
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
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-16 lg:min-h-[calc(100svh-1.5rem)] lg:grid-cols-[1.1fr_1fr] lg:pb-16 lg:pt-12">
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

      {/* Use cases */}
      <section id="use-cases" className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">What you can make</p>
        <h2 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">One song, four kinds of video.</h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {useCases.map((u) => (
            <article key={u.title} className="group grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] sm:grid-cols-[160px_1fr]">
              <div className="relative aspect-[9/16] max-h-72 overflow-hidden bg-black sm:max-h-none">
                {u.video
                  ? <video src={u.video} poster={u.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
                  : <img src={u.poster} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
                <span className="absolute left-2 top-2 rounded-full bg-black/55 px-1.5 py-0.5 text-[9px] font-semibold text-white">AI-generated</span>
              </div>
              <div className="flex flex-col justify-center p-6">
                <p className="font-mono text-xs text-paper/45">{u.who}</p>
                <h3 className="mt-2 text-2xl font-black tracking-tight">{u.title}</h3>
                <p className="mt-3 leading-relaxed text-paper/65">{u.body}</p>
              </div>
            </article>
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
          </div>
        </div>
      </footer>
    </div>
  );
}
