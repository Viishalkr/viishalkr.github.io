"use client";

import { useState } from "react";
import Image from "next/image";

const STEPS = [
  { key: "type", ask: "What can I help you with?", options: ["Brand & logo", "Posters & social", "Video editing", "Motion graphics", "T-shirts & merch", "Something else"] },
  { key: "budget", ask: "Do you have a budget in mind?", options: ["Not sure yet", "Under $500", "$500–1,500", "$1,500–5,000", "$5,000+"] },
  { key: "when", ask: "When do you need it?", options: ["As soon as possible", "In 2 to 4 weeks", "In 1 to 3 months", "I’m flexible"] },
];
const field = "w-full rounded-2xl bg-bg px-5 py-4 text-base outline-none placeholder:text-mute focus:ring-2 focus:ring-[oklch(0.55_0.2_265)]";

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
    if (how === "email") window.location.href = `mailto:${email}?subject=${encodeURIComponent(`Project: ${form.type}`)}&body=${encodeURIComponent(compose())}`;
    else window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(compose())}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="brief" className="scroll-mt-4 md:scroll-mt-0 px-5 py-20 md:px-14 md:py-32" aria-label="Start a project">
      <div className="mx-auto grid max-w-[74rem] gap-12 md:grid-cols-[1fr_1.05fr] md:gap-20">
        <div className="flex flex-col justify-between gap-12">
          <div>
            <h2 className="text-[clamp(2rem,3.7vw,3.4rem)] leading-[1.08] tracking-[-0.045em]">
              Have a project in mind? <span className="block text-mute">Tell me in 4 quick steps.</span>
            </h2>
            <p className="mt-5 text-mute">Or write to <a href={`mailto:${email}`} className="text-fg underline decoration-line underline-offset-4 hover:decoration-fg">{email}</a></p>
          </div>
          <div className="flex items-end gap-3">
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
              <Image src="/assets/profile.jpg" alt="" fill sizes="40px" className="object-cover object-[50%_30%]" />
            </span>
            <p className="rounded-2xl rounded-bl-md bg-bg-raised px-5 py-3.5 leading-snug">I read every message myself.<br />You’ll usually hear back within a day.</p>
          </div>
        </div>

        <div className="flex min-h-[25rem] flex-col rounded-3xl bg-bg-raised p-5 md:p-9">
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
                {error && <p role="alert" className="px-2 text-sm text-[oklch(0.5_0.19_25)]">{error}</p>}
                <div className="flex flex-col gap-2 pt-2 sm:flex-row">
                  <button type="submit" className="flex-1 rounded-full bg-ink px-5 py-4 text-[15px] text-bg transition-transform hover:scale-[1.02]">Send on WhatsApp</button>
                  <button type="button" onClick={() => send("email")} className="flex-1 rounded-full bg-bg px-5 py-4 text-[15px] transition-colors hover:bg-line">Send by email</button>
                </div>
              </form>
            )}
          </div>
          <div className="mt-8 flex items-center justify-center gap-4 font-mono text-xs text-mute">
            <button type="button" onClick={() => setAt(at - 1)} disabled={at === 0} className="px-2 py-1 hover:text-fg disabled:invisible">← back</button>
            <span>{at + 1} of 4</span>
            <span aria-hidden className="flex gap-1.5">{[0, 1, 2, 3].map((i) => <i key={i} className={`h-[3px] w-5 rounded-full ${i <= at ? "bg-fg" : "bg-line"}`} />)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
