"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { calculateStreaks, type HabitScheduleInfo } from "@/lib/streakCalculations";
import type { HabitStreak } from "@/types";

type ActionResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

async function getAuthedUser() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return { supabase, user };
}

async function fetchHabitSchedule(
    supabase: Awaited<ReturnType<typeof createClient>>,
    habitId: string,
    userId: string
): Promise<{ habit: HabitScheduleInfo; error?: undefined } | { habit?: undefined; error: string }> {
    const { data, error } = await supabase
        .from("habits")
        .select("frequency, target_days, weekly_target_count")
        .eq("id", habitId)
        .eq("user_id", userId)
        .single();

    if (error) return { error: error.message };
    if (!data) return { error: "Habit not found." };
    return { habit: data };
}

async function fetchCompletedDates(
    supabase: Awaited<ReturnType<typeof createClient>>,
    habitId: string,
    userId: string
): Promise<{ dates: string[]; error?: undefined } | { dates?: undefined; error: string }> {
    const { data, error } = await supabase
        .from("habit_logs")
        .select("completed_on")
        .eq("habit_id", habitId)
        .eq("user_id", userId);

    if (error) return { error: error.message };
    return { dates: (data ?? []).map((row) => row.completed_on) };
}

/** Recomputes current_streak using the habit's own frequency rule and writes it. */
export async function calculateCurrentStreak(habitId: string): Promise<ActionResult<number>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const scheduleResult = await fetchHabitSchedule(supabase, habitId, user.id);
    if (scheduleResult.error || !scheduleResult.habit) return { error: scheduleResult.error ?? "Habit not found." };

    const datesResult = await fetchCompletedDates(supabase, habitId, user.id);
    if (datesResult.error || !datesResult.dates) return { error: datesResult.error ?? "Could not fetch logs." };

    const { current } = calculateStreaks(scheduleResult.habit, datesResult.dates);
    const sorted = [...datesResult.dates].sort();
    const lastCompletedOn = sorted.length ? sorted[sorted.length - 1] : null;

    const { error: upsertError } = await supabase
        .from("habit_streaks")
        .upsert(
            { habit_id: habitId, current_streak: current, last_completed_on: lastCompletedOn },
            { onConflict: "habit_id" }
        );

    if (upsertError) return { error: upsertError.message };

    revalidatePath("/dashboard");
    return { data: current };
}

/** Recomputes longest_streak using the habit's own frequency rule and writes it. */
export async function calculateLongestStreak(habitId: string): Promise<ActionResult<number>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const scheduleResult = await fetchHabitSchedule(supabase, habitId, user.id);
    if (scheduleResult.error || !scheduleResult.habit) return { error: scheduleResult.error ?? "Habit not found." };

    const datesResult = await fetchCompletedDates(supabase, habitId, user.id);
    if (datesResult.error || !datesResult.dates) return { error: datesResult.error ?? "Could not fetch logs." };

    const { longest } = calculateStreaks(scheduleResult.habit, datesResult.dates);

    const { error: upsertError } = await supabase
        .from("habit_streaks")
        .upsert({ habit_id: habitId, longest_streak: longest }, { onConflict: "habit_id" });

    if (upsertError) return { error: upsertError.message };

    revalidatePath("/dashboard");
    return { data: longest };
}

/**
 * Computes BOTH streaks from a single fetch of habit + logs and writes both
 * in one upsert. This is what logHabitCompletion / removeHabitLog should
 * call — it's the efficient version of calling the two functions above back
 * to back (which would fetch the same data twice).
 */
export async function syncHabitStreak(habitId: string): Promise<ActionResult<HabitStreak>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const scheduleResult = await fetchHabitSchedule(supabase, habitId, user.id);
    if (scheduleResult.error || !scheduleResult.habit) return { error: scheduleResult.error ?? "Habit not found." };

    const datesResult = await fetchCompletedDates(supabase, habitId, user.id);
    if (datesResult.error || !datesResult.dates) return { error: datesResult.error ?? "Could not fetch logs." };

    const { current, longest } = calculateStreaks(scheduleResult.habit, datesResult.dates);
    const sorted = [...datesResult.dates].sort();
    const lastCompletedOn = sorted.length ? sorted[sorted.length - 1] : null;

    const { data, error } = await supabase
        .from("habit_streaks")
        .upsert(
            {
                habit_id: habitId,
                current_streak: current,
                longest_streak: longest,
                last_completed_on: lastCompletedOn,
            },
            { onConflict: "habit_id" }
        )
        .select()
        .single();

    if (error) return { error: error.message };
    if (!data) return { error: "Streak upsert returned no row." };

    revalidatePath("/dashboard");
    return { data };
}

export async function fetchHabitStreak(habitId: string): Promise<ActionResult<HabitStreak | null>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data, error } = await supabase
        .from("habit_streaks")
        .select("*")
        .eq("habit_id", habitId)
        .maybeSingle();

    if (error) return { error: error.message };
    return { data };
}