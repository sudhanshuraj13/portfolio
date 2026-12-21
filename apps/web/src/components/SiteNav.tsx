"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Volume2, VolumeX, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import profile from "@/profile";

const links = [["Home","/"],["Projects","/projects"],["About","/#about"],["Contact","/contact"]];

const defaultVolume = 36;

// Start alongside the server-rendered logo, before the navigation hydrates.
const introMusic = `(() => {
  const audio = document.getElementById("portfolio-music");
  const reveal = document.querySelector(".logo-intro")?.getAnimations()
    .find(animation => animation.animationName === "reveal-site");
  if (!audio || !reveal || audio.dataset.disabled || !audio.paused) return;
  const end = reveal.effect.getComputedTiming().endTime;
  audio.volume = 0;
  audio.addEventListener("playing", () => {
    const start = reveal.currentTime || 0;
    const startedAt = performance.now();
    function fade() {
      if (audio.dataset.level || audio.dataset.disabled) return;
      // A blocked autoplay can unlock after the reveal has finished.
      const progress = start < end
        ? ((reveal.currentTime ?? end) - start) / (end - start)
        : (performance.now() - startedAt) / 900;
      const t = Math.max(0, Math.min(1, progress));
      audio.volume = ${defaultVolume} / 100 * t * t * (3 - 2 * t);
      if (t < 1) requestAnimationFrame(fade);
    }
    fade();
  }, { once: true });
  audio.play().catch(() => {});
})();`;

// The player persists across routes, so its fade can outlive a navigation bar.
const fades = new WeakMap<HTMLAudioElement, number>();

function changeVolume(audio: HTMLAudioElement, target: number, smooth: boolean) {
  const pending = fades.get(audio);
  if (pending !== undefined) cancelAnimationFrame(pending);
  const from = audio.paused ? 0 : audio.volume;
  const started = performance.now();
  const duration = 550;

  function step() {
    const t = smooth ? Math.min(1, (performance.now() - started) / duration) : 1;
    if (t < 1) {
      audio.volume = from + (target - from) * t * t * (3 - 2 * t);
      fades.set(audio, requestAnimationFrame(step));
    } else {
      fades.delete(audio);
      audio.volume = target;
      if (target === 0) audio.pause();
    }
  }
  step();
}

function MusicToggle() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(defaultVolume);

  useEffect(() => {
    const audio = document.querySelector<HTMLAudioElement>("#portfolio-music")!;
    const level = Number(audio.dataset.level ?? defaultVolume);
    setVolume(level);
    if (audio.volume === 1 && audio.paused) audio.volume = level / 100;
    const sync = () => setPlaying(!audio.paused && !audio.dataset.disabled);
    const start = (event?: Event) => {
      if (!audio.paused || audio.dataset.disabled || document.querySelector(".postcard dialog[open]")) return;
      if (event?.target instanceof Element && event.target.closest(".music-control")) return;
      if (event instanceof KeyboardEvent && (event.repeat || event.ctrlKey || event.metaKey || event.altKey)) return;
      audio.play().catch(sync);
    };
    sync();
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    // Browsers may require a user gesture before allowing audible playback.
    start();
    document.addEventListener("click", start, true);
    document.addEventListener("keydown", start, true);
    return () => {
      document.removeEventListener("click", start, true);
      document.removeEventListener("keydown", start, true);
      audio.removeEventListener("play", sync);
      audio.removeEventListener("pause", sync);
      if (!document.querySelector(".nav-actions")) audio.pause();
    };
  }, []);

  function setMusic(level: number, smooth: boolean) {
    const audio = document.querySelector<HTMLAudioElement>("#portfolio-music")!;
    // Store the last audible setting separately from the instantaneous gain.
    audio.dataset.level = String(level || volume);
    setPlaying(level > 0);
    changeVolume(audio, level / 100, smooth);
    if (level > 0) {
      setVolume(level);
      delete audio.dataset.disabled;
      if (audio.paused) audio.play().catch(() => setPlaying(!audio.paused && !audio.dataset.disabled));
    } else {
      audio.dataset.disabled = "true";
    }
  }

  return <div className="music-control">
    <button type="button" className="music-toggle" onClick={() => setMusic(playing ? 0 : volume, true)}
      onPointerDown={e => { if (e.pointerType === "touch") e.currentTarget.focus(); }}
      aria-label="Background music" aria-pressed={playing}>
      {playing ? <Volume2/> : <VolumeX/>}
    </button>
    <div className="volume-panel">
      <label>
        <span>Music volume</span><span>{playing ? volume : 0}%</span>
        <input type="range" min="0" max="100" aria-label="Music volume"
          value={playing ? volume : 0} onChange={e => setMusic(e.currentTarget.valueAsNumber, false)}/>
      </label>
    </div>
  </div>;
}

export function SiteNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return <header className="topbar" onKeyDown={e => { if(e.key === "Escape") setOpen(false); }}>
    <script dangerouslySetInnerHTML={{ __html: introMusic }}/>
    <div className="wrap navigation">
      <Link className="brand" href="/" onClick={()=>setOpen(false)}>
        <img src="/sr-transparent.png" alt="Sudhanshu Raj" width="1610" height="977"/>
      </Link>
      <nav id="main-links" aria-label="Main" className={open ? "expanded" : ""}>
        {links.map(([label, href]) => <Link key={href} href={href} onClick={()=>setOpen(false)}
          aria-current={path===href || href==="/projects" && path.startsWith("/projects/") ? "page" : undefined}>{label}</Link>)}
      </nav>
      <div className="nav-actions">
        <MusicToggle/>
        <ThemeToggle/>
        <a href={profile.resume} target="_blank" rel="noopener" className="resume">Résumé <ArrowUpRight size={16}/></a>
        <button aria-controls="main-links" aria-expanded={open} aria-label="Toggle navigation" className="menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
    </div>
  </header>;
}
