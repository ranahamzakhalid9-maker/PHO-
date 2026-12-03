"use client";
import { useState } from "react";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { waLink } from "@/lib/whatsapp";
import { isValidPkPhone } from "@/lib/utils";

export function ContactForm() {
  const [f, setF] = useState({ name: "", phone: "", email: "", subject: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "saved" | "unsaved">("idle");
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const wa = `Assalam-o-Alaikum Pure Harvest Organics,\n\nName: ${f.name}\nPhone: ${f.phone}${f.email ? `\nEmail: ${f.email}` : ""}\nSubject: ${f.subject}\n\n${f.message}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (f.name.trim().length < 2 || f.message.trim().length < 5) return setErr("Please enter your name and a message.");
    if (f.phone && !isValidPkPhone(f.phone)) return setErr("Please enter a valid mobile number or leave it empty.");
    setState("sending");
    try {
      const { sendContactMessage } = await import("@/lib/catalog");
      await Promise.race([sendContactMessage(f), new Promise((_, r) => setTimeout(() => r(new Error("timeout")), 10000))]);
      setState("saved");
    } catch {
      setState("unsaved");
    }
  };

  if (state === "saved" || state === "unsaved")
    return (
      <div className="card flex flex-col items-start gap-4 p-8">
        <CheckCircle2 className={state === "saved" ? "size-10 text-forest-600" : "size-10 text-muted"} />
        <h2 className="font-display text-3xl">{state === "saved" ? "Message received" : "Please send via WhatsApp"}</h2>
        <p className="text-muted">{state === "saved" ? "Thank you — our team will get back to you. For a faster reply, you can also send it on WhatsApp." : "We couldn't save your message online just now. Tap below to send it to our WhatsApp support instead."}</p>
        <a href={waLink(wa)} target="_blank" rel="noopener noreferrer" className="btn btn-primary"><MessageCircle className="size-4" />Send Message via WhatsApp</a>
      </div>
    );

  return (
    <form onSubmit={submit} className="card space-y-5 p-6 md:p-8" noValidate>
      <h2 className="font-display text-3xl">Send Us a Message</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div><label htmlFor="c-name" className="label">Your name *</label><input id="c-name" className="field" value={f.name} onChange={set("name")} placeholder="e.g. Ali Ahmed" autoComplete="name" /></div>
        <div><label htmlFor="c-phone" className="label">Phone</label><input id="c-phone" type="tel" className="field" value={f.phone} onChange={set("phone")} placeholder="03XX XXXXXXX" autoComplete="tel" /></div>
        <div className="sm:col-span-2"><label htmlFor="c-email" className="label">Email Address (Optional)</label><input id="c-email" type="email" className="field" value={f.email} onChange={set("email")} autoComplete="email" /></div>
        <div className="sm:col-span-2"><label htmlFor="c-sub" className="label">Subject</label><input id="c-sub" className="field" value={f.subject} onChange={set("subject")} placeholder="e.g. Stone ground flour order inquiry" /></div>
        <div className="sm:col-span-2"><label htmlFor="c-msg" className="label">Message *</label><textarea id="c-msg" rows={5} className="field" value={f.message} onChange={set("message")} placeholder="Tell us about your requirements or questions..." /></div>
      </div>
      {err && <p role="alert" className="text-sm font-semibold text-destructive">{err}</p>}
      <div className="flex flex-wrap gap-3">
        <button disabled={state === "sending"} className="btn btn-primary">{state === "sending" && <Loader2 className="size-4 animate-spin" />}Send message</button>
        <a href={waLink(wa)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost text-forest-800"><MessageCircle className="size-4" />Send via WhatsApp</a>
      </div>
    </form>
  );
}
