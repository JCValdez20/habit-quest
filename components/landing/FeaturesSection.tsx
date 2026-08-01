"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

const features = [
    { title: "Daily check-ins", description: "Log your mood, habits, and a quick note in under a minute — same ritual as a paper journal, minus the page you forget to open." },
    { title: "Streak tracking", description: "See exactly how many days in a row you've kept a habit, so momentum stays visible instead of invisible." },
    { title: "Mood history", description: "Every check-in builds a timeline, so patterns between how you feel and what you do become easy to spot." },
    { title: "Gratitude log", description: "A dedicated space for what you're grateful for each day — small, but it's the entry people reread most." },
];

function CheckIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E8A93D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    );
}

export default function FeaturesSection() {
    const ref = useScrollReveal<HTMLElement>();

    return (
        <section id="features" ref={ref} className="bg-[#f1e4c6] dark:bg-[#1f1a1a] py-24 transition-colors duration-300">
            <div className="mx-auto max-w-6xl px-6">
                {/* Header reveals upward */}
                <div className="max-w-xl mb-16 reveal">
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4A34] dark:text-[#E8A93D] mb-4">
                        What&apos;s inside
                    </p>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#14181B] dark:text-white leading-tight">
                        Everything a paper journal does. Automatically remembered.
                    </h2>
                </div>

                {/* Cards stagger in one-by-one */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {features.map((f, i) => (
                        <div
                            key={f.title}
                            className="reveal bg-white dark:bg-[#2a2424] rounded-2xl p-6 border border-black/5 dark:border-white/5 shadow-sm hover:shadow-md transition-all duration-300"
                            style={{ transitionDelay: `${0.08 * (i + 1)}s` }}
                        >
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8A93D]/15 dark:bg-[#E8A93D]/20 mb-5">
                                <CheckIcon />
                            </span>
                            <h3 className="text-base font-bold text-[#14181B] dark:text-white mb-2">
                                {f.title}
                            </h3>
                            <p className="text-sm text-[#14181B]/60 dark:text-white/60 leading-relaxed">
                                {f.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}