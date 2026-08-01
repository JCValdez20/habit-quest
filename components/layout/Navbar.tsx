"use client";

import React, { useState } from "react";
import Link from "next/link";
import Logo from "@/components/ui/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";

const links = [
    { label: "Features", href: "#features" },
    { label: "About", href: "#about" },
    { label: "Contact", href: "#contact" },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);

    return (
        <nav className="fixed top-0 inset-x-0 z-50 p-4 transition-colors duration-300 animate-fadeInDown">
            <div className="absolute inset-0 bg-[#F6F3EC]/80 dark:bg-[#342d2d]/80 backdrop-blur-md -z-10 border-b border-black/5 dark:border-white/5" />

            <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">

                <Link href="/" className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm">
                    <Logo />
                </Link>

                <ul className="hidden md:flex items-center gap-8 text-sm font-medium text-[#14181B]/70 dark:text-white/70">
                    {links.map((l) => (
                        <li key={l.href}>
                            <Link
                                href={l.href}
                                className="hover:text-[#14181B] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm"
                            >
                                {l.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="hidden md:flex items-center gap-4">
                    <ThemeToggle />

                    <Link
                        href="/login"
                        className="text-sm font-medium text-[#14181B]/70 dark:text-white/70 hover:text-[#14181B] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm"
                    >
                        Log in
                    </Link>
                    <Link
                        href="/register"
                        className="text-sm font-semibold px-4 py-2 rounded-full bg-[#14181B] dark:bg-[#E8A93D] text-white dark:text-[#14181B] hover:bg-[#14181B]/90 dark:hover:bg-[#E8A93D]/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E8A93D] dark:focus-visible:ring-offset-[#342d2d]"
                    >
                        Get started
                    </Link>
                </div>

                <div className="md:hidden flex items-center gap-4">
                    <ThemeToggle />
                    <button
                        onClick={() => setOpen(!open)}
                        className="flex flex-col gap-1.5 p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm"
                        aria-label="Toggle menu"
                        aria-expanded={open}
                    >
                        <span className={`block h-0.5 w-6 bg-[#14181B] dark:bg-white transition-transform ${open ? "rotate-45 translate-y-2" : ""}`} />
                        <span className={`block h-0.5 w-6 bg-[#14181B] dark:bg-white transition-opacity ${open ? "opacity-0" : ""}`} />
                        <span className={`block h-0.5 w-6 bg-[#14181B] dark:bg-white transition-transform ${open ? "-rotate-45 -translate-y-2" : ""}`} />
                    </button>
                </div>
            </div>

            {open && (
                <ul className="md:hidden flex flex-col gap-1 px-6 pb-6 pt-4 text-sm font-medium text-[#14181B]/80 dark:text-white/80 bg-[#F6F3EC]/95 dark:bg-[#342d2d]/95 backdrop-blur-md border-b border-black/5 dark:border-white/5 absolute w-full left-0 top-22 -z-20 shadow-lg">
                    {links.map((l) => (
                        <li key={l.href}>
                            <Link href={l.href} className="block py-3 hover:text-[#14181B] dark:hover:text-white transition-colors" onClick={() => setOpen(false)}>
                                {l.label}
                            </Link>
                        </li>
                    ))}
                    <li className="pt-4 border-t border-black/10 dark:border-white/10 mt-2 flex flex-col gap-3">
                        <Link href="/login" className="py-2 hover:text-[#14181B] dark:hover:text-white transition-colors" onClick={() => setOpen(false)}>
                            Log in
                        </Link>
                        <Link
                            href="/register"
                            className="text-center font-semibold px-4 py-3 rounded-full bg-[#14181B] dark:bg-[#E8A93D] text-white dark:text-[#14181B]"
                            onClick={() => setOpen(false)}
                        >
                            Get started
                        </Link>
                    </li>
                </ul>
            )}
        </nav>
    );
}