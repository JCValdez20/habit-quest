"use client";

import { useState, useMemo, useTransition, useEffect } from "react";
import { fetchHabitLogsInRange, fetchHabitStats, type HabitStatsPayload } from "@/app/actions/stats";
import { buildMonthGrid } from "@/lib/statsCalculations";
import type { Habit } from "@/types";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from "recharts";

const MONTH_LABELS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function todayDateString() {
    return new Date().toISOString().split("T")[0];
}

function ChevronLeft() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
        </svg>
    );
}
function ChevronRight() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
        </svg>
    );
}

function LegendItem({ swatchClass, label }: { swatchClass: string; label: string }) {
    return (
        <div className="flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-sm shrink-0 ${swatchClass}`} />
            <span className="text-[10px] sm:text-xs text-[#14181B]/50 dark:text-white/50">{label}</span>
        </div>
    );
}

function StatCard({ label, value, sublabel }: { label: string; value: string; sublabel?: string }) {
    return (
        <div className="bg-[#F6F3EC] dark:bg-[#342d2d] rounded-2xl p-3 sm:p-5 text-center">
            <p className="text-xl sm:text-3xl font-extrabold text-[#14181B] dark:text-white tabular-nums leading-none">
                {value}
            </p>
            <p className="text-[10px] sm:text-xs font-semibold tracking-wide uppercase text-[#14181B]/50 dark:text-white/50 mt-1.5 sm:mt-2">
                {label}
            </p>
            {sublabel && (
                <p className="text-[10px] sm:text-xs text-[#14181B]/40 dark:text-white/40 mt-0.5">{sublabel}</p>
            )}
        </div>
    );
}

export default function HabitAnalytics({
    habits,
    initialHabitId,
    initialLogs,
    initialStats,
    initialYear,
    initialMonth,
}: {
    habits: Habit[];
    initialHabitId: string;
    initialLogs: string[];
    initialStats: HabitStatsPayload | null;
    initialYear: number;
    initialMonth: number;
}) {
    const [selectedHabitId, setSelectedHabitId] = useState(initialHabitId);
    const [year, setYear] = useState(initialYear);
    const [month, setMonth] = useState(initialMonth);
    const [logs, setLogs] = useState<string[]>(initialLogs);
    const [stats, setStats] = useState<HabitStatsPayload | null>(initialStats);
    const [isPending, startTransition] = useTransition();

    const selectedHabit = habits.find((h) => h.id === selectedHabitId) ?? habits[0];
    const todayStr = todayDateString();

    const grid = useMemo(() => {
        if (!selectedHabit) return [];
        return buildMonthGrid(year, month, selectedHabit, new Set(logs), todayStr);
    }, [year, month, selectedHabit, logs, todayStr]);

    function loadGrid(nextYear: number, nextMonth: number, habitId: string) {
        startTransition(async () => {
            const firstOfMonth = new Date(Date.UTC(nextYear, nextMonth, 1));
            const gridStart = new Date(firstOfMonth);
            gridStart.setUTCDate(gridStart.getUTCDate() - firstOfMonth.getUTCDay());
            const gridEnd = new Date(gridStart);
            gridEnd.setUTCDate(gridEnd.getUTCDate() + 41);

            const result = await fetchHabitLogsInRange(
                habitId,
                gridStart.toISOString().split("T")[0],
                gridEnd.toISOString().split("T")[0]
            );
            if (!result.error) setLogs(result.data ?? []);
        });
    }

    function loadStats(habitId: string) {
        startTransition(async () => {
            const result = await fetchHabitStats(habitId, 30);
            if (!result.error) setStats(result.data ?? null);
        });
    }

    function goToMonth(delta: number) {
        let nextMonth = month + delta;
        let nextYear = year;
        if (nextMonth < 0) { nextMonth = 11; nextYear--; }
        if (nextMonth > 11) { nextMonth = 0; nextYear++; }
        setYear(nextYear);
        setMonth(nextMonth);
        loadGrid(nextYear, nextMonth, selectedHabitId);
    }

    function handleHabitChange(habitId: string) {
        setSelectedHabitId(habitId);
        loadGrid(year, month, habitId);
        loadStats(habitId);
    }

    if (!selectedHabit) {
        return (
            <div className="p-6 sm:p-8 bg-white dark:bg-[#2a2424] rounded-3xl border border-[#14181B]/5 dark:border-white/5 text-center">
                <p className="text-sm text-[#14181B]/60 dark:text-white/60">
                    Create a habit first to see it here.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-4 sm:gap-6">
            {/* ── Calendar card ─────────────────────────────────────── */}
            <div className="p-4 sm:p-6 md:p-8 bg-white dark:bg-[#2a2424] rounded-3xl shadow-sm border border-[#14181B]/5 dark:border-white/5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-6">
                    <select
                        value={selectedHabitId}
                        onChange={(e) => handleHabitChange(e.target.value)}
                        className="w-full sm:w-auto text-sm font-semibold bg-[#F6F3EC] dark:bg-[#342d2d] text-[#14181B] dark:text-white rounded-xl px-3 py-2 border border-transparent focus:outline-none focus:border-[#E8A93D] transition-colors"
                    >
                        {habits.map((h) => (
                            <option key={h.id} value={h.id}>
                                {h.icon} {h.name}
                            </option>
                        ))}
                    </select>

                    <div className="flex items-center justify-between sm:justify-end gap-3">
                        <button
                            onClick={() => goToMonth(-1)}
                            aria-label="Previous month"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F3EC] dark:bg-[#342d2d] text-[#14181B] dark:text-white hover:bg-[#14181B]/10 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]"
                        >
                            <ChevronLeft />
                        </button>
                        <p className="text-sm sm:text-base font-bold text-[#14181B] dark:text-white w-32 sm:w-36 text-center tabular-nums">
                            {MONTH_LABELS[month]} {year}
                        </p>
                        <button
                            onClick={() => goToMonth(1)}
                            aria-label="Next month"
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F6F3EC] dark:bg-[#342d2d] text-[#14181B] dark:text-white hover:bg-[#14181B]/10 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]"
                        >
                            <ChevronRight />
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 sm:gap-3 md:gap-4 mb-2 sm:mb-4 text-center">
                    {WEEKDAY_LABELS.map((d) => (
                        <div key={d} className="text-[9px] sm:text-xs font-semibold tracking-widest uppercase text-[#14181B]/40 dark:text-white/40">
                            {d}
                        </div>
                    ))}
                </div>

                <div className={`grid grid-cols-7 gap-1.5 sm:gap-3 md:gap-4 transition-opacity ${isPending ? "opacity-50" : "opacity-100"}`}>
                    {grid.map((cell) => (
                        <div
                            key={cell.date}
                            title={cell.date}
                            className={`aspect-square flex items-center justify-center rounded-lg sm:rounded-xl text-[11px] sm:text-sm font-medium transition-all
                ${!cell.isCurrentMonth ? "opacity-0 pointer-events-none" : ""}
                ${cell.status === "completed" ? "text-white shadow-md" : ""}
                ${cell.status === "missed" ? "bg-red-500/10 text-red-400" : ""}
                ${cell.status === "not-scheduled" ? "bg-[#F6F3EC] dark:bg-[#342d2d] text-[#14181B]/25 dark:text-white/25" : ""}
                ${cell.status === "future" ? "bg-[#F6F3EC]/50 dark:bg-[#342d2d]/50 text-[#14181B]/30 dark:text-white/30" : ""}
                ${cell.isToday ? "ring-2 ring-[#E8A93D] ring-offset-1 ring-offset-white dark:ring-offset-[#2a2424]" : ""}
              `}
                            style={
                                cell.status === "completed"
                                    ? { backgroundColor: selectedHabit.color ?? "#E8A93D" }
                                    : undefined
                            }
                        >
                            {cell.day}
                        </div>
                    ))}
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-5 sm:mt-6 pt-4 sm:pt-5 border-t border-[#14181B]/5 dark:border-white/5">
                    <LegendItem swatchClass="bg-[#E8A93D]" label="Completed" />
                    <LegendItem swatchClass="bg-red-500/10 border border-red-400/40" label="Missed" />
                    <LegendItem swatchClass="bg-[#F6F3EC] dark:bg-[#342d2d] border border-[#14181B]/10 dark:border-white/10" label="Not scheduled" />
                </div>
            </div>

            {/* ── Stats card ────────────────────────────────────────── */}
            {stats && (
                <div className="p-4 sm:p-6 md:p-8 bg-white dark:bg-[#2a2424] rounded-3xl shadow-sm border border-[#14181B]/5 dark:border-white/5">
                    <h3 className="text-base sm:text-lg font-bold text-[#14181B] dark:text-white mb-4 sm:mb-6">
                        Last 30 days
                    </h3>

                    <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-6 sm:mb-8">
                        <StatCard
                            label="Completion rate"
                            value={`${Math.round(stats.completionRate * 100)}%`}
                            sublabel={`${stats.completed}/${stats.eligible} days`}
                        />
                        <StatCard label="Current streak" value={String(stats.streak?.current_streak ?? 0)} />
                        <StatCard label="Longest streak" value={String(stats.streak?.longest_streak ?? 0)} />
                    </div>

                    <h4 className="text-xs sm:text-sm font-semibold tracking-wide uppercase text-[#14181B]/50 dark:text-white/50 mb-3 sm:mb-4">
                        Most active days
                    </h4>
                    <div className="h-40 sm:h-56 -ml-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.weekdayBreakdown} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="currentColor" className="text-[#14181B]/10 dark:text-white/10" />
                                <XAxis
                                    dataKey="day"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 11, fill: "currentColor" }}
                                    className="text-[#14181B]/50 dark:text-white/50"
                                />
                                <YAxis
                                    allowDecimals={false}
                                    axisLine={false}
                                    tickLine={false}
                                    width={24}
                                    tick={{ fontSize: 11, fill: "currentColor" }}
                                    className="text-[#14181B]/50 dark:text-white/50"
                                />
                                <Tooltip
                                    cursor={{ fill: "rgba(232, 169, 61, 0.08)" }}
                                    contentStyle={{
                                        borderRadius: 12,
                                        border: "none",
                                        boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                                        fontSize: 12,
                                    }}
                                />
                                <Bar dataKey="count" fill={selectedHabit.color ?? "#E8A93D"} radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </div>
    );
}