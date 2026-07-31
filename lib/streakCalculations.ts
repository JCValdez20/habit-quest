// lib/streakCalculations.ts

// ── Shared date helpers ──────────────────────────────────────────────

function toUTCDate(dateStr: string): Date {
    return new Date(`${dateStr}T00:00:00Z`);
}

function dateToStr(d: Date): string {
    return d.toISOString().split("T")[0];
}

function daysBetween(a: Date, b: Date): number {
    return Math.round((a.getTime() - b.getTime()) / 86_400_000);
}

export function todayDateString(): string {
    return new Date().toISOString().split("T")[0];
}

export interface HabitScheduleInfo {
    frequency: "daily" | "weekly" | "custom";
    target_days: number[] | null;
    weekly_target_count: number | null;
}

// ── Rule 1: Daily ─────────────────────────────────────────────────────
// Simplest case — checks yesterday. Unchanged from before.

export function calculateLongestStreakFromDates(dates: string[]): number {
    const unique = Array.from(new Set(dates)).sort();
    if (unique.length === 0) return 0;

    let longest = 1;
    let run = 1;
    for (let i = 1; i < unique.length; i++) {
        const gap = daysBetween(toUTCDate(unique[i]), toUTCDate(unique[i - 1]));
        run = gap === 1 ? run + 1 : 1;
        longest = Math.max(longest, run);
    }
    return longest;
}

export function calculateCurrentStreakFromDates(
    dates: string[],
    asOf: string = todayDateString()
): number {
    const unique = Array.from(new Set(dates)).sort();
    if (unique.length === 0) return 0;

    const mostRecent = unique[unique.length - 1];
    const gapFromToday = daysBetween(toUTCDate(asOf), toUTCDate(mostRecent));
    if (gapFromToday > 1) return 0; // last log was 2+ days ago — dead

    let run = 1;
    for (let i = unique.length - 1; i > 0; i--) {
        const gap = daysBetween(toUTCDate(unique[i]), toUTCDate(unique[i - 1]));
        if (gap === 1) run++;
        else break;
    }
    return run;
}

// ── Rule 2: Custom days (e.g. Mon/Wed/Fri) ──────────────────────────
// "Consecutive" means consecutive SCHEDULED days, not consecutive calendar
// days — Tuesday doesn't exist for a Mon/Wed/Fri habit.

const MAX_LOOKBACK_DAYS = 3660; // ~10 years — safety cap against infinite loops

function getPreviousScheduledDate(
    fromDate: Date,
    targetDays: number[],
    inclusive: boolean
): Date {
    const d = new Date(fromDate);
    if (!inclusive) d.setUTCDate(d.getUTCDate() - 1);

    let iterations = 0;
    while (!targetDays.includes(d.getUTCDay())) {
        d.setUTCDate(d.getUTCDate() - 1);
        iterations++;
        if (iterations > MAX_LOOKBACK_DAYS) {
            throw new Error("getPreviousScheduledDate: targetDays likely empty or invalid.");
        }
    }
    return d;
}

export function calculateCustomCurrentStreak(
    dates: string[],
    targetDays: number[],
    asOf: string = todayDateString()
): number {
    if (targetDays.length === 0) return 0;
    const logSet = new Set(dates);

    // The most recent scheduled day on or before today.
    const lastScheduled = getPreviousScheduledDate(toUTCDate(asOf), targetDays, true);
    if (!logSet.has(dateToStr(lastScheduled))) return 0; // that scheduled day was missed

    let streak = 1;
    let cursor = lastScheduled;
    while (true) {
        const prev = getPreviousScheduledDate(cursor, targetDays, false);
        if (logSet.has(dateToStr(prev))) {
            streak++;
            cursor = prev;
        } else {
            break;
        }
    }
    return streak;
}

export function calculateCustomLongestStreak(dates: string[], targetDays: number[]): number {
    if (dates.length === 0 || targetDays.length === 0) return 0;
    const logSet = new Set(dates);
    const sorted = [...dates].sort();

    let longest = 0;
    let run = 0;
    const cursor = toUTCDate(sorted[0]);
    const end = toUTCDate(sorted[sorted.length - 1]);

    while (cursor <= end) {
        if (targetDays.includes(cursor.getUTCDay())) {
            const str = dateToStr(cursor);
            run = logSet.has(str) ? run + 1 : 0;
            longest = Math.max(longest, run);
        }
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return longest;
}

// ── Rule 3: Weekly quota (e.g. "3x a week", any days) ───────────────
// Ignores daily consecutiveness entirely — buckets logs into Mon-Sun
// weeks and streaks over whether each week hit its quota.

function getWeekStart(d: Date): Date {
    const day = d.getUTCDay(); // 0=Sun..6=Sat
    const diff = day === 0 ? -6 : 1 - day; // back to that week's Monday
    const start = new Date(d);
    start.setUTCDate(start.getUTCDate() + diff);
    return start;
}

function groupByWeek(dates: string[]): Map<string, number> {
    const counts = new Map<string, number>();
    for (const dateStr of dates) {
        const weekKey = dateToStr(getWeekStart(toUTCDate(dateStr)));
        counts.set(weekKey, (counts.get(weekKey) ?? 0) + 1);
    }
    return counts;
}

function enumerateWeeks(fromWeekStart: Date, toWeekStart: Date): string[] {
    const weeks: string[] = [];
    const cursor = new Date(fromWeekStart);
    while (cursor <= toWeekStart) {
        weeks.push(dateToStr(cursor));
        cursor.setUTCDate(cursor.getUTCDate() + 7);
    }
    return weeks;
}

export function calculateWeeklyStreaks(
    dates: string[],
    quota: number,
    asOf: string = todayDateString()
): { current: number; longest: number } {
    if (dates.length === 0 || quota <= 0) return { current: 0, longest: 0 };

    const counts = groupByWeek(dates);
    const sorted = [...dates].sort();
    const earliestWeekStart = getWeekStart(toUTCDate(sorted[0]));
    const asOfWeekStart = getWeekStart(toUTCDate(asOf));
    const allWeeks = enumerateWeeks(earliestWeekStart, asOfWeekStart);

    // Longest: best run of consecutive weeks meeting quota, across all history.
    let longest = 0;
    let run = 0;
    for (const week of allWeeks) {
        const met = (counts.get(week) ?? 0) >= quota;
        run = met ? run + 1 : 0;
        longest = Math.max(longest, run);
    }

    // Current: walk backward from this week. An in-progress week that hasn't
    // hit quota yet doesn't break the streak (it just doesn't count yet) —
    // only a fully-passed week that missed quota breaks it.
    let current = 0;
    let idx = allWeeks.length - 1;
    const currentWeekMet = (counts.get(allWeeks[idx]) ?? 0) >= quota;

    if (currentWeekMet) {
        current = 1;
        idx--;
    } else {
        idx--; // skip the in-progress week without breaking the streak
    }

    while (idx >= 0 && (counts.get(allWeeks[idx]) ?? 0) >= quota) {
        current++;
        idx--;
    }

    return { current, longest };
}

// ── Dispatcher ────────────────────────────────────────────────────────
// The single entry point server actions call — branches on habit.frequency
// so callers never need to know which rule set applies.

export function calculateStreaks(
    habit: HabitScheduleInfo,
    dates: string[],
    asOf: string = todayDateString()
): { current: number; longest: number } {
    switch (habit.frequency) {
        case "daily":
            return {
                current: calculateCurrentStreakFromDates(dates, asOf),
                longest: calculateLongestStreakFromDates(dates),
            };

        case "custom": {
            const targetDays = habit.target_days?.length ? habit.target_days : [0, 1, 2, 3, 4, 5, 6];
            return {
                current: calculateCustomCurrentStreak(dates, targetDays, asOf),
                longest: calculateCustomLongestStreak(dates, targetDays),
            };
        }

        case "weekly":
            return calculateWeeklyStreaks(dates, habit.weekly_target_count ?? 1, asOf);
    }
}