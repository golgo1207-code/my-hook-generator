"use client";

import { useState } from "react";
import { Copy, Check, ArrowLeft, Printer } from "lucide-react";

type Category =
  | "All"
  | "Contrarian"
  | "Proof & Story"
  | "Mistake & Warning"
  | "Actionable System"
  | "Curiosity & List";

interface TemplateItem {
  category: Exclude<Category, "All">;
  hook: string;
}

const TEMPLATES: TemplateItem[] = [
  { category: "Contrarian", hook: "Unpopular opinion: [Topic] isn't dead. Most [Role]s just treat it like it's 2019." },
  { category: "Contrarian", hook: "Stop posting daily about [Topic]. It's not the reason you're stuck with [PainPoint]." },
  { category: "Contrarian", hook: 'Everyone says "be consistent" in [Topic]. Consistency without a point of view is just noise.' },
  { category: "Contrarian", hook: "The best [Topic] advice I ever got: do less. [PainPoint] is a focus problem, not an effort problem." },
  { category: "Contrarian", hook: "Hot take: you don't need more followers for [Topic]. You need a sharper offer." },
  { category: "Contrarian", hook: "Most [Role]s obsess over tools. The ones winning at [Topic] obsess over distribution." },
  { category: "Contrarian", hook: "I quit chasing trends in [Topic]. [PainPoint] disappeared within 60 days." },
  { category: "Contrarian", hook: "Your [Topic] content isn't boring. It's just written for everyone, which means no one." },
  { category: "Contrarian", hook: "Controversial: copying top [Topic] creators will keep you stuck with [PainPoint]." },
  { category: "Contrarian", hook: "Nobody tells [Role]s this about [Topic]: reach is a vanity metric, replies are the real signal." },
  { category: "Contrarian", hook: "[Topic] doesn't reward the smartest [Role]. It rewards the one who ships the most." },

  { category: "Proof & Story", hook: "I went from 0 to 10,000 followers in [Topic] in 90 days. Here's the exact playbook:" },
  { category: "Proof & Story", hook: "6 months ago I was a [Role] struggling with [PainPoint]. Today it's a non-issue. What changed:" },
  { category: "Proof & Story", hook: "I analyzed 100 top [Topic] posts. Here are the 5 patterns they all share:" },
  { category: "Proof & Story", hook: "How one simple [Topic] tweak took me from 200 to 20,000 impressions per post:" },
  { category: "Proof & Story", hook: "I made my first $1,000 in [Topic] with a 300-word post. Here's the breakdown:" },
  { category: "Proof & Story", hook: "3 years as a [Role] in [Topic] taught me more than any course. The condensed version:" },
  { category: "Proof & Story", hook: "Before: [PainPoint]. After: a repeatable [Topic] system. The 4 steps in between:" },
  { category: "Proof & Story", hook: "I tested 50 hooks for [Topic] content. Only 3 consistently worked. Here they are:" },
  { category: "Proof & Story", hook: "From 0 clients to fully booked as a [Role] in [Topic]. No ads, no cold DMs. How:" },
  { category: "Proof & Story", hook: "I spent $0 on ads and still grew my [Topic] audience 4x this year. The full story:" },
  { category: "Proof & Story", hook: "A [Role] in [Topic] asked me how I beat [PainPoint]. My answer went viral. Here it is:" },

  { category: "Mistake & Warning", hook: "The #1 mistake [Role]s make in [Topic] (and why it quietly kills growth):" },
  { category: "Mistake & Warning", hook: "If you're a [Role] dealing with [PainPoint], you're probably making this mistake:" },
  { category: "Mistake & Warning", hook: "Stop doing this in [Topic] immediately. I wasted 2 years on it:" },
  { category: "Mistake & Warning", hook: "5 [Topic] mistakes that cost me thousands. Avoid them:" },
  { category: "Mistake & Warning", hook: "Warning: this [Topic] habit feels productive but guarantees [PainPoint]." },
  { category: "Mistake & Warning", hook: "I'm embarrassed by how long I ignored this in [Topic]. Don't repeat my mistake:" },
  { category: "Mistake & Warning", hook: "Most [Role]s fail at [Topic] for one boring reason. It's not what you think:" },
  { category: "Mistake & Warning", hook: "You're not failing at [Topic]. You're just avoiding the one thing that fixes [PainPoint]." },
  { category: "Mistake & Warning", hook: "The silent [Topic] killer nobody talks about: optimizing for likes instead of leads." },
  { category: "Mistake & Warning", hook: "Please don't start [Topic] before reading this. It would've saved me a year:" },
  { category: "Mistake & Warning", hook: "7 red flags your [Topic] strategy is broken (number 4 is the most common):" },

  { category: "Actionable System", hook: "My 5-step [Topic] system for [Role]s who want to beat [PainPoint]:" },
  { category: "Actionable System", hook: "Steal my [Topic] content framework. It takes 30 minutes a week:" },
  { category: "Actionable System", hook: "The [Topic] checklist I wish I had on day one:" },
  { category: "Actionable System", hook: "Want to fix [PainPoint]? Run this 3-part [Topic] routine for 14 days:" },
  { category: "Actionable System", hook: "A simple weekly [Topic] schedule for busy [Role]s. Copy it:" },
  { category: "Actionable System", hook: "7 [Topic] prompts that never fail when you're out of ideas. Save this:" },
  { category: "Actionable System", hook: "The exact [Topic] template I use to turn one idea into 10 posts:" },
  { category: "Actionable System", hook: "How to build a [Topic] audience in 30 minutes a day. The full breakdown:" },
  { category: "Actionable System", hook: "The 1-1-1 method for [Topic]: 1 insight, 1 story, 1 CTA. Here's how to use it:" },
  { category: "Actionable System", hook: "10 [Topic] resources every [Role] should bookmark right now:" },
  { category: "Actionable System", hook: "Here's my zero-fluff [Topic] workflow, from blank page to published in 20 minutes:" },

  { category: "Curiosity & List", hook: "I'm giving away my entire [Topic] playbook for free. Here's what's inside:" },
  { category: "Curiosity & List", hook: "8 harsh truths about [Topic] every [Role] learns the hard way:" },
  { category: "Curiosity & List", hook: "What top 1% [Role]s do differently in [Topic] (that beginners completely miss):" },
  { category: "Curiosity & List", hook: "If I had to start from zero in [Topic] today, here is my exact 30-day plan:" },
  { category: "Curiosity & List", hook: "9 free [Topic] tools that feel illegal to use:" },
  { category: "Curiosity & List", hook: "Read this if you're tired of [PainPoint] in [Topic]:" },
  { category: "Curiosity & List", hook: "The 3-sentence rule that doubled my [Topic] engagement overnight:" },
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

export default function Page() {
  const [selected, setSelected] = useState<Category>("All");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const filtered =
    selected === "All"
      ? TEMPLATES
      : TEMPLATES.filter((item) => item.category === selected);

  const handleCopy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1400);
  };

  return (
    <main className="min-h-screen bg-[#0B0F17] font-sans text-slate-100 [background-image:radial-gradient(60%_40%_at_50%_0%,rgba(34,211,238,0.12),transparent),radial-gradient(40%_30%_at_90%_10%,rgba(217,70,239,0.10),transparent)]">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <a
            href="/?unlocked=1"
            className="inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200"
          >
            <ArrowLeft size={16} /> Back to Hook Generator (Unlimited Unlocked)
          </a>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/50 hover:text-white print:hidden"
          >
            <Printer size={14} /> Save as PDF
          </button>
        </div>

        <header className="mt-6">
          <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
            Subscriber Swipe File · 52 Templates
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-5xl">
            50+ Viral X &amp; LinkedIn Hook Templates
          </h1>
          <p className="mt-3 text-base text-slate-400">
            Replace [Topic], [Role], and [PainPoint] with your own words—or click back to the generator to fill them automatically.
          </p>
        </header>

        <div className="mt-8 flex flex-wrap gap-2 print:hidden">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelected(cat)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                selected === cat
                  ? "bg-cyan-400 font-semibold text-slate-950"
                  : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-3">
          {filtered.map((item, idx) => (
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
                onClick={() => handleCopy(item.hook, idx)}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-[#0B0F17]/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-200 print:hidden"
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
      </div>
    </main>
  );
}
