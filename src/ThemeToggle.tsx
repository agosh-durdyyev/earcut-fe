import { useEffect, useState } from "react";
const Sun = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
const Moon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>;

// Dark by default; the choice is remembered per browser.
export function ThemeToggle({ className = "" }: { className?: string }) {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === "light");
  useEffect(() => {
    if (light) document.documentElement.dataset.theme = "light"; else delete document.documentElement.dataset.theme;
    const value = light ? "light" : "dark";
    try { localStorage.setItem("earcut.theme", value); } catch { /* ignore */ }
    // Shared with app.earcut.com: browser storage is per origin, a cookie on the parent domain is not.
    if (location.hostname.endsWith("earcut.com")) document.cookie = `earcut_theme=${value}; Domain=.earcut.com; Path=/; Max-Age=31536000; SameSite=Lax; Secure`;
  }, [light]);
  return (
    <button type="button" onClick={() => setLight((l) => !l)} aria-label={light ? "Switch to dark theme" : "Switch to light theme"} title={light ? "Dark theme" : "Light theme"}
      className={`grid size-10 place-items-center rounded-xl text-paper/70 transition hover:bg-white/[0.08] hover:text-paper ${className}`}>
      {light ? <Moon /> : <Sun />}
    </button>
  );
}
