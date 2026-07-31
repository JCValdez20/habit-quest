"use client";

import { useEffect } from "react";
import type { Badge } from "@/types";

export default function BadgeUnlockModal({
    badge,
    onDismiss,
}: {
    badge: Badge;
    onDismiss: () => void;
}) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onDismiss();
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = "";
            document.removeEventListener("keydown", onKey);
        };
    }, [onDismiss]);

    return (
        <>
            <div
                onClick={onDismiss}
                aria-hidden="true"
                className="fixed inset-0 z-60 bg-black/60 backdrop-blur-sm animate-fadeIn"
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="badge-unlock-title"
                className="
          fixed z-60
          bottom-0 left-0 right-0 rounded-t-3xl
          md:bottom-auto md:left-1/2 md:right-auto md:top-1/2
          md:-translate-x-1/2 md:-translate-y-1/2
          md:w-full md:max-w-sm md:rounded-3xl
          bg-white dark:bg-[#1e1a1a]
          shadow-2xl
          animate-slideUp md:animate-fadeIn
          px-6 py-8 sm:py-10
          text-center
        "
            >
                <p className="text-xs font-bold tracking-widest uppercase text-[#E8A93D] mb-4">
                    Achievement unlocked
                </p>

                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8A93D]/15 text-4xl animate-badgePop">
                    {badge.icon ?? "🏆"}
                </div>

                <h2 id="badge-unlock-title" className="text-xl font-extrabold tracking-tight text-[#14181B] dark:text-white mb-1.5">
                    {badge.name}
                </h2>
                {badge.description && (
                    <p className="text-sm text-[#14181B]/60 dark:text-white/60 mb-8 max-w-xs mx-auto">
                        {badge.description}
                    </p>
                )}

                <button
                    onClick={onDismiss}
                    className="w-full py-3 rounded-xl bg-[#14181B] dark:bg-[#E8A93D] text-white dark:text-[#14181B] text-sm font-semibold hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] focus-visible:ring-offset-2"
                >
                    Nice!
                </button>
            </div>
        </>
    );
}