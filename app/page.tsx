"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Sparkles,
  Copy,
  Check,
  Lock,
  Unlock,
  ArrowRight,
  X,
  Mail,
  Zap,
} from "lucide-react";

// Optional: Paste your Beehiiv Publication ID (e.g., "pub_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx")
// Leave empty to still unlock locally and redirect cleanly without errors.
const BEEHIIV_PUBLICATION_ID = "";
const SITE_URL = "https://my-hook-generator.vercel.app";

type Platform = "X (Twitter)" | "LinkedIn" | "Both";
type HookStyle =
  | "All Styles"
  | "Contrarian"
  | "Proof & Story"
  | "Mistake & Warning"
  | "Actionable System"
  | "Curiosity & List";

interface GeneratedHook {
  style: Exclude<HookStyle, "All Styles">;
  text: string;
}

const HOOK_TEMPLATES: { style: Exclude<HookStyle, "All Styles">; template: string }[] = [
  {
    style: "Contrarian",
    template: "Unpopular opinion: {topic} isn't dead. Most {role}s just treat it like it's 2019.",
  },
  {
    style: "Contrarian",
    template: "Stop posting daily about {topic}. It's not the reason you're stuck with {pain}.",
  },
  {
    style: "Contrarian",
    template: 'Everyone says "be consistent" in {topic}. Consistency without a point of view is just noise.',
  },
  {
    style: "Contrarian",
    template: "Hot take: you don't need more followers for {topic}. You need a sharper offer.",
  },
  {
    style: "Proof & Story",
    template: "6 months ago I was a {role} struggling with {pain}. Today it's a non-issue. What changed:",
  },
  {
    style: "Proof & Story",
    template: "I analyzed 100 top {topic} posts. Here are the 5 patterns they all share:",
  },
  {
    style: "Proof & Story",
    template: "Before: {pain}. After: a repeatable {topic} system. The 4 steps in between:",
  },
  {
    style: "Proof & Story",
    template: "I tested 50 hooks for {topic} content. Only 3 consistently worked. Here they are:",
  },
  {
    style: "Mistake & Warning",
    template: "The #1 mistake {role}s make in {topic} (and why it quietly kills growth):",
  },
  {
    style: "Mistake & Warning",
    template: "If you're a {role} dealing with {pain}, you're probably making this mistake:",
  },
  {
    style: "Mistake & Warning",
    template: "Warning: this {topic} habit feels productive but guarantees {pain}.",
  },
  {
    style: "Mistake & Warning",
    template: "7 red flags your {topic} strategy is broken (number 4 is the most common):",
  },
  {
    style: "Actionable System",
    template: "My 5-step {topic} system for {role}s who want to beat {pain}:",
  },
  {
    style: "Actionable System",
    template: "Steal my {topic} content framework. It takes 30 minutes a week:",
  },
  {
    style: "Actionable System",
    template: "Want to fix {pain}? Run this 3-part {topic} routine for 14 days:",
  },
  {
    style: "Actionable System",
    template: "Here's my zero-fluff {topic} workflow, from blank page to published in 20 minutes:",
  },
  {
    style: "Curiosity & List",
    template: "8 harsh truths about {topic} every {role} learns the hard way:",
  },
  {
    style: "Curiosity & List",
    template: "What top 1% {role}s do differently in {topic} (that beginners completely miss):",
  },
  {
    style: "Curiosity & List",
    template: "Read this if you're tired of {pain} in {topic}:",
  },
  {
    style: "Curiosity & List",
    template: "Most {role}s overcomplicate {topic}. Here's the 4-line version that actually works:",
  },
];

const FREE_LIMIT = 3;

function HookGeneratorContent() {
  const searchParams = useSearchParams();

  const [topic, setTopic] = useState("");
  const [role, setRole] = useState("");
  const [pain, setPain] = useState("");
  const [platform, setPlatform] = useState<Platform>("Both");
  const [style, setStyle] = useState<HookStyle>("All Styles");

  const [results, setResults] = useState<GeneratedHook[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const [usageCount, setUsageCount] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [justUnlocked, setJustUnlocked] = useState(false);

  useEffect(() => {
    const savedUnlocked = localStorage.getItem("tooldrop_hooks_unlocked") === "true";
    const savedCount = Number(localStorage.getItem("tooldrop_hooks_count") || "0");
    const queryUnlocked = searchParams.get("unlocked") === "1";

    if (queryUnlocked) {
      localStorage.setItem("tooldrop_hooks_unlocked", "true");
      setIsUnlocked(true);
    } else {
      setIsUnlocked(savedUnlocked);
    }
    setUsageCount(savedCount);
  }, [searchParams]);

  const generateHooks = () => {
    if (!isUnlocked && usageCount >= FREE_LIMIT) {
      setShowModal(true);
      return;
    }

    const cleanTopic = topic.trim() || "content creation";
    const cleanRole = role.trim() || "creator";
    const cleanPain = pain.trim() || "low engagement";

    const pool =
      style === "All Styles"
        ? HOOK_TEMPLATES
        : HOOK_TEMPLATES.filter((item) => item.style === style);

    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);

    const formatted: GeneratedHook[] = shuffled.map((item) => {
      let text = item.template
        .replace(/\{topic\}/g, cleanTopic)
        .replace(/\{role\}/g, cleanRole)
        .replace(/\{pain\}/g, cleanPain);

      if (platform === "LinkedIn") {
        text = `${text}

(Here is what actually works ↓)`;
      } else if (platform === "X (Twitter)") {
        text = `${text} 🧵`;
      }

      return { style: item.style, text };
    });

    setResults(formatted);

    if (!isUnlocked) {
      const nextCount = usageCount + 1;
      setUsageCount(nextCount);
      localStorage.setItem("tooldrop_hooks_count", String(nextCount));
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);

    try {
      // If Beehiiv Publication ID is configured, submit silently via no-cors form endpoint
      if (BEEHIIV_PUBLICATION_ID) {
        const formData = new URLSearchParams();
        formData.append("email", trimmedEmail);
        formData.append("utm_source", "tooldrop_hook_generator");
        formData.append("referring_site", SITE_URL);

        await fetch(
          `https://embeds.beehiiv.com/api/v1/publications/${BEEHIIV_PUBLICATION_ID}/subscriptions`,
          {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: formData.toString(),
          }
        );
      }
    } catch {
      // Ignore network CORS errors so user is never blocked from unlocking
    } finally {
      localStorage.setItem("tooldrop_hooks_unlocked", "true");
      localStorage.setItem("tooldrop_subscriber_email", trimmedEmail);
      setIsUnlocked(true);
      setSubmitting(false);
      setJustUnlocked(true);
    }
  };

  return (
    <main className="min-h-screen bg-[#0B0F17] font-sans text-slate-100 [background-image:radial-gradient(60%_40%_at_50%_0%,rgba(34,211,238,0.12),transparent),radial-gradient(40%_30%_at_90%_10%,rgba(217,70,239,0.10),transparent)]">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:py-16">
        {/* Top Bar */}
        <nav className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-white px-2.5 py-1 text-sm font-extrabold tracking-tight text-slate-950">
              ToolDrop
            </span>
            <span className="text-xs text-slate-400">Free Micro-Tools</span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/templates"
              className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/50 hover:text-white"
            >
              52 Hook Templates →
            </a>

            {isUnlocked ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
                <Unlock size={13} /> Unlimited Unlocked
              </span>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300 transition hover:bg-cyan-400/20"
              >
                <Lock size={13} /> {Math.max(0, FREE_LIMIT - usageCount)} free uses left
              </button>
            )}
          </div>
        </nav>

        {/* Hero */}
        <header className="mt-10 text-center sm:mt-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1 text-xs font-medium text-cyan-300">
            <Zap size={13} /> Viral X &amp; LinkedIn Hook Generator
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Stop Writing Boring First Lines.
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-slate-400">
            Enter your topic, audience, and pain point to generate proven, high-converting hooks in seconds—no fluff, no signup required to start.
          </p>
        </header>

        {/* Generator Card */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl backdrop-blur sm:p-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                Your Topic / Niche
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. AI automation, cold email"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0F17]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                Target Audience / Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. solo founder, designer"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0F17]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-slate-400">
                Biggest Pain Point
              </label>
              <input
                type="text"
                value={pain}
                onChange={(e) => setPain(e.target.value)}
                placeholder="e.g. zero leads, burnout"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B0F17]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Platform & Style Selectors */}
          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Platform:</span>
              {(["Both", "X (Twitter)", "LinkedIn"] as Platform[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    platform === p
                      ? "bg-cyan-400 font-semibold text-slate-950"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Angle:</span>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as HookStyle)}
                className="rounded-lg border border-white/10 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-200 outline-none focus:border-cyan-400"
              >
                <option value="All Styles">All Hook Styles</option>
                <option value="Contrarian">Contrarian</option>
                <option value="Proof & Story">Proof &amp; Story</option>
                <option value="Mistake & Warning">Mistake &amp; Warning</option>
                <option value="Actionable System">Actionable System</option>
                <option value="Curiosity & List">Curiosity &amp; List</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={generateHooks}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            <Sparkles size={16} />
            {!isUnlocked && usageCount >= FREE_LIMIT
              ? "Unlock Unlimited Generations (Free)"
              : "Generate 6 Viral Hooks"}
          </button>
        </section>

        {/* Results */}
        {results.length > 0 && (
          <section className="mt-8 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Generated Hooks
              </h2>
              {!isUnlocked && (
                <button
                  onClick={() => setShowModal(true)}
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200"
                >
                  Get 52+ Templates Free →
                </button>
              )}
            </div>

            {results.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-cyan-300/80">
                    {item.style}
                  </span>
                  <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-slate-100">
                    {item.text}
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(item.text, idx)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0F17]/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check size={14} className="text-emerald-400" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={14} /> Copy
                    </>
                  )}
                </button>
              </div>
            ))}
          </section>
        )}

        {/* Footer */}
        <footer className="mt-16 border-t border-white/10 pt-6 text-center text-xs text-slate-500">
          Built by <span className="font-semibold text-slate-300">ToolDrop</span> · Simple, free micro-tools with zero fluff.
        </footer>
      </div>

      {/* Email Unlock Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#111827] p-6 shadow-2xl sm:p-7">
            <button
              onClick={() => {
                setShowModal(false);
                setJustUnlocked(false);
              }}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>

            {!justUnlocked ? (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
                  <Mail size={13} /> Free Instant Unlock
                </span>
                <h3 className="mt-4 text-2xl font-bold text-white">
                  Unlock Unlimited Hooks + 52 Swipe Templates
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Drop your email to unlock unlimited generations right away and get instant access to our 52 plug-and-play viral hook templates.
                </p>

                <form onSubmit={handleUnlockSubmit} className="mt-5 space-y-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-[#0B0F17] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-cyan-400"
                  />
                  {emailError && (
                    <p className="text-xs text-rose-400">{emailError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
                  >
                    {submitting ? "Unlocking..." : "Unlock Unlimited Access"}
                    <ArrowRight size={16} />
                  </button>
                </form>
                <p className="mt-3 text-center text-[11px] text-slate-500">
                  Zero spam. Only notified when ToolDrop ships a new free tool.
                </p>
              </>
            ) : (
              <div className="py-2 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400">
                  <Check size={24} />
                </div>
                <h3 className="mt-4 text-2xl font-bold text-white">
                  You&apos;re Unlocked!
                </h3>
                <p className="mt-2 text-sm text-slate-400">
                  Unlimited hook generation is now active. You can also open the full 52-template swipe file right now:
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <a
                    href="/templates"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
                  >
                    Open 52 Viral Hook Templates <ArrowRight size={16} />
                  </a>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setJustUnlocked(false);
                    }}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-300 hover:bg-white/10"
                  >
                    Back to Generator
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0F17] p-10 text-center text-sm text-slate-400">
          Loading ToolDrop Hook Generator...
        </div>
      }
    >
      <HookGeneratorContent />
    </Suspense>
  );
}
