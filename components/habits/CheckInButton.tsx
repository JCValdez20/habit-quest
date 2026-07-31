"use client";

import { useState, useTransition } from "react";
import { logHabitCompletion, removeHabitLog } from "@/app/actions/habitlogs";
import { useGamification } from "@/components/gamification/GamificationProvider";
import { showQuestToast } from "@/components/ui/Toast";

export default function CheckInButton({
    habitId,
    initiallyCompleted,
    disabled = false,
    onToggle,
}: {
    habitId: string;
    initiallyCompleted: boolean;
    disabled?: boolean;
    onToggle?: (completed: boolean) => void;
}) {
    const [completed, setCompleted] = useState(initiallyCompleted);
    const [isPending, startTransition] = useTransition();
    const [justChecked, setJustChecked] = useState(false);
    const [xpPopup, setXpPopup] = useState<number | null>(null);
    const { celebrateBadges } = useGamification();

    function handleClick() {
        startTransition(async () => {
            if (completed) {
                const result = await removeHabitLog(habitId);
                if (!result.error) {
                    setCompleted(false);
                    setJustChecked(false);
                    onToggle?.(false);
                    showQuestToast.success("Check-in removed", "Habit marked as not done for today.");
                } else {
                    showQuestToast.error("Failed to remove check-in", result.error);
                }
            } else {
                const result = await logHabitCompletion(habitId);
                if (!result.error && result.data) {
                    setCompleted(true);
                    setJustChecked(true);
                    setTimeout(() => setJustChecked(false), 600);
                    onToggle?.(true);

                    setXpPopup(result.data.xpAwarded);
                    setTimeout(() => setXpPopup(null), 1000);

                    showQuestToast.success(
                        "Habit completed! 🎉",
                        "Great work — keep the streak alive!",
                        result.data.xpAwarded
                    );

                    if (result.data.newBadges.length > 0) {
                        celebrateBadges(result.data.newBadges);
                    }
                } else if (result.error) {
                    showQuestToast.error("Check-in failed", result.error);
                }
            }
        });
    }

    return (
        <button
            onClick={handleClick}
            disabled={isPending || disabled}
            aria-pressed={completed}
            aria-label={completed ? "Mark as not done today" : "Mark as done today"}
            className={`
                relative flex h-10 w-10 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full border-2
                transition-all duration-200
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] focus-visible:ring-offset-2
                disabled:cursor-not-allowed
                ${justChecked ? "scale-110" : "scale-100"}
                ${isPending ? "opacity-60" : ""}
                ${completed
                    ? "bg-[#E8A93D] border-[#E8A93D] shadow-md shadow-[#E8A93D]/30"
                    : disabled
                        ? "border-[#14181B]/10 dark:border-white/10"
                        : "border-[#14181B]/20 dark:border-white/20 hover:border-[#E8A93D] hover:bg-[#E8A93D]/5"
                }
            `}
        >
            {isPending ? (
                <span className="absolute inset-0 flex items-center justify-center">
                    <span className="h-4 w-4 rounded-full border-2 border-current border-t-transparent animate-spin opacity-50" />
                </span>
            ) : completed ? (
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-transform duration-200"
                >
                    <polyline points="20 6 9 17 4 12" />
                </svg>
            ) : null}

            {xpPopup !== null && (
                <span className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 text-xs font-extrabold text-[#E8A93D] whitespace-nowrap animate-xpFloat">
                    +{xpPopup} XP
                </span>
            )}
        </button>
    );
}