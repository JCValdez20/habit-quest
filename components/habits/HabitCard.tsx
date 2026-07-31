"use client";

import { useState, useTransition } from "react";
import { archiveHabit } from "@/app/actions/habit";
import CheckInButton from "./CheckInButton";
import type { Habit } from "@/types";
import { showQuestToast } from "@/components/ui/Toast";

function formatHabitSchedule(habit: Habit) {
    if (habit.frequency === "weekly") {
        const count = habit.weekly_target_count ?? 1;
        return `${count}x per week`;
    }
    if (habit.frequency === "daily" || !habit.target_days || habit.target_days.length === 7) {
        return "Every day";
    }
    const dayMap = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return habit.target_days.map((d) => dayMap[d]).join(", ");
}

function MoreIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="5" cy="12" r="1.5" />
            <circle cx="12" cy="12" r="1.5" />
            <circle cx="19" cy="12" r="1.5" />
        </svg>
    );
}

export default function HabitCard({
    habit,
    completedToday,
    disabled = false,
    onArchived,
    onToggleCompleted,
}: {
    habit: Habit;
    completedToday: boolean;
    disabled?: boolean;
    onArchived: (id: string) => void;
    onToggleCompleted: (habitId: string, completed: boolean) => void;
}) {
    const [isPending, startTransition] = useTransition();
    const [menuOpen, setMenuOpen] = useState(false);

    function handleArchive() {
        setMenuOpen(false);
        startTransition(async () => {
            const result = await archiveHabit(habit.id);
            if (!result?.error) {
                showQuestToast.success(
                    "Habit archived",
                    `"${habit.name}" has been moved to your archive.`
                );
                onArchived(habit.id);
            } else {
                showQuestToast.error("Failed to archive", result.error);
            }
        });
    }

    return (
        <div
            className={`
                group relative flex items-center gap-3 md:gap-4
                pl-0 pr-4 py-3 md:py-3.5
                bg-white dark:bg-[#2a2424]
                rounded-2xl border border-black/5 dark:border-white/5
                shadow-sm hover:shadow-md
                transition-all duration-200
                ${disabled ? "opacity-60" : ""}
            `}
        >
            <span
                className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full transition-all duration-200"
                style={{
                    backgroundColor: completedToday ? (habit.color ?? "transparent") : "transparent",
                    boxShadow: completedToday ? `0 0 8px ${habit.color ?? "transparent"}55` : "none",
                }}
            />

            <div className="pl-4 shrink-0">
                <CheckInButton
                    habitId={habit.id}
                    initiallyCompleted={completedToday}
                    disabled={disabled}
                    onToggle={(completed) => onToggleCompleted(habit.id, completed)}
                />
            </div>

            <span
                className="flex h-9 w-9 md:h-10 md:w-10 shrink-0 items-center justify-center rounded-xl text-base md:text-lg"
                style={{ backgroundColor: `${habit.color}22` }}
            >
                {habit.icon}
            </span>

            <div className="flex-1 min-w-0">
                <p
                    className={`font-semibold text-sm md:text-base truncate transition-colors duration-200 ${completedToday
                        ? "text-[#14181B]/40 dark:text-white/40 line-through"
                        : "text-[#14181B] dark:text-white"
                        }`}
                >
                    {habit.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-xs text-[#14181B]/45 dark:text-white/45 truncate">
                        {formatHabitSchedule(habit)}
                    </p>

                    <span
                        className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0"
                        style={{
                            backgroundColor: habit.color ? `${habit.color}22` : undefined,
                            color: habit.color ?? undefined,
                        }}
                    >
                        ⚡ {habit.xp_reward} XP
                    </span>
                </div>
            </div>

            <div className="relative shrink-0">
                <button
                    onClick={() => setMenuOpen((o) => !o)}
                    disabled={isPending}
                    aria-label="Habit options"
                    className="
                        flex h-8 w-8 items-center justify-center rounded-lg
                        text-[#14181B]/30 dark:text-white/30
                        opacity-0 group-hover:opacity-100 focus:opacity-100
                        hover:bg-[#14181B]/5 dark:hover:bg-white/5
                        hover:text-[#14181B]/70 dark:hover:text-white/70
                        transition-all duration-150
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]
                        md:opacity-0
                        touch-action:manipulation
                    "
                    style={{ WebkitTapHighlightColor: "transparent" }}
                >
                    {isPending ? (
                        <span className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                    ) : (
                        <MoreIcon />
                    )}
                </button>

                {menuOpen && (
                    <>
                        <div
                            className="fixed inset-0 z-10"
                            onClick={() => setMenuOpen(false)}
                            aria-hidden="true"
                        />
                        <div className="absolute right-0 top-9 z-20 w-36 rounded-xl bg-white dark:bg-[#1e1a1a] border border-black/10 dark:border-white/10 shadow-xl py-1 overflow-hidden">
                            <button
                                onClick={handleArchive}
                                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="21 8 21 21 3 21 3 8" />
                                    <rect width="18" height="5" x="3" y="3" rx="1" />
                                    <line x1="10" x2="14" y1="12" y2="12" />
                                </svg>
                                Archive
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}