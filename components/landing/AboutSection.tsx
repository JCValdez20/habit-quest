"use client";

import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function AboutSection() {
    const ref = useScrollReveal<HTMLElement>();

    return (
        <section id="about" ref={ref} className="bg-white dark:bg-[#2a2424] py-24 transition-colors duration-300">
            <div className="mx-auto max-w-6xl px-6 grid md:grid-cols-2 gap-16 items-center">
                {/* Text slides in from the left */}
                <div className="reveal-left">
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4A34] dark:text-[#E8A93D] mb-4">
                        Our approach
                    </p>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#14181B] dark:text-white leading-tight mb-6">
                        Built like the notebook you already trust.
                    </h2>
                    <p className="text-[#14181B]/70 dark:text-white/70 leading-relaxed mb-4">
                        Paper journals work because they ask so little of you: open the
                        page, check a few boxes, write a line, close it. We built Habit
                        Tracker to keep that same low-friction feel, without the risk of
                        losing a physical notebook or forgetting where you left off.
                    </p>
                    <p className="text-[#14181B]/70 dark:text-white/70 leading-relaxed">
                        No streak-shaming, no gamified badges — just a quiet, honest
                        record of your days that you can actually look back on.
                    </p>
                </div>

                {/* Quote card slides in from the right */}
                <div
                    className="relative bg-[#F6F3EC] dark:bg-[#342d2d] rounded-3xl p-8 md:p-10 rotate-[1.5deg] transition-colors duration-300 reveal-right"
                    style={{ transitionDelay: "0.12s" }}
                >
                    <p className="text-6xl leading-none text-[#E8A93D]/40 font-serif mb-2">
                        &ldquo;
                    </p>
                    <p className="text-lg text-[#14181B] dark:text-white leading-relaxed -mt-6">
                        Kept my habits for{" "}
                        <span className="bg-[#E8A93D]/25 dark:bg-[#E8A93D]/40 px-1 rounded-sm">
                            3 days in a row
                        </span>{" "}
                        and actually noticed it this time.
                    </p>
                    <p className="mt-6 text-sm font-semibold text-[#14181B]/50 dark:text-white/50">
                        — a note from a real check-in
                    </p>
                </div>
            </div>
        </section>
    );
}