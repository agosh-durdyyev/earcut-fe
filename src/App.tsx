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
type Tile = { app: "reels" | "tiktok"; kind: "song" | "brand"; video?: string; poster: string; hook: string; user: string; caption: string; sound: string; likes: string; comments: string; brand?: string; product?: string };
const tiles: Tile[] = [
  { app: "reels", kind: "song", video: "/hero/crowd.mp4", poster: "/hero/crowd.jpg", hook: "the drop hits at 0:42", user: "neonharbor", caption: "rooftop, 2am, this one 🔁", sound: "neonharbor · Rooftop", likes: "48.2K", comments: "1,204" },
  { app: "tiktok", kind: "brand", poster: "/hero/fizz.jpg", hook: "summer tastes like this", user: "mara.sings", caption: "new song + my summer drink #ad", sound: "mara.sings · Paper Moon", likes: "112K", comments: "2,381", brand: "Fizz & Co", product: "Sparkling Lime" },
  { app: "reels", kind: "song", video: "/hero/fireworks.mp4", poster: "/hero/fireworks.jpg", hook: "this one's for the last night of summer", user: "lunaria", caption: "golden hour, out friday", sound: "lunaria · Golden Hour", likes: "23.9K", comments: "640" },
  { app: "tiktok", kind: "brand", poster: "/hero/velour.jpg", hook: "ten minutes to stage", user: "vlad.wav", caption: "getting ready with Coral 07 #ad", sound: "vlad.wav · Overdrive", likes: "86.4K", comments: "1,977", brand: "Velour", product: "Glow lipstick" },
  { app: "tiktok", kind: "song", video: "/hero/dancer.mp4", poster: "/hero/dancer.jpg", hook: "wait for the second line", user: "the.fizz", caption: "say olé 💃", sound: "the.fizz · Olé", likes: "204K", comments: "4,512" },
  { app: "reels", kind: "brand", poster: "/hero/lumen.jpg", hook: "front row, every night", user: "noir.collective", caption: "shot the whole show on it #ad", sound: "noir.collective · Static", likes: "31.7K", comments: "905", brand: "Lumen", product: "Shot on Lumen X" },
];

const Icon = {
  heart: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.1 4.5 6.7 4.5c2 0 3.4 1.1 5.3 3.2 1.9-2.1 3.3-3.2 5.3-3.2 3.6 0 5.8 3.7 4.3 7.2C19.5 16.4 12 21 12 21z" /></svg>,
  comment: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M12 3C6.5 3 2 6.9 2 11.6c0 2.4 1.2 4.6 3.1 6.1L4.4 21l3.8-1.8c1.2.4 2.5.6 3.8.6 5.5 0 10-3.9 10-8.6S17.5 3 12 3z" /></svg>,
  share: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3z" /></svg>,
  bookmark: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden><path d="M6 3h12v18l-6-4-6 4z" /></svg>,
};

function Phone({ t, delay }: { t: Tile; delay: number }) {
  const tk = t.app === "tiktok";
  return (
    <div className="rise reel relative aspect-[9/16] overflow-hidden rounded-[22px] border border-white/10 bg-black shadow-2xl" style={{ animationDelay: `${delay}ms` }}>
      {t.video
        ? <video src={t.video} poster={t.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        : <img src={t.poster} alt="" aria-hidden className="reel-scene absolute inset-0 h-full w-full object-cover" />}
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/75" />

      {/* top bar: Reels title, or TikTok's Following | For You */}
      <div className="absolute inset-x-0 top-2 flex items-center justify-center text-[9px] font-semibold text-white">
        {tk ? <span><span className="text-white/60">Following</span><span className="mx-1.5 text-white/40">|</span><span className="border-b border-white pb-px">For You</span></span>
          : <span className="absolute left-2.5 text-[11px] font-bold">Reels</span>}
      </div>
      <span className="absolute left-2 top-6 rounded-full bg-black/55 px-1.5 py-0.5 text-[8px] font-semibold text-white">AI-generated</span>

      <p className="absolute left-3 right-8 top-[28%] text-center text-[14px] font-extrabold leading-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] sm:text-[16px]">{t.hook}</p>

      {/* right rail */}
      <div className="absolute bottom-14 right-1.5 flex flex-col items-center gap-2 text-white" aria-hidden>
        {tk && <span className="relative mb-1 grid size-6 place-items-center rounded-full border border-white bg-gradient-to-br from-hot to-[#3f7f8f] text-[9px] font-bold">{t.user[0].toUpperCase()}<span className="absolute -bottom-1.5 grid size-3 place-items-center rounded-full bg-[#fe2c55] text-[8px] leading-none">+</span></span>}
        <span className="flex flex-col items-center">{Icon.heart}<span className="text-[7px] font-semibold">{t.likes}</span></span>
        <span className="flex flex-col items-center">{Icon.comment}<span className="text-[7px] font-semibold">{t.comments}</span></span>
        {tk ? Icon.bookmark : null}
        {Icon.share}
        <span className={`size-5 ${tk ? "rounded-full" : "rounded-md"} border-2 border-white/70 bg-cover bg-center`} style={{ backgroundImage: `url(${t.poster})` }} />
      </div>

      {/* product card for brand deals */}
      {t.kind === "brand" && (
        <div className="absolute left-2.5 right-9 top-[52%] rounded-lg bg-white/95 px-2 py-1 text-black shadow-lg">
          <span className="block text-[7px] font-bold uppercase tracking-wider text-black/50">{t.brand}</span>
          <span className="block truncate text-[10px] font-bold">{t.product}</span>
        </div>
      )}

      {/* bottom: handle, paid partnership, caption, sound */}
      <div className="absolute bottom-2.5 left-2.5 right-9 text-white">
        <p className="flex items-center gap-1.5 truncate text-[10px] font-bold">
          {!tk && <span className="size-4 shrink-0 rounded-full bg-gradient-to-br from-hot to-[#3f7f8f]" />}@{t.user}
          {!tk && <span className="rounded border border-white/70 px-1 text-[8px] font-semibold">Follow</span>}
        </p>
        {t.kind === "brand" && <p className="mt-0.5 text-[8px] text-white/80">Paid partnership{tk ? "" : ` with ${t.brand}`}</p>}
        <p className="mt-0.5 truncate text-[9px] text-white/90">{t.caption}</p>
        <p className="mt-0.5 flex items-center gap-1 truncate text-[8px] text-white/75"><span aria-hidden>♫</span>{t.sound}</p>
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
            Short videos where <span className="text-hot">brands meet artists.</span>
          </h1>
          <p className="rise mt-7 max-w-xl text-lg leading-relaxed text-paper/70" style={{ animationDelay: "160ms" }}>
            Brands post offers. Artists apply with their songs. Earcut makes the videos: the song, the product and AI shots
            cut on the beat, every one marked as a paid partnership.
          </p>
          <div className="rise mt-9 flex flex-wrap items-center gap-4" style={{ animationDelay: "240ms" }}>
            <a href={`${STUDIO_URL}/?as=artist`} className="rounded-full bg-hot px-7 py-3.5 font-semibold text-ink shadow-[0_10px_40px_-10px] shadow-hot/70 transition hover:-translate-y-0.5">
              I'm an artist →
            </a>
            <a href={`${STUDIO_URL}/?as=brand`} className="rounded-full px-7 py-3.5 font-semibold text-paper/85 ring-1 ring-white/20 transition hover:text-paper hover:ring-white/40">
              I'm a brand owner
            </a>
          </div>
          <p className="mt-6 text-sm text-paper/60">Artists also make release videos from their own songs, music videos and clips.</p>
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
