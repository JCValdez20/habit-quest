"use client";

import Link from "next/link";
import Logo from "@/components/ui/Logo";
import { useScrollReveal } from "@/hooks/useScrollReveal";

const linkGroups = [
    {
        title: "Product",
        links: [
            { label: "Features", href: "#features" },
            { label: "Dashboard", href: "/dashboard" },
        ],
    },
    {
        title: "Company",
        links: [
            { label: "About", href: "#about" },
            { label: "Contact", href: "#contact" },
        ],
    },
    {
        title: "Account",
        links: [
            { label: "Log in", href: "/login" },
            { label: "Register", href: "/register" },
        ],
    },
];

export default function Footer() {
    const ref = useScrollReveal<HTMLElement>();

    return (
        <footer ref={ref} className="bg-white dark:bg-[#14181B] transition-colors duration-300">
            <div className="mx-auto max-w-6xl px-6 py-16">
                <div className="grid md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-12">
                    <div className="reveal-left">
                        <div className="flex items-center gap-3 mb-6">
                            <Logo />
                        </div>
                        <p className="text-sm text-[#14181B]/60 dark:text-white/50 leading-relaxed max-w-xs">
                            A quiet daily check-in for your habits, mood, and gratitude —
                            built to be opened, not maintained.
                        </p>
                    </div>
                    {linkGroups.map((group, i) => (
                        <div
                            key={group.title}
                            className="reveal"
                            style={{ transitionDelay: `${0.08 * (i + 1)}s` }}
                        >
                            <h3 className="text-xs font-semibold tracking-[0.15em] uppercase text-[#14181B]/50 dark:text-white/40 mb-4">
                                {group.title}
                            </h3>
                            <ul className="space-y-3">
                                {group.links.map((l) => (
                                    <li key={l.href}>
                                        <Link
                                            href={l.href}
                                            className="text-sm text-[#14181B]/70 dark:text-white/70 hover:text-[#14181B] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm"
                                        >
                                            {l.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="mt-14 pt-8 border-t border-[#14181B]/10 dark:border-white/10 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 reveal" style={{ transitionDelay: "0.3s" }}>
                    <p className="text-xs text-[#14181B]/40 dark:text-white/40">
                        © {new Date().getFullYear()} Habit Tracker. All rights reserved.
                    </p>
                    <div className="flex items-center gap-2 text-xs text-[#14181B]/40 dark:text-white/40">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E8A93D]" />
                        <span>Built to keep your streak alive</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}