"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Copy, Check, ArrowRight, Sparkles, Lock, Unlock, X } from "lucide-react";

// Optional: Paste your Beehiiv Publication ID (e.g., "pub_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx")
const BEEHIIV_PUBLICATION_ID = "";
const SITE_URL = "https://my-hook-generator.vercel.app";

type Category =
  | "All"
  | "Contrarian"
  | "Proof & Story"
  | "Mistake & Warning"
  | "Actionable System"
  | "Curiosity & List";

interface HookItem {
  category: Exclude<Category, "All">;
  hook: string;
}

const HOOK_POOL: HookItem[] = [
  { category: "Contrarian", hook: "Unpopular opinion: [Topic] isn't dead. Most [Role]s just treat it like it's 2019." },
  { category: "Contrarian", hook: "Stop posting daily about [Topic]. It's not the reason you're stuck with [PainPoint]." },
  { category: "Contrarian", hook: 'Everyone says "be consistent" in [Topic]. Consistency without a point of view is just noise.' },
  { category: "Contrarian", hook: "Hot take: you don't need more followers for [Topic]. You need a sharper offer." },
  { category: "Proof & Story", hook: "6 months ago I was a [Role] struggling with [PainPoint]. Today it's a non-issue. What changed:" },
  { category: "Proof & Story", hook: "I analyzed 100 top [Topic] posts. Here are the 5 patterns they all share:" },
  { category: "Proof & Story", hook: "Before: [PainPoint]. After: a repeatable [Topic] system. The 4 steps in between:" },
  { category: "Proof & Story", hook: "I tested 50 hooks for [Topic] content. Only 3 consistently worked. Here they are:" },
  { category: "Mistake & Warning", hook: "The #1 mistake [Role]s make in [Topic] (and why it quietly kills growth):" },
  { category: "Mistake & Warning", hook: "If you're a [Role] dealing with [PainPoint], you're probably making this mistake:" },
  { category: "Mistake & Warning", hook: "Warning: this [Topic] habit feels productive but guarantees [PainPoint]." },
  { category: "Mistake & Warning", hook: "7 red flags your [Topic] strategy is broken (number 4 is the most common):" },
  { category: "Actionable System", hook: "My 5-step [Topic] system for [Role]s who want to beat [PainPoint]:" },
  { category: "Actionable System", hook: "Steal my [Topic] content framework. It takes 30 minutes a week:" },
  { category: "Actionable System", hook: "Want to fix [PainPoint]? Run this 3-part [Topic] routine for 14 days:" },
  { category: "Actionable System", hook: "Here's my zero-fluff [Topic] workflow, from blank page to published in 20 minutes:" },
  { category: "Curiosity & List", hook: "8 harsh truths about [Topic] every [Role] learns the hard way:" },
  { category: "Curiosity & List", hook: "What top 1% [Role]s do differently in [Topic] (that beginners completely miss):" },
  { category: "Curiosity & List", hook: "Read this if you're tired of [PainPoint] in [Topic]:" },
  { category: "Curiosity & List", hook: "Most [Role]s overcomplicate [Topic]. Here's the 4-line version that actually works:" },
];

const CATEGORIES: Category[] = [
  "All",
  "Contrarian",
  "Proof & Story",
  "Mistake & Warning",
  "Actionable System",
  "Curiosity & List",
];

const FREE_LIMIT = 3;

function GeneratorBody() {
  const searchParams = useSearchParams();

  const [topic, setTopic] = useState("");
  const [role, setRole] = useState("");
  const [painPoint, setPainPoint] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category>("All");

  const [generatedHooks, setGeneratedHooks] = useState<HookItem[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const [usesCount, setUsesCount] = useState(0);
  const [unlocked, setUnlocked] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [justUnlocked, setJustUnlocked] = useState(false);

  useEffect(() => {
    const queryUnlocked = searchParams.get("unlocked") === "1";
    const savedUnlocked = localStorage.getItem("tooldrop_unlocked") === "true";
    const savedCount = Number(localStorage.getItem("tooldrop_uses") || "0");

    if (queryUnlocked) {
      localStorage.setItem("tooldrop_unlocked", "true");
      setUnlocked(true);
    } else {
      setUnlocked(savedUnlocked);
    }
    setUsesCount(savedCount);
  }, [searchParams]);

  const handleGenerate = () => {
    if (!unlocked && usesCount >= FREE_LIMIT) {
      setModalOpen(true);
      return;
    }

    const cleanTopic = topic.trim() || "content creation";
    const cleanRole = role.trim() || "creator";
    const cleanPain = painPoint.trim() || "low engagement";

    const pool =
      selectedCategory === "All"
        ? HOOK_POOL
        : HOOK_POOL.filter((item) => item.category === selectedCategory);

    const picked = [...pool].sort(() => Math.random() - 0.5).slice(0, 6);

    const output = picked.map((item) => ({
      category: item.category,
      hook: item.hook
        .replace(/\[Topic\]/g, cleanTopic)
        .replace(/\[Role\]/g, cleanRole)
        .replace(/\[PainPoint\]/g, cleanPain),
    }));

    setGeneratedHooks(output);

    if (!unlocked) {
      const next = usesCount + 1;
      setUsesCount(next);
      localStorage.setItem("tooldrop_uses", String(next));
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1400);
  };

  // Email 送出後走站內相對路徑（/?unlocked=1 或 /templates），不再連回 localhost
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);

    try {
      if (BEEHIIV_PUBLICATION_ID) {
        const params = new URLSearchParams();
        params.append("email", trimmed);
        params.append("utm_source", "tooldrop_hook_generator");
        params.append("referring_site", SITE_URL);

        await fetch(
          `https://embeds.beehiiv.com/api/v1/publications/${BEEHIIV_PUBLICATION_ID}/subscriptions`,
          {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: params.toString(),
          }
        );
      }
    } catch {
      // Ignore network/CORS errors so user is never blocked
    } finally {
      localStorage.setItem("tooldrop_unlocked", "true");
      localStorage.setItem("tooldrop_email", trimmed);
      setUnlocked(true);
      setSubmitting(false);
      setJustUnlocked(true);
    }
  };

  return (
    <main className="min-h-screen bg-[#0B0F17] font-sans text-slate-100 [background-image:radial-gradient(60%_40%_at_50%_0%,rgba(34,211,238,0.12),transparent),radial-gradient(40%_30%_at_90%_10%,rgba(217,70,239,0.10),transparent)]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <a
            href="/templates"
            className="text-sm text-cyan-300 hover:text-cyan-200"
          >
            52 Hook Templates →
          </a>

          {unlocked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <Unlock size={13} /> Unlimited Unlocked
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300 transition hover:bg-cyan-400/20"
            >
              <Lock size={13} /> {Math.max(0, FREE_LIMIT - usesCount)} free uses left
            </button>
          )}
        </div>

        <header className="mt-6">
          <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
            ToolDrop · Viral Hook Generator
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Viral X &amp; LinkedIn Hook Generator
          </h1>
          <p className="mt-3 text-base text-slate-400">
            Enter your [Topic], [Role], and [PainPoint] to generate scroll-stopping hooks in one click.
          </p>
        </header>

        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-slate-400">
                Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. AI tools, newsletters"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400">
                Role
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. creator, founder"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400">
                Pain Point
              </label>
              <input
                type="text"
                value={painPoint}
                onChange={(e) => setPainPoint(e.target.value)}
                placeholder="e.g. low views, inconsistent posting"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                  selectedCategory === cat
                    ? "bg-cyan-400 font-semibold text-slate-950"
                    : "bg-white/5 text-slate-300 hover:bg-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            <Sparkles size={16} />
            {!unlocked && usesCount >= FREE_LIMIT
              ? "Unlock Unlimited Hooks (Free)"
              : "Generate Hooks"}
          </button>
        </section>

        {generatedHooks.length > 0 && (
          <div className="mt-6 space-y-3">
            {generatedHooks.map((item, idx) => (
              <div
                key={`${item.category}-${idx}`}
                className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-cyan-300/80">
                    {item.category}
                  </span>
                  <p className="mt-1 text-[15px] leading-relaxed text-slate-100">
                    {item.hook}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(item.hook, idx)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0F17]/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  {copiedIndex === idx ? (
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
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-white/15 bg-[#111827] p-6 sm:p-7">
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setJustUnlocked(false);
              }}
              aria-label="Close"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>

            {!justUnlocked ? (
              <>
                <h2 className="text-2xl font-bold text-white">
                  Unlock Unlimited Hooks + 52 Templates
                </h2>
                <p className="mt-2 text-sm text-slate-400">
                  Enter your email to unlock unlimited generations and access the 52 hook templates.
                </p>

                <form onSubmit={handleEmailSubmit} className="mt-5 space-y-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-white/15 bg-[#0B0F17] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                  />
                  {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
                  >
                    {submitting ? "Unlocking..." : "Unlock Now"}
                    <ArrowRight size={16} />
                  </button>
                </form>
              </>
            ) : (
              <div className="py-2 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-400">
                  <Check size={24} />
                </div>
                <h2 className="mt-4 text-2xl font-bold text-white">Unlocked!</h2>
                <p className="mt-2 text-sm text-slate-400">
                  Your unlimited access is active. Open the 52 hook templates below:
                </p>
                <div className="mt-5 flex flex-col gap-2.5">
                  <a
                    href="/templates"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
                  >
                    Go to /templates <ArrowRight size={16} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setModalOpen(false);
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
          Loading...
        </div>
      }
    >
      <GeneratorBody />
    </Suspense>
  );
}
