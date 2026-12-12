import VoiceWave from "./VoiceWave";
import LiquidPointer from "./LiquidPointer";

import { ThemeToggle } from "./ThemeToggle";
import HeroDemo from "./HeroDemo";
import { useEffect, useState } from "react";

const STUDIO_URL = import.meta.env.VITE_STUDIO_URL ?? "http://localhost:5173";
const DEMO_AI_LABEL = "absolute left-2 rounded-full bg-[#36271f]/85 px-1.5 py-px text-[7px] font-medium leading-3 text-[#f4dfc8]";

const steps = [
  { n: "01", title: "Find a brand offer", body: "Review the product, creative brief, deliverables and budget." },
  { n: "02", title: "Agree on the deal", body: "Pick a released song and accept a direct bid, or apply to an open offer for the brand to approve." },
  { n: "03", title: "Get campaign drafts", body: "Once the deal is accepted, Earcut cuts footage to your song and adds the brand's product." },
  { n: "04", title: "Post and get paid", body: "Set your campaign dates, export the videos and post them as paid partnerships. Boosting is optional." },
];

const useCases: { title: string; who: string; body: string; poster: string; video?: string }[] = [
  { title: "AI shots from your lyrics", who: "for artists", body: "Earcut writes a shot list from the lyrics, generates the shots and cuts them to the beat for the campaign.", poster: "/hero/crowd.jpg", video: "/hero/crowd.mp4" },
  { title: "Music video cutdowns", who: "for artists and labels", body: "Use the official music video as footage for your paid partnership. The cuts stay in sync with the singing.", poster: "/hero/fireworks.jpg", video: "/hero/fireworks.mp4" },
  { title: "Brand tests", who: "for brand owners", body: "Put two or three products in front of the same artist's audience before paying for a shoot. Every video is marked as a paid partnership.", poster: "/hero/velour.jpg" },
  { title: "Your own footage", who: "for artists", body: "Use clips from shows and backstage. Earcut cuts them to the beat and adds the campaign's opening line.", poster: "/hero/sunline.jpg" },
];

// The studio is another origin with its own storage: stamp the current theme on studio links as they're followed
// (click, middle-click, copy link), so the studio opens in the theme chosen here.
function useStudioTheme() {
  useEffect(() => {
    const stamp = (e: Event) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href.startsWith(STUDIO_URL)) return;
      const u = new URL(a.href);
      u.searchParams.set("theme", document.documentElement.dataset.theme === "light" ? "light" : "dark");
      a.href = u.toString();
    };
    const events = ["click", "auxclick", "contextmenu", "focusin"] as const;
    for (const ev of events) document.addEventListener(ev, stamp, true);
    return () => { for (const ev of events) document.removeEventListener(ev, stamp, true); };
  }, []);
}

function SwapWord({ words }: { words: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => clearInterval(id);
  }, [words.length]);
  // Every word sits in the same grid cell, so the line keeps the longest word's width and never reflows.
  return (
    <span className="word-swap text-hot">
      {words.map((w, n) => n === i ? <span key={`${w}-${i}`}>{w}</span> : <span key={w} aria-hidden className="invisible">{w}</span>)}
    </span>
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
  useStudioTheme();
  return (
    <div className="min-h-screen">
      <LiquidPointer />
      <SiteNav />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-14 lg:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="rise text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl" style={{ animationDelay: "80ms" }}>
            Short videos where brands meet <SwapWord words={["artists.", "songs.", "the beat."]} />
          </h1>
          <p className="rise mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-paper/70" style={{ animationDelay: "160ms" }}>
            Brands post video offers. Once an artist and brand agree on a deal, Earcut makes short videos with the artist's song and the brand's product.
          </p>
          <div className="rise mt-8 flex flex-wrap items-center justify-center gap-4" style={{ animationDelay: "240ms" }}>
            <a href={`${STUDIO_URL}/?as=artist`} className="rounded-full bg-hot px-7 py-3.5 font-semibold text-ink shadow-[0_10px_40px_-10px] shadow-hot/70 transition hover:-translate-y-0.5">
              I'm an artist →
            </a>
            <a href={`${STUDIO_URL}/?as=brand`} className="rounded-full px-7 py-3.5 font-semibold text-paper/85 ring-1 ring-white/20 transition hover:text-paper hover:ring-white/40">
              I'm a brand owner
            </a>
          </div>
        </div>
        <div className="mt-14">
          <HeroDemo />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="border-t border-white/10 bg-paper text-ink">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-hot">How it works</p>
          <h2 className="mt-3 max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">From a brand offer to a paid partnership.</h2>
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
        <h2 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">What goes into a campaign video.</h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {useCases.map((u) => (
            <article key={u.title} className="group grid overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] sm:grid-cols-[160px_1fr]">
              <div className="relative aspect-[9/16] max-h-72 overflow-hidden bg-black sm:max-h-none">
                {u.video
                  ? <video src={u.video} poster={u.poster} autoPlay muted loop playsInline preload="metadata" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
                  : <img src={u.poster} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
                <span className={`${DEMO_AI_LABEL} top-2`}>AI-generated</span>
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
            <p className="mt-4 max-w-xl leading-relaxed text-paper/65">Post an open offer and approve an application, or send a bid directly to an artist. Once the deal is accepted, Earcut makes videos with your product and marks them as paid partnerships.</p>
            <p className="mt-3 text-sm text-paper/50">How Earcut earns: a small percentage of each brand deal.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`${STUDIO_URL}/?as=brand`} className="rounded-full bg-hot px-6 py-3 font-semibold text-ink transition hover:-translate-y-0.5">Post an offer →</a>
              <a href={`${STUDIO_URL}/?as=artist`} className="rounded-full px-6 py-3 font-semibold text-paper/80 ring-1 ring-white/20 hover:text-paper">See offers as an artist</a>
            </div>
          </div>
          <ol className="space-y-4 self-center text-sm">
            {["Brand posts the product, brief and budget", "Artist accepts a bid or the brand approves their application", "Earcut makes the videos with the product on screen and #ad in captions", "The artist reviews and posts"].map((t, i) => (
              <li key={t} className="flex gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-xs">{i + 1}</span><span className="pt-1 text-paper/80">{t}</span></li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-28 text-center">
        <h2 className="text-4xl font-black tracking-tight sm:text-6xl">Find a brand offer for your song.</h2>
        <a href={`${STUDIO_URL}/?as=artist`} className="mt-10 inline-block rounded-full bg-hot px-8 py-4 text-lg font-semibold text-ink transition hover:-translate-y-0.5">See brand offers →</a>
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
