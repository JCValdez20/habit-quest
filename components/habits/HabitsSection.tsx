"use client";

import { useState } from "react";
import HabitCard from "./HabitCard";
import HabitDialog from "./HabitDialog";
import type { Habit } from "@/types";

function getLocalDateString(date: Date) {
    return date.toISOString().split("T")[0];
}

function generateWeek() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push(d);
    }
    return days;
}

export default function HabitsSection({
    initialHabits,
    initialLogs,
}: {
    initialHabits: Habit[];
    initialLogs: { habit_id: string; completed_on: string }[];
}) {
    const [habits, setHabits] = useState(initialHabits ?? []);
    const [logs, setLogs] = useState(initialLogs ?? []);

    const todayStr = getLocalDateString(new Date());
    const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

    const weekDays = generateWeek();
    const isToday = selectedDateStr === todayStr;

    const completedOnSelectedDate = new Set(
        logs.filter((log) => log.completed_on === selectedDateStr).map((log) => log.habit_id)
    );

    const completedCount = completedOnSelectedDate.size;
    const totalCount = habits.length;
    const progressPct = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

    function handleCreated(habit: Habit) {
        setHabits((prev) => [habit, ...prev]);
    }

    function handleArchived(id: string) {
        setHabits((prev) => prev.filter((h) => h.id !== id));
    }

    function handleToggleCompleted(habitId: string, completed: boolean) {
        setLogs((prev) => {
            if (completed) {
                return [...prev, { habit_id: habitId, completed_on: selectedDateStr }];
            } else {
                return prev.filter(
                    (log) => !(log.habit_id === habitId && log.completed_on === selectedDateStr)
                );
            }
        });
    }

    return (
        <div className="flex flex-col gap-4">

            <div className="bg-white dark:bg-[#2a2424] rounded-3xl border border-black/5 dark:border-white/5 shadow-sm overflow-hidden">

                {/* Header row */}
                <div className="flex items-center justify-between px-5 pt-5 pb-4 md:px-6 md:pt-6">
                    <div>
                        <h2 className="text-lg md:text-xl font-bold text-[#14181B] dark:text-white leading-tight">
                            Your habits
                        </h2>
                        {/* Progress summary */}
                        {totalCount > 0 && (
                            <p className="text-xs text-[#14181B]/50 dark:text-white/50 mt-0.5">
                                {isToday ? "Today" : new Date(selectedDateStr + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
                                {" · "}
                                <span className="font-semibold text-[#E8A93D]">
                                    {completedCount}/{totalCount}
                                </span>{" "}
                                done
                            </p>
                        )}
                    </div>
                    <HabitDialog onCreated={handleCreated} />
                </div>


                {totalCount > 0 && (
                    <div className="h-0.5 bg-black/5 dark:bg-white/5 mx-5 md:mx-6 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-[#E8A93D] rounded-full transition-all duration-500"
                            style={{ width: `${progressPct}%` }}
                        />
                    </div>
                )}

                <div className="px-4 pt-4 pb-5 md:px-6">
                    <div className="flex justify-between items-center gap-1.5">
                        {weekDays.map((date) => {
                            const dateStr = getLocalDateString(date);
                            const isSelected = dateStr === selectedDateStr;
                            const isTodayDay = dateStr === todayStr;
                            const dayLabel = new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
                            const dayNumber = date.getDate();


                            const dayCompletedCount = new Set(
                                logs.filter((l) => l.completed_on === dateStr).map((l) => l.habit_id)
                            ).size;
                            const hasActivity = dayCompletedCount > 0;

                            return (
                                <button
                                    key={dateStr}
                                    onClick={() => setSelectedDateStr(dateStr)}
                                    className={`
                                        relative flex flex-col items-center justify-center
                                        flex-1 py-2.5 rounded-2xl
                                        transition-all duration-200
                                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]
                                        ${isSelected
                                            ? "bg-[#E8A93D] text-white shadow-lg shadow-[#E8A93D]/25 scale-105"
                                            : "text-[#14181B]/60 dark:text-white/60 hover:bg-[#14181B]/5 dark:hover:bg-white/5"
                                        }
                                    `}
                                >
                                    <span className="text-[9px] font-bold uppercase tracking-wider mb-1 opacity-75">
                                        {dayLabel}
                                    </span>
                                    <span
                                        className={`text-sm font-bold ${isTodayDay && !isSelected ? "text-[#E8A93D]" : ""}`}
                                    >
                                        {dayNumber}
                                    </span>

                                    {hasActivity && !isSelected && (
                                        <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-[#E8A93D]" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>


            {habits.length === 0 ? (

                <div className="flex flex-col items-center justify-center text-center py-14 px-6 bg-white dark:bg-[#2a2424] rounded-3xl border border-black/5 dark:border-white/5 shadow-sm">
                    <div className="text-4xl mb-4">🌱</div>
                    <h3 className="text-base font-bold text-[#14181B] dark:text-white mb-1">
                        No habits yet
                    </h3>
                    <p className="text-sm text-[#14181B]/50 dark:text-white/50 max-w-xs">
                        Every great streak starts with a single habit. Hit{" "}
                        <span className="font-semibold text-[#E8A93D]">New habit</span> above to plant your first seed.
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-2">

                    {!isToday && (
                        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E8A93D]/10 border border-[#E8A93D]/20">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E8A93D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="12" y1="8" x2="12" y2="12" />
                                <line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            <p className="text-xs font-medium text-[#E8A93D]">
                                Viewing a past day — check-ins are read-only.
                            </p>
                        </div>
                    )}

                    {habits.map((habit) => (
                        <HabitCard
                            key={habit.id}
                            habit={habit}
                            completedToday={completedOnSelectedDate.has(habit.id)}
                            disabled={selectedDateStr !== todayStr}
                            onArchived={handleArchived}
                            onToggleCompleted={handleToggleCompleted}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}