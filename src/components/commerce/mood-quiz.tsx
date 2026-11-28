"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, CheckCircle2, MapPin, MessageCircle } from "lucide-react";
import { collections } from "@/lib/commerce/data";
import { cn } from "@/lib/utils";
import type { CollectionId } from "@/lib/commerce/types";

const QUIZ_STEPS = [
  {
    q: "What light are you crocheting in?",
    options: [
      { label: "Warm candlelight & evening drama", target: "desire" as CollectionId },
      { label: "Slow Sunday café mornings", target: "milka" as CollectionId },
      { label: "Bright pastel afternoon airiness", target: "souffle" as CollectionId },
      { label: "Late-night velvet indulgence", target: "plush-luxe" as CollectionId },
    ],
  },
  {
    q: "Which stitch finish speaks to your hands?",
    options: [
      { label: "Silky sheen & sculpted drape", target: "desire" as CollectionId },
      { label: "Matte, rounded & forgiving cotton", target: "milka" as CollectionId },
      { label: "Cloud-soft lofty bounce", target: "souffle" as CollectionId },
      { label: "Plush chenille with heirloom weight", target: "plush-luxe" as CollectionId },
    ],
  },
];

export function MatchMyMoodQuiz() {
  const [step, setStep] = useState(0);
  const [votes, setVotes] = useState<CollectionId[]>([]);

  const choose = (target: CollectionId) => {
    const next = [...votes, target];
    setVotes(next);
    setStep((s) => s + 1);
  };

  const winnerId: CollectionId =
    votes.length === 2 && votes[0] === votes[1] ? votes[0] : (votes[votes.length - 1] ?? "desire");
  const winner = collections.find((c) => c.id === winnerId) ?? collections[0];

  return (
    <div className="rounded-2xl border border-line bg-paper p-6 shadow-soft sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson">
          <Sparkles size={14} aria-hidden />
          Match My Mood
        </span>
        {step > 0 ? (
          <button
            type="button"
            onClick={() => {
              setStep(0);
              setVotes([]);
            }}
            className="text-xs text-muted underline underline-offset-4 hover:text-ink"
          >
            Retake
          </button>
        ) : null}
      </div>

      {step < QUIZ_STEPS.length ? (
        <div className="mt-4">
          <h3 className="font-display text-2xl text-ink">{QUIZ_STEPS[step].q}</h3>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {QUIZ_STEPS[step].options.map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => choose(opt.target)}
                className="cursor-pointer rounded-xl border border-line bg-ivory/60 px-4 py-3 text-left text-sm font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-crimson hover:bg-desire-tint/40 focus-ring-rich"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          className="mt-4 flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center"
          style={{ backgroundColor: winner.accent.tint, color: winner.accent.ink }}
        >
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <CheckCircle2 size={14} aria-hidden /> Your Studio Match
            </p>
            <h3 className="display mt-1 text-3xl">{winner.name}</h3>
            <p className="mt-1 text-sm opacity-90">{winner.description}</p>
          </div>
          <Link
            href={`/collections/${winner.slug}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold shadow-soft"
            style={{ backgroundColor: winner.accent.solid, color: winner.accent.on }}
          >
            Enter {winner.name} <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}

export function DeliveryAndHelpWidget() {
  const [pin, setPin] = useState("");
  const [eta, setEta] = useState<string | null>(null);

  const checkPin = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pin.replace(/\D/g, "");
    if (clean.length !== 6) {
      setEta("Enter a valid 6-digit Indian pincode.");
      return;
    }
    if (clean.startsWith("560")) {
      setEta("Bengaluru Express: Delivery in 1–2 working days (COD & UPI available).");
    } else if (/^[14567]/.test(clean)) {
      setEta("Metro Air Dispatch: Delivery in 2–3 working days · Free over ₹999.");
    } else {
      setEta("Standard India Post / Surface: Delivery in 4–5 working days.");
    }
  };

  return (
    <div className="mt-6 space-y-3 rounded-xl border border-line bg-ivory/50 p-4">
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
          placeholder="560038"
          className="w-24 rounded-md border border-line bg-paper px-2.5 py-1 font-mono text-xs text-ink"
        />
        <button
          type="submit"
          className="rounded-md bg-ink px-3 py-1 text-xs font-semibold text-ivory transition hover:bg-crimson"
        >
          Check
        </button>
      </form>
      {eta ? <p className="text-xs text-ink-soft">{eta}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2.5 text-[11px] text-ink-soft">
        <span>UPI (GPay/PhonePe) · Cards · Cash on Delivery</span>
        <a
          href="https://wa.me/918000000000?text=Hi%20TheYarnHook%20Studio!%20Help%20me%20choose%20a%20yarn%20shade."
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
