"use client";

// Switches between the light and the dark sheet and remembers the choice.
// The icons are swapped in CSS, so the button is right before React wakes up.
export default function ThemeToggle({ className = "" }) {
  const flip = () => {
    const root = document.documentElement;
    const dark = !root.classList.contains("dark");
    root.classList.add("turning");
    root.classList.toggle("dark", dark);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#080706" : "#fbfaf8");
    try { localStorage.theme = dark ? "dark" : "light"; } catch {}
    window.dispatchEvent(new Event("mode"));
    setTimeout(() => root.classList.remove("turning"), 500);
  };
  return (
    <button type="button" onClick={flip} className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-bg-raised ${className}`}>
      <span className="sr-only">Switch between light and dark mode</span>
      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path className="[:root.dark_&]:hidden" d="M16.500 11.800A7 7 0 0 1 8.200 3.500a7 7 0 1 0 8.300 8.300z" />
        <g className="hidden [:root.dark_&]:block"><circle cx="10" cy="10" r="3.300" /><path d="M10 2.200v1.600M10 16.200v1.600M2.200 10h1.600M16.200 10h1.600M4.500 4.500l1.100 1.100M14.400 14.400l1.100 1.100M4.500 15.500l1.100-1.100M14.400 5.600l1.100-1.100" /></g>
      </svg>
    </button>
  );
}
