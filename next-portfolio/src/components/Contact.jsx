"use client";

import { useEffect, useState } from "react";

const DEFAULT_PROJECT_TYPES = ["Brand & logo", "Posters & social", "App or website design", "T-shirts & merch", "Video editing", "Motion graphics", "Photography", "Something else"];

const BUDGETS = ["Not sure yet", "Under $500", "$500–1,500", "$1,500–5,000", "$5,000+"];

const fieldClass =
  "w-full bg-transparent border-b border-line focus:border-fg outline-none py-3 text-fg text-lg placeholder:text-mute/60 transition-colors";
const labelClass = "block text-[13px] text-mute";

// Enquiry form with no backend: it composes the message and hands it to
// WhatsApp or the visitor's email app, so nothing needs storing or sending.
export default function Contact({ email, whatsappNumber, calendlyUrl, services = [] }) {
  const projectTypes = services.length > 0
    ? [...services.map((s) => s.title), "Something else"]
    : DEFAULT_PROJECT_TYPES;

  const [form, setForm] = useState({
    name: "",
    projectType: projectTypes[0],
    budget: BUDGETS[0],
    date: "",
    message: "",
  });
  const [error, setError] = useState("");

  // "Enquire" links in the Services section pre-select their service.
  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.("[data-enquire]");
      if (link) setForm((f) => ({ ...f, projectType: link.dataset.enquire }));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const composeMessage = () =>
    [
      `Hi Vishal, I'm ${form.name.trim()}.`,
      `Project: ${form.projectType}`,
      `Budget: ${form.budget}`,
      form.date.trim() ? `Date / deadline: ${form.date.trim()}` : null,
      "",
      form.message.trim(),
    ]
      .filter((line) => line !== null)
      .join("\n");

  const validate = () => {
    if (!form.name.trim() || !form.message.trim()) {
      setError("Please add your name and a few words about the project.");
      return false;
    }
    setError("");
    return true;
  };

  const sendWhatsApp = () => {
    if (!validate()) return;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(composeMessage())}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const sendEmail = () => {
    if (!validate()) return;
    const subject = `Project enquiry: ${form.projectType}, ${form.name.trim()}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composeMessage().replace(/\n/g, "\r\n"))}`;
  };

  return (
    <section id="contact" className="px-5 md:px-10 pt-32 md:pt-44 pb-16 md:pb-24">
      <div className="flex items-end justify-between border-t border-line pt-5 mb-12 md:mb-20 text-[13px] md:text-sm">
        <p className="font-medium">Contact</p>
        <p className="text-mute">Usually replies within a day</p>
      </div>

      <h1 className="text-[15vw] md:text-[11.5vw] font-light tracking-[-0.055em] leading-[0.85] -ml-[0.04em]">
        Let&apos;s make<br />something.
      </h1>

      <div className="mt-16 md:mt-28 grid grid-cols-1 md:grid-cols-12 gap-14 md:gap-6">
        <div className="md:col-span-4 space-y-8 text-sm">
          <div>
            <p className="text-mute mb-2">Email</p>
            <a href={`mailto:${email}`} className="text-xl md:text-2xl inline-block py-1.5 font-light tracking-[-0.02em] break-all hover:text-mute transition-colors">
              {email}
            </a>
          </div>
          <div>
            <p className="text-mute mb-2">WhatsApp</p>
            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="text-xl md:text-2xl inline-block py-1.5 font-light tracking-[-0.02em] hover:text-mute transition-colors">
              +{whatsappNumber.replace(/^(91)(\d{5})(\d{5})$/, "$1 $2 $3")}
            </a>
          </div>
          {calendlyUrl && (
            <a href={calendlyUrl} target="_blank" rel="noreferrer" className="inline-flex border border-line rounded-full px-5 py-3 hover:bg-fg hover:text-bg transition-colors">
              Book a call ↗
            </a>
          )}
        </div>

        <form
          className="md:col-span-7 md:col-start-6 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8"
          onSubmit={(e) => {
            e.preventDefault();
            sendWhatsApp();
          }}
          noValidate
        >
          <p className="sm:col-span-2 text-mute text-sm -mb-2">Or tell me about it here, then send it on WhatsApp or by email.</p>

          <div className="sm:col-span-2">
            <label htmlFor="c-name" className={labelClass}>Your name *</label>
            <input id="c-name" type="text" autoComplete="name" value={form.name} onChange={update("name")} className={fieldClass} placeholder="Name or company" />
          </div>

          <div>
            <label htmlFor="c-type" className={labelClass}>Project type</label>
            <select id="c-type" value={form.projectType} onChange={update("projectType")} className={`${fieldClass} [&>option]:bg-bg`}>
              {projectTypes.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="c-budget" className={labelClass}>Budget</label>
            <select id="c-budget" value={form.budget} onChange={update("budget")} className={`${fieldClass} [&>option]:bg-bg`}>
              {BUDGETS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="c-date" className={labelClass}>Date or deadline</label>
            <input id="c-date" type="text" value={form.date} onChange={update("date")} className={fieldClass} placeholder="e.g. 15 March, or flexible" />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="c-message" className={labelClass}>About the project *</label>
            <textarea id="c-message" rows={3} value={form.message} onChange={update("message")} className={`${fieldClass} resize-none`} placeholder="What do you need, and what is it for?" />
          </div>

          {error && (
            <p role="alert" className="sm:col-span-2 text-sm text-fg -mt-4">{error}</p>
          )}

          <div className="sm:col-span-2 flex flex-col sm:flex-row gap-3">
            <button type="submit" className="rounded-full bg-fg text-bg font-medium px-7 py-4 hover:bg-mute transition-colors">
              Send on WhatsApp →
            </button>
            <button type="button" onClick={sendEmail} className="rounded-full border border-line font-medium px-7 py-4 hover:border-fg transition-colors">
              Send by email
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
