"use client";

import { useState } from "react";
import Image from "next/image";

const STEPS = [
  { key: "type", ask: "What can I help you with?", options: ["Brand & logo", "Posters & social", "App or website design", "T-shirts & merch", "Video editing", "Motion graphics", "Photography", "Something else"] },
  { key: "budget", ask: "Do you have a budget in mind?", options: ["Not sure yet", "Under $500", "$500–1,500", "$1,500–5,000", "$5,000+"] },
  { key: "when", ask: "When do you need it?", options: ["As soon as possible", "In 2 to 4 weeks", "In 1 to 3 months", "I’m flexible"] },
];
const field = "w-full rounded-2xl bg-bg px-5 py-4 text-base outline-none placeholder:text-mute focus:ring-2 focus:ring-fg/40";

// Four short steps, then WhatsApp or email opens with the message written.
export default function Brief({ email, whatsappNumber }) {
  const [at, setAt] = useState(0);
  const [form, setForm] = useState({ type: "", budget: "", when: "", name: "", message: "" });
  const [error, setError] = useState("");
  const step = STEPS[at];

  const compose = () =>
    [`Hi Vishal, I'm ${form.name.trim()}.`, `I need: ${form.type}`, `Budget: ${form.budget}`, `When: ${form.when}`, "", form.message.trim()].join("\n").trim();
  const send = (how) => {
    if (!form.name.trim()) return setError("Please add your name so I know who’s writing.");
    setError("");
    if (how === "email") window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Project: ${form.type}`)}&body=${encodeURIComponent(compose().replace(/\n/g, "\r\n"))}`;
    else window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(compose())}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="brief" className="scroll-mt-0 px-2 pb-12 pt-24 md:px-10 md:pb-20 md:pt-28" aria-label="Start a project">
      <div className="grid gap-2 md:grid-cols-[1fr_1.35fr] md:gap-3">
        <div className="relative isolate flex flex-col justify-between gap-16 overflow-clip rounded-2xl bg-night p-6 text-white md:p-10">
          <Image src="/reel/lake.jpg" alt="" fill sizes="(min-width: 768px) 42vw, 96vw" className="-z-20 object-cover object-[62%_50%]" />
          <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-night/80 via-night/45 to-night/60" />
          <div>
            <h2 className="text-[clamp(2.3rem,4vw,4.1rem)] font-light leading-[1] tracking-[-0.05em]">Have a project in mind?</h2>
            <p className="mt-5 max-w-[26ch] text-lg leading-snug">Tell me in 4 quick steps. I read every message myself, and you’ll usually hear back within a day.</p>
          </div>
          <a href={`mailto:${email}`} className="flex items-center gap-3 self-start rounded-full bg-white py-1.5 pl-1.5 pr-5 text-[15px] text-night transition-opacity duration-300 hover:opacity-85">
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full"><Image src="/assets/profile.jpg" alt="" fill sizes="40px" className="object-cover object-[50%_30%]" /></span>
            {email}
          </a>
        </div>

        <div className="flex min-h-[25rem] flex-col rounded-2xl bg-bg-raised p-5 md:p-10">
          <div key={at} className="step-in flex-1">
            <h3 className="text-center text-xl tracking-[-0.025em]">{step ? step.ask : "Last one. Who’s writing?"}</h3>
            {step ? (
              <div className="mt-7 grid gap-2 sm:grid-cols-2">
                {step.options.map((o) => (
                  <button key={o} type="button" aria-pressed={form[step.key] === o} onClick={() => { setForm({ ...form, [step.key]: o }); setAt(at + 1); }} className={`rounded-full px-5 py-4 text-[15px] transition-colors ${form[step.key] === o ? "bg-ink text-bg" : "bg-bg hover:bg-line"}`}>
                    {o}
                  </button>
                ))}
              </div>
            ) : (
              <form className="mt-7 space-y-2" noValidate onSubmit={(e) => { e.preventDefault(); send("whatsapp"); }}>
                <label className="block"><span className="sr-only">Your name</span><input className={field} autoComplete="name" placeholder="Your name or company" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
                <label className="block"><span className="sr-only">About the project</span><textarea className={`${field} block resize-none`} rows={3} placeholder="A line or two about it" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></label>
                {error && <p role="alert" className="px-2 text-sm text-alert">{error}</p>}
                <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                  <button type="submit" className="flex-1 rounded-full bg-ink px-5 py-4 text-[15px] text-bg transition-opacity duration-300 hover:opacity-85">Send on WhatsApp</button>
                  <button type="button" onClick={() => send("email")} className="flex-1 rounded-full bg-bg px-5 py-4 text-[15px] transition-colors hover:bg-line">Send by email</button>
                </div>
              </form>
            )}
          </div>
          <div className="mt-8 flex items-center justify-center gap-4 text-sm text-mute">
            <button type="button" onClick={() => setAt(at - 1)} disabled={at === 0} className="-my-2 px-3 py-3 hover:text-fg disabled:invisible">← back</button>
            <span>{at + 1} of 4</span>
            <span aria-hidden className="flex gap-1.5">{[0, 1, 2, 3].map((i) => <i key={i} className={`h-[3px] w-5 rounded-full ${i <= at ? "bg-fg" : "bg-line"}`} />)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
