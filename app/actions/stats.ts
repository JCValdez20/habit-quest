"use server";

import { createClient } from "@/lib/supabase/server";
import {
    calculateCompletionRate,
    calculateWeekdayBreakdown,
    type HabitScheduleInfo,
} from "@/lib/statsCalculations";
import type { HabitStreak } from "@/types";

type ActionResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

async function getAuthedUser() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return { supabase, user };
}

export async function fetchHabitLogsInRange(
    habitId: string,
    startDate: string,
    endDate: string
): Promise<ActionResult<string[]>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data, error } = await supabase
        .from("habit_logs")
        .select("completed_on")
        .eq("habit_id", habitId)
        .eq("user_id", user.id)
        .gte("completed_on", startDate)
        .lte("completed_on", endDate);

    if (error) return { error: error.message };
    return { data: (data ?? []).map((r) => r.completed_on) };
}

export interface HabitStatsPayload {
    completionRate: number;
    completed: number;
    eligible: number;
    weekdayBreakdown: { day: string; count: number }[];
    streak: HabitStreak | null;
}

/** Everything the stats card needs for one habit, in a single round trip. */
export async function fetchHabitStats(
    habitId: string,
    days: number = 30
): Promise<ActionResult<HabitStatsPayload>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data: habit, error: habitError } = await supabase
        .from("habits")
        .select("frequency, target_days, weekly_target_count")
        .eq("id", habitId)
        .eq("user_id", user.id)
        .single();

    if (habitError) return { error: habitError.message };
    if (!habit) return { error: "Habit not found." };

    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    const endStr = end.toISOString().split("T")[0];
    const startStr = start.toISOString().split("T")[0];

    const { data: logs, error: logsError } = await supabase
        .from("habit_logs")
        .select("completed_on")
        .eq("habit_id", habitId)
        .eq("user_id", user.id)
        .gte("completed_on", startStr)
        .lte("completed_on", endStr);

    if (logsError) return { error: logsError.message };

    const dates = (logs ?? []).map((r) => r.completed_on);
    const scheduleInfo: HabitScheduleInfo = habit;
    const { rate, completed, eligible } = calculateCompletionRate(scheduleInfo, dates, startStr, endStr);
    const weekdayBreakdown = calculateWeekdayBreakdown(dates);

    const { data: streak } = await supabase
        .from("habit_streaks")
        .select("*")
        .eq("habit_id", habitId)
        .maybeSingle();

    return { data: { completionRate: rate, completed, eligible, weekdayBreakdown, streak: streak ?? null } };
}