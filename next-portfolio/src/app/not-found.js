import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-sm font-bold tracking-[0.25em] uppercase text-red mb-5">Error 404</p>
      <h1 className="font-display uppercase text-6xl md:text-8xl leading-[0.95] mb-8">
        <span className="title-box bg-ink text-paper">This page</span>
        <br />
        <span className="title-box bg-red text-print -rotate-2 inline-block mt-2">fell off the wall</span>
      </h1>
      <Link href="/" className="print-shadow bg-ink text-paper font-mono text-sm font-bold tracking-widest uppercase px-7 py-4">
        ← Back home
      </Link>
    </div>
  );
}
