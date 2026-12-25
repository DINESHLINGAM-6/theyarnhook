"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles, CheckCircle2, MapPin, MessageCircle } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import type { CollectionId } from "@/lib/commerce/types";

const QUIZ_STEPS = [
  {
    q: "What are you crafting next?",
    options: [
      { label: "Tight amigurumi plushies & bouquets", target: "imported-milk-cotton" as CollectionId },
      { label: "Dreamy baby pastels & bows", target: "cotton-candy" as CollectionId },
      { label: "Rich everyday cardigans & shawls", target: "desire" as CollectionId },
      { label: "Warm café-toned blankets & scarves", target: "milka" as CollectionId },
      { label: "Structured totes, baskets & coasters", target: "t-shirt-yarn" as CollectionId },
    ],
  },
  {
    q: "Which stitch finish speaks to your hands?",
    options: [
      { label: "Clean matte 5-ply definition", target: "imported-milk-cotton" as CollectionId },
      { label: "Cloud-soft lofty bounce", target: "souffle" as CollectionId },
      { label: "Spun-sugar pastel lightness", target: "cotton-candy" as CollectionId },
      { label: "Plush chenille velvet luxury", target: "plush-luxe" as CollectionId },
      { label: "Crisp breathable combed cotton", target: "cotton-delight" as CollectionId },
    ],
  },
];

export function MatchMyMoodQuiz() {
  const [step, setStep] = useState(0);
  const [votes, setVotes] = useState<CollectionId[]>([]);
  const reduce = useReducedMotion();

  const choose = (target: CollectionId) => {
    const next = [...votes, target];
    setVotes(next);
    setStep((s) => s + 1);
  };

  const winnerId: CollectionId =
    votes.length === 2 && votes[0] === votes[1] ? votes[0] : (votes[votes.length - 1] ?? "desire");
  const winner = collections.find((c) => c.id === winnerId) ?? collections[0];

  return (
    <div className="pop-card rounded-3xl p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-espresso bg-desire-tint px-3 py-1 font-pop text-xs font-bold text-crimson">
            <Sparkles size={14} aria-hidden />
            Match My Mood
          </span>
          {step < QUIZ_STEPS.length ? (
            <span className="rounded-full bg-oat/70 px-2.5 py-0.5 font-mono text-[10px] font-medium text-ink-soft">
              Step {step + 1} / {QUIZ_STEPS.length}
            </span>
          ) : null}
        </div>
        {step > 0 ? (
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setVotes([]);
            }}
            className="cursor-pointer text-xs font-medium text-muted underline underline-offset-4 hover:text-ink"
          >
            Retake quiz
          </button>
        ) : null}
      </div>

      <AnimatePresence mode="wait">
        {step < QUIZ_STEPS.length ? (
          <motion.div
            key={`step-${step}`}
            initial={reduce ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4"
          >
            <h3 className="font-display text-2xl text-ink sm:text-3xl">{QUIZ_STEPS[step].q}</h3>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {QUIZ_STEPS[step].options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => choose(opt.target)}
                  className="group flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-line bg-ivory/60 px-4 py-3 text-left text-sm font-medium text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-crimson hover:bg-desire-tint/40 active:scale-[0.98] focus-ring-rich"
                >
                  <span>{opt.label}</span>
                  <ArrowRight size={14} className="shrink-0 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden />
                </button>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={reduce ? false : { opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:p-6"
            style={{ backgroundColor: winner.accent.tint, color: winner.accent.ink }}
          >
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <CheckCircle2 size={14} aria-hidden /> Your Studio Match
              </p>
              <h3 className="display mt-1 text-3xl sm:text-4xl">{winner.name}</h3>
              <p className="mt-1.5 max-w-xl text-sm opacity-90">{winner.description}</p>
            </div>
            <Link
              href={`/collections/${winner.slug}`}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-6 py-3 text-xs font-semibold shadow-soft transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: winner.accent.solid, color: winner.accent.on }}
            >
              Enter {winner.name} <ArrowRight size={14} aria-hidden />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function DeliveryAndHelpWidget() {
  const [pin, setPin] = useState("");
  const [eta, setEta] = useState<{ text: string; valid: boolean } | null>(null);

  const evaluatePin = (raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (clean.length !== 6) {
      setEta({ text: "Enter a valid 6-digit Indian pincode.", valid: false });
      return;
    }
    if (clean.startsWith("600")) {
      setEta({ text: "Chennai Express: Delivery in 1–2 working days (Pay by UPI).", valid: true });
    } else if (/^[14567]/.test(clean)) {
      setEta({ text: "Metro Air Dispatch: Delivery in 2–3 working days · Free over ₹999.", valid: true });
    } else {
      setEta({ text: "Standard India Post / Surface: Delivery in 4–5 working days.", valid: true });
    }
  };

  const checkPin = (e: React.FormEvent) => {
    e.preventDefault();
    evaluatePin(pin);
  };

  return (
    <div className="mt-6 space-y-3 rounded-xl border border-line bg-ivory/60 p-4">
      <form onSubmit={checkPin} className="flex flex-wrap items-center gap-2">
        <MapPin size={14} className="shrink-0 text-crimson" aria-hidden />
        <label htmlFor="pincode-input" className="text-xs font-medium text-ink">
          Delivery check
        </label>
        <input
          id="pincode-input"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="600041"
          className="h-8 w-24 rounded-md border border-line bg-paper px-2.5 font-mono text-xs text-ink focus:border-crimson focus:outline-none"
        />
        <button
          type="submit"
          className="h-8 cursor-pointer rounded-md bg-espresso px-3.5 text-xs font-semibold text-ivory transition-colors hover:bg-crimson"
        >
          Check
        </button>
        <div className="ml-auto flex items-center gap-1 text-[10px]">
          {[
            { city: "MAA", code: "600041" },
            { city: "BOM", code: "400001" },
          ].map((preset) => (
            <button
              key={preset.city}
              type="button"
              onClick={() => {
                setPin(preset.code);
                evaluatePin(preset.code);
              }}
              className="cursor-pointer rounded border border-line bg-paper px-1.5 py-0.5 font-mono text-muted transition-colors hover:border-ink/40 hover:text-ink"
            >
              {preset.city}
            </button>
          ))}
        </div>
      </form>
      {eta ? (
        <p className={`text-xs font-medium ${eta.valid ? "text-success" : "text-sale"}`}>
          {eta.text}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5 text-[11px] text-ink-soft">
        <span>Pay by UPI (GPay, PhonePe, Paytm &amp; QR) · Tracked Speed Post</span>
        <a
          href="https://wa.me/919840548758?text=Hi%20TheYarnHook%20Studio!%20Help%20me%20choose%20a%20yarn%20shade."
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-1 font-semibold text-crimson hover:underline"
        >
          <MessageCircle size={13} aria-hidden />
          WhatsApp shade help
        </a>
      </div>
    </div>
  );
}
