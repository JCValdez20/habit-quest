// lib/statsCalculations.ts
import type { Frequency } from "@/types";

export interface HabitScheduleInfo {
    frequency: Frequency;
    target_days: number[] | null;
    weekly_target_count: number | null;
}

function toUTCDate(dateStr: string): Date {
    return new Date(`${dateStr}T00:00:00Z`);
}
function dateToStr(d: Date): string {
    return d.toISOString().split("T")[0];
}
function daysBetweenInclusive(a: Date, b: Date): number {
    return Math.round((b.getTime() - a.getTime()) / 86_400_000) + 1;
}

export function isScheduledDay(habit: HabitScheduleInfo, date: Date): boolean {
    if (habit.frequency === "custom") {
        const days = habit.target_days?.length ? habit.target_days : [0, 1, 2, 3, 4, 5, 6];
        return days.includes(date.getUTCDay());
    }
    // daily: every day. weekly: every day is *eligible* to log (no fixed day required) —
    // per-day "scheduled" isn't really meaningful for a quota habit.
    return true;
}

export interface CalendarDayCell {
    date: string;
    day: number;
    isCurrentMonth: boolean;
    isToday: boolean;
    status: "completed" | "missed" | "not-scheduled" | "future" | "outside-month";
}

/** Full Sunday-first 42-cell grid, including padding days from adjacent months. */
export function buildMonthGrid(
    year: number,
    month: number, // 0-indexed
    habit: HabitScheduleInfo,
    completedDates: Set<string>,
    todayStr: string
): CalendarDayCell[] {
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const gridStart = new Date(firstOfMonth);
    gridStart.setUTCDate(gridStart.getUTCDate() - firstOfMonth.getUTCDay());

    const cells: CalendarDayCell[] = [];
    const cursor = new Date(gridStart);

    for (let i = 0; i < 42; i++) {
        const dateStr = dateToStr(cursor);
        const isCurrentMonth = cursor.getUTCMonth() === month;
        const isFuture = dateStr > todayStr;
        const isToday = dateStr === todayStr;
        const isCompleted = completedDates.has(dateStr);

        let status: CalendarDayCell["status"];
        if (!isCurrentMonth) status = "outside-month";
        else if (isFuture) status = "future";
        else if (isCompleted) status = "completed";
        else if (habit.frequency === "weekly") status = "not-scheduled"; // no per-day requirement to miss
        else if (!isScheduledDay(habit, cursor)) status = "not-scheduled";
        else status = "missed";

        cells.push({ date: dateStr, day: cursor.getUTCDate(), isCurrentMonth, isToday, status });
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return cells;
}

/**
 * Completion rate = completed ÷ eligible within [rangeStart, rangeEnd].
 *  - daily: every day is eligible
 *  - custom: only scheduled weekdays are eligible
 *  - weekly: eligible = quota × weeks touched by the range (capped so a big week can't push rate over 100%)
 */
export function calculateCompletionRate(
    habit: HabitScheduleInfo,
    completedDatesInRange: string[],
    rangeStart: string,
    rangeEnd: string
): { rate: number; completed: number; eligible: number } {
    const start = toUTCDate(rangeStart);
    const end = toUTCDate(rangeEnd);
    const completedSet = new Set(completedDatesInRange);

    if (habit.frequency === "weekly") {
        const quota = habit.weekly_target_count ?? 1;
        const weeksTouched = Math.ceil(daysBetweenInclusive(start, end) / 7);
        const eligible = quota * weeksTouched;
        const completed = Math.min(completedSet.size, eligible);
        return { rate: eligible > 0 ? completed / eligible : 0, completed: completedSet.size, eligible };
    }

    let eligible = 0;
    let completed = 0;
    const cursor = new Date(start);
    while (cursor <= end) {
        if (isScheduledDay(habit, cursor)) {
            eligible++;
            if (completedSet.has(dateToStr(cursor))) completed++;
        }
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return { rate: eligible > 0 ? completed / eligible : 0, completed, eligible };
}

/** Raw completion counts per weekday — powers the "most active days" bar chart. */
export function calculateWeekdayBreakdown(dates: string[]): { day: string; count: number }[] {
    const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const counts = new Array(7).fill(0);
    for (const dateStr of dates) counts[toUTCDate(dateStr).getUTCDay()]++;
    return labels.map((day, i) => ({ day, count: counts[i] }));
}