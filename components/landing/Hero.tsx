import Image from "next/image";
import HeroImg from "@/public/images/hero.jpg";
import Button from "@/components/ui/Button";

export default function Hero() {
    return (
        <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-28">
            <div className="mx-auto max-w-6xl px-6 grid md:grid-cols-2 gap-16 items-center">
                {/* Left text — slides in from the left */}
                <div className="animate-fadeInLeft" style={{ animationDelay: "0.1s" }}>
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4A34] dark:text-[#E8A93D] mb-4">
                        Daily check-in
                    </p>
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#14181B] dark:text-white leading-[1.1]">
                        Track habits.
                        <br />
                        Actually keep them.
                    </h1>
                    <p className="mt-6 text-lg text-[#14181B]/70 dark:text-white/70 max-w-md">
                        A simple daily check-in for your habits, mood, and gratitude —
                        the same ritual as a paper journal, minus the pages you forget
                        to fill in.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-4">
                        <Button href="/register" size="lg">
                            Start your streak
                        </Button>
                        <Button href="#features" variant="secondary" size="lg">
                            See how it works
                        </Button>
                    </div>
                </div>

                {/* Right image — slides in from the right, slightly delayed */}
                <div className="relative animate-fadeInRight" style={{ animationDelay: "0.25s" }}>
                    <div className="relative aspect-4/5 md:aspect-5/6 rounded-3xl overflow-hidden shadow-xl shadow-black/10 dark:shadow-black/40">
                        <Image
                            src={HeroImg}
                            alt="A hand journaling in a daily check-in notebook, tracking mood and habits"
                            fill
                            sizes="(min-width: 768px) 40vw, 90vw"
                            className="object-cover"
                            priority
                        />
                    </div>

                    {/* Badge pops in last */}
                    <div
                        className="absolute -bottom-6 -left-6 md:-left-10 bg-white dark:bg-[#2a2424] rounded-2xl shadow-lg shadow-black/10 dark:shadow-black/40 px-5 py-4 flex items-center gap-3 -rotate-3 transition-colors duration-300 animate-scaleIn"
                        style={{ animationDelay: "0.55s" }}
                    >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8A93D]/15 dark:bg-[#E8A93D]/20">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E8A93D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </span>
                        <div>
                            <p className="text-sm font-bold text-[#14181B] dark:text-white leading-none">
                                Day 47
                            </p>
                            <p className="text-xs text-[#14181B]/50 dark:text-white/50 mt-1">current streak</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}