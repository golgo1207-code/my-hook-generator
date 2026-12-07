"use client";
// app/page.tsx — single-file version. Needs: npm i framer-motion lucide-react
import { useMemo, useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Shuffle, Download, X, CheckCircle2 } from "lucide-react";

type Angle = "contrarian" | "proof" | "mistake" | "system";

const ANGLES: { id: Angle; label: string }[] = [
  { id: "contrarian", label: "Contrarian" },
  { id: "proof", label: "Proof & Transformation" },
  { id: "mistake", label: "Mistake & Warning" },
  { id: "system", label: "Actionable System" },
];

// Placeholders: [Topic] [Role] [PainPoint]
const HOOKS: Record<Angle, string[]> = {
  contrarian: [
    "Unpopular opinion: [Topic] isn't dead. Most [Role]s just treat it like it's 2019.",
    "Stop posting daily about [Topic]. It's not the reason you're stuck with [PainPoint].",
    'Everyone says "be consistent" in [Topic]. Consistency without a point of view is just noise.',
    "The best [Topic] advice I ever got: do less. [PainPoint] is a focus problem, not an effort problem.",
    "Hot take: you don't need more followers for [Topic]. You need a sharper offer.",
    "Most [Role]s obsess over tools. The ones winning at [Topic] obsess over distribution.",
    "I quit chasing trends in [Topic]. [PainPoint] disappeared within 60 days.",
    "Your [Topic] content isn't boring. It's just written for everyone, which means no one.",
    "Controversial: copying top [Topic] creators will keep you stuck with [PainPoint].",
    "Nobody tells [Role]s this about [Topic]: reach is a vanity metric, replies are the real signal.",
    "[Topic] doesn't reward the smartest [Role]. It rewards the one who ships the most.",
  ],
  proof: [
    "I went from 0 to 10,000 followers in [Topic] in 90 days. Here's the exact playbook:",
    "6 months ago I was a [Role] struggling with [PainPoint]. Today it's a non-issue. What changed:",
    "I analyzed 100 top [Topic] posts. Here are the 5 patterns they all share:",
    "How one simple [Topic] tweak took me from 200 to 20,000 impressions per post:",
    "I made my first $1,000 in [Topic] with a 300-word post. Here's the breakdown:",
    "3 years as a [Role] in [Topic] taught me more than any course. The condensed version:",
    "Before: [PainPoint]. After: a repeatable [Topic] system. The 4 steps in between:",
    "I tested 50 hooks for [Topic] content. Only 3 consistently worked. Here they are:",
    "From 0 clients to fully booked as a [Role] in [Topic]. No ads, no cold DMs. How:",
    "I spent $0 on ads and still grew my [Topic] audience 4x this year. The full story:",
    "A [Role] in [Topic] asked me how I beat [PainPoint]. My answer went viral. Here it is:",
  ],
  mistake: [
    "The #1 mistake [Role]s make in [Topic] (and why it quietly kills growth):",
    "If you're a [Role] dealing with [PainPoint], you're probably making this mistake:",
    "Stop doing this in [Topic] immediately. I wasted 2 years on it:",
    "5 [Topic] mistakes that cost me thousands. Avoid them:",
    "Warning: this [Topic] habit feels productive but guarantees [PainPoint].",
    "I'm embarrassed by how long I ignored this in [Topic]. Don't repeat my mistake:",
    "Most [Role]s fail at [Topic] for one boring reason. It's not what you think:",
    "You're not failing at [Topic]. You're just avoiding the one thing that fixes [PainPoint].",
    "The silent [Topic] killer nobody talks about: optimizing for likes instead of leads.",
    "Please don't start [Topic] before reading this. It would've saved me a year:",
    "7 red flags your [Topic] strategy is broken (number 4 is the most common):",
  ],
  system: [
    "My 5-step [Topic] system for [Role]s who want to beat [PainPoint]:",
    "Steal my [Topic] content framework. It takes 30 minutes a week:",
    "The [Topic] checklist I wish I had on day one:",
    "Want to fix [PainPoint]? Run this 3-part [Topic] routine for 14 days:",
    "A simple weekly [Topic] schedule for busy [Role]s. Copy it:",
    "7 [Topic] prompts that never fail when you're out of ideas. Save this:",
    "The exact [Topic] template I use to turn one idea into 10 posts:",
    "How to build a [Topic] audience in 30 minutes a day. The full breakdown:",
    "The 1-1-1 method for [Topic]: 1 insight, 1 story, 1 CTA. Here's how to use it:",
    "10 [Topic] resources every [Role] should bookmark right now:",
    "Here's my zero-fluff [Topic] workflow, from blank page to published in 20 minutes:",
  ],
};

function fillTemplate(t: string, v: { topic: string; role: string; pain: string }) {
  return t
    .replaceAll("[Topic]", v.topic.trim() || "your niche")
    .replaceAll("[Role]", (v.role.trim() || "creator").toLowerCase())
    .replaceAll("[PainPoint]", v.pain.trim() || "slow growth");
}

const TAGS = ["Email Marketing", "Solopreneurship", "SaaS", "Fitness", "Creator Economy", "Ecommerce"];

function Typewriter({ text }: { text: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const id = setInterval(() => setN((c) => (c >= text.length ? (clearInterval(id), c) : c + 3)), 12);
    return () => clearInterval(id);
  }, [text]);
  return <>{text.slice(0, n)}</>;
}

const field =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/20";

const FREE_COPIES = 2;
const COPY_KEY = "hookCopyCount";
const UNLOCK_KEY = "hookUnlocked";
const BEEHIIV_FORM_ID = "d3ca1589-43c8-4133-a73e-45664a217afd";

function HookGenerator({
  unlocked,
  onExport,
  onLimit,
}: {
  unlocked: boolean;
  onExport: () => void;
  onLimit: () => void;
}) {
  const [topic, setTopic] = useState("Email Marketing");
  const [role, setRole] = useState("");
  const [pain, setPain] = useState("");
  const [angle, setAngle] = useState<Angle>("contrarian");
  const [seed, setSeed] = useState(0);
  const [platform, setPlatform] = useState<"x" | "linkedin">("x");
  const [copied, setCopied] = useState<number | null>(null);
  const [copyCount, setCopyCount] = useState(0);

  useEffect(() => {
    try {
      const n = Number(localStorage.getItem(COPY_KEY));
      if (n > 0) setCopyCount(n);
    } catch {}
  }, []);

  // Derive the 4 hook templates for the active angle & seed so typing topic/role/pain updates
  // keywords across all 4 cards simultaneously without reshuffling templates or re-mounting cards.
  const hooks = useMemo(() => {
    const pool = HOOKS[angle];
    const start = (seed * 4) % pool.length;
    return Array.from({ length: 4 }, (_, i) => pool[(start + i) % pool.length]).map((t) =>
      fillTemplate(t, { topic, role, pain })
    );
  }, [angle, seed, topic, role, pain]);

  const copy = async (text: string, i: number) => {
    if (!unlocked && copyCount >= FREE_COPIES) {
      onLimit();
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    if (!unlocked) {
      const next = copyCount + 1;
      setCopyCount(next);
      try {
        localStorage.setItem(COPY_KEY, String(next));
      } catch {}
    }
    setCopied(i);
    setTimeout(() => setCopied(null), 1400);
  };

  return (
    <section id="generator" className="mx-auto max-w-5xl px-4 py-10">
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_0_60px_-20px_rgba(34,211,238,0.35)] backdrop-blur-xl sm:p-7">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="sm:col-span-3">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">Topic / niche</span>
            <input
              className={field}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Email Marketing"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {TAGS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTopic(t)}
                  className={`rounded-full border px-3 py-1 text-xs transition ${
                    topic === t
                      ? "border-cyan-400/70 bg-cyan-400/15 text-cyan-200"
                      : "border-white/10 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-medium text-slate-300">Your role (optional)</span>
            <input
              className={field}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Freelancer, Founder..."
            />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium text-slate-300">Pain point (optional)</span>
            <input
              className={field}
              value={pain}
              onChange={(e) => setPain(e.target.value)}
              placeholder="low open rates, zero traction..."
            />
          </label>
        </div>

        <div role="tablist" className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {ANGLES.map((a) => (
            <button
              key={a.id}
              role="tab"
              aria-selected={angle === a.id}
              onClick={() => {
                setAngle(a.id);
                setSeed(0);
              }}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm transition ${
                angle === a.id
                  ? "bg-cyan-400 font-semibold text-slate-950"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {a.label}
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div className="flex rounded-lg bg-white/5 p-1 text-xs">
            {(["x", "linkedin"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPlatform(p)}
                className={`rounded-md px-3 py-1 ${
                  platform === p ? "bg-white/15 text-white" : "text-slate-400"
                }`}
              >
                {p === "x" ? "Preview on X" : "Preview on LinkedIn"}
              </button>
            ))}
          </div>
          <button
            onClick={() => setSeed((s) => s + 1)}
            className="flex items-center gap-1.5 text-sm text-cyan-300 hover:text-cyan-200"
          >
            <Shuffle size={15} /> More hooks
          </button>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {hooks.map((h, i) => (
              <motion.article
                key={`${angle}-${seed}-${i}`}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, delay: i * 0.04 }}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#0B0F17]/70 p-4"
              >
                <div className={platform === "x" ? "" : "rounded-lg bg-white/[0.03] p-3"}>
                  <div className="mb-2 flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-400 to-fuchsia-500" />
                    <div className="leading-tight">
                      <p className="text-sm font-semibold text-white">You</p>
                      <p className="text-xs text-slate-500">
                        {platform === "x" ? "@yourhandle · now" : "Creator · 1st · now"}
                      </p>
                    </div>
                  </div>
                  <p className="min-h-[4.5rem] text-[15px] leading-relaxed text-slate-100">
                    <Typewriter text={h} />
                  </p>
                </div>
                <button
                  onClick={() => copy(h, i)}
                  className="mt-3 inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  {copied === i ? (
                    <>
                      <Check size={15} className="text-emerald-400" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={15} /> Copy hook
                    </>
                  )}
                </button>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        <button
          onClick={onExport}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-fuchsia-500 px-5 py-3 font-semibold text-slate-950 transition hover:brightness-110"
        >
          <Download size={18} /> Export all 50+ hook templates (PDF)
        </button>
      </div>
    </section>
  );
}

function BeehiivFormEmbed({ open, instanceKey }: { open: boolean; instanceKey: number }) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!open || !host) return;

    let cancelled = false;

    const cleanup = () => {
      host.innerHTML = "";
      document
        .querySelectorAll('script[src*="subscribe-forms.beehiiv.com"]')
        .forEach((s) => s.remove());
    };

    cleanup();

    const iframe = document.createElement("iframe");
    iframe.src = `https://subscribe-forms.beehiiv.com/${BEEHIIV_FORM_ID}`;
    iframe.style.width = "100%";
    iframe.style.height = "320px";
    iframe.style.border = "none";
    iframe.style.display = "block";
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("title", "HookLab Subscribe Form");

    if (!cancelled) {
      host.appendChild(iframe);
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [open, instanceKey]);

  return <div ref={hostRef} className="min-h-[320px] w-full" />;
}

function EmailModal({
  open,
  instanceKey,
  onClose,
  limit = false,
}: {
  open: boolean;
  instanceKey: number;
  onClose: () => void;
  limit?: boolean;
}) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Get the Viral Hook Bible"
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#0F1522] p-6 shadow-[0_0_80px_-20px_rgba(217,70,239,0.5)] sm:p-7"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 rounded-md p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
            <h3 className="pr-6 text-xl font-semibold text-white">
              {limit
                ? "You've unlocked your 2 free hooks! Enter your email to unlock unlimited copy-paste & the 2026 Viral Hook Bible (PDF)."
                : "Get the 2026 Viral Hook Bible & Creator Growth Playbook (PDF)"}
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {[
                "50+ proven framework formulas",
                "X algorithm breakdown",
                "Zero spam. Unsubscribe anytime.",
              ].map((b) => (
                <li key={b} className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-cyan-400" />
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-5 overflow-hidden rounded-xl bg-white">
              <BeehiivFormEmbed open={open} instanceKey={instanceKey} />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Home() {
  const [open, setOpen] = useState(false);
  const [modalKey, setModalKey] = useState(0);
  const [limit, setLimit] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("unlocked") === "1" || localStorage.getItem(UNLOCK_KEY) === "true") {
        setUnlocked(true);
        localStorage.setItem(UNLOCK_KEY, "true");
        if (params.has("unlocked")) {
          window.history.replaceState({}, "", window.location.pathname);
        }
      }
    } catch {}
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => {
      setNotice((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleExportClick = () => {
    if (unlocked) {
      showNotice("Unlocked! Check your email inbox for the 50+ Hook Templates PDF.");
      return;
    }
    setLimit(false);
    setModalKey((k) => k + 1);
    setOpen(true);
  };

  const handleLimitClick = () => {
    if (unlocked) return;
    setLimit(true);
    setModalKey((k) => k + 1);
    setOpen(true);
  };

  const handleProClick = () => {
    if (unlocked) {
      showNotice("Pro copywriting matrix is already unlocked on your account.");
      return;
    }
    setLimit(false);
    setModalKey((k) => k + 1);
    setOpen(true);
  };

  return (
    <main className="min-h-screen bg-[#0B0F17] font-sans text-slate-100 [background-image:radial-gradient(60%_40%_at_50%_0%,rgba(34,211,238,0.12),transparent),radial-gradient(40%_30%_at_90%_10%,rgba(217,70,239,0.10),transparent)]">
      {notice && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-cyan-400/40 bg-[#0F1522] px-4 py-3 text-sm text-cyan-200 shadow-lg">
          {notice}
        </div>
      )}
      <header className="mx-auto max-w-4xl px-4 pb-4 pt-16 text-center sm:pt-24">
        <h1 className="text-balance text-4xl font-bold tracking-tight text-white sm:text-6xl">
          Generate Viral X &amp; LinkedIn Hooks in 0.1s (Without AI Fluff)
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-400">
          Stop struggling with blank page syndrome. Select your topic, pick a psychological angle, and get proven viral hooks instantly.
        </p>
      </header>
      <HookGenerator
        unlocked={unlocked}
        onExport={handleExportClick}
        onLimit={handleLimitClick}
      />
      <footer className="px-4 py-12 text-center text-sm text-slate-500">
        <button
          onClick={handleProClick}
          className="text-cyan-300 underline-offset-4 hover:underline"
        >
          Unlock the Pro copywriting matrix
        </button>
      </footer>
      <EmailModal
        open={open}
        instanceKey={modalKey}
        limit={limit}
        onClose={() => setOpen(false)}
      />
    </main>
  );
}
