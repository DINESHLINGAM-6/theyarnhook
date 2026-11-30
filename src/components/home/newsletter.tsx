"use client";

import Link from "next/link";
import { Mail, ArrowRight, Check } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="blob -top-[100px] left-[-80px] h-[500px] w-[500px] rounded-full bg-desire-tint/35 mix-blend-multiply" />
        <div className="blob bottom-[-60px] right-[-40px] h-[400px] w-[400px] rounded-full bg-plush-tint/25 mix-blend-multiply" />
      </div>

      <div className="container-x relative z-10 mx-auto max-w-2xl">
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="subscribed"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-2xl border border-line bg-paper p-8 text-center shadow-card"
              role="status"
              aria-live="polite"
            >
              <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-3.5 py-1 text-xs font-semibold text-success">
                <Check size={14} aria-hidden />
                You&apos;re on the studio list
              </div>
              <h2 className="display text-3xl text-ink sm:text-4xl">Thanks for joining us ♡</h2>
              <p className="mt-3 text-sm text-ink-soft">
                We&apos;ll write to <span className="font-mono font-medium text-ink">{email}</span> when new
                dye lots, shade codes and small-batch drops arrive.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-ivory shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-crimson"
              >
                Browse the yarns <ArrowRight size={16} aria-hidden />
              </Link>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={reduce ? false : { opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="rounded-2xl border border-line/80 bg-paper/85 p-6 shadow-soft backdrop-blur sm:p-10"
            >
              <div className="mb-6 text-center">
                <p className="kicker">Studio notes</p>
                <h2 className="display mt-2 text-3xl text-ink sm:text-4xl">First dibs on new dye lots.</h2>
                <p className="mt-3 text-sm text-ink-soft">
                  Early access to restocks, crochet patterns and seasonal Desire drops.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <div className="relative flex-1">
                  <Mail size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft" aria-hidden />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    aria-label="Email address for dye lot updates"
                    required
                    className="h-12 w-full rounded-xl border border-line bg-paper px-4 pl-10 text-sm text-ink placeholder:text-muted transition-colors focus:border-crimson focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-espresso px-7 text-sm font-semibold text-ivory shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:bg-crimson hover:shadow-card active:scale-[0.98] focus-ring-rich"
                >
                  Join <ArrowRight size={16} aria-hidden />
                </button>
              </div>

              <p className="mt-4 text-center text-[11px] text-muted">
                No spam. Unsubscribe anytime.
              </p>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
