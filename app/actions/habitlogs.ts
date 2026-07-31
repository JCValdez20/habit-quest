"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { syncHabitStreak } from "@/app/actions/streaks";
import { awardXP } from "@/app/actions/xp";
import { checkBadgeCriteria } from "@/app/actions/badges";
import type { HabitLog, Badge } from "@/types";

type ActionResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

async function getAuthedUser() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return { supabase, user };
}

function today(): string {
    return new Date().toISOString().split("T")[0];
}

export interface LogCompletionResult {
    log: HabitLog;
    xpAwarded: number;
    totalXP: number;
    newBadges: Badge[];
}

export async function logHabitCompletion(
    habitId: string,
    completedOn: string = today(),
    note?: string
): Promise<ActionResult<LogCompletionResult>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data: habit, error: habitError } = await supabase
        .from("habits")
        .select("xp_reward")
        .eq("id", habitId)
        .eq("user_id", user.id)
        .single();

    if (habitError) return { error: habitError.message };
    if (!habit) return { error: "Habit not found." };

    const { data: log, error: logError } = await supabase
        .from("habit_logs")
        .insert({
            habit_id: habitId,
            user_id: user.id,
            completed_on: completedOn,
            note: note?.trim() || null,
        })
        .select()
        .single();

    if (logError) {
        if (logError.code === "23505") {
            return { error: "You've already logged this habit for that day." };
        }
        return { error: logError.message };
    }
    if (!log) return { error: "Insert succeeded but no row was returned." };

    await syncHabitStreak(habitId);

    const xpResult = await awardXP(habit.xp_reward, "habit_completed", habitId);
    const totalXP = xpResult.data?.totalXP ?? 0;

    const badgeResult = await checkBadgeCriteria();
    const newBadges = badgeResult.data ?? [];

    revalidatePath("/dashboard");
    return {
        data: { log, xpAwarded: habit.xp_reward, totalXP, newBadges },
    };
}

export async function removeHabitLog(
    habitId: string,
    completedOn: string = today()
): Promise<ActionResult<{ removed: true }>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data: deletedLog, error: deleteError } = await supabase
        .from("habit_logs")
        .delete()
        .eq("habit_id", habitId)
        .eq("user_id", user.id)
        .eq("completed_on", completedOn)
        .select()
        .single();

    if (deleteError) return { error: deleteError.message };
    if (!deletedLog) return { error: "No log found for that day." };

    const { data: matchingXp } = await supabase
        .from("xp_transactions")
        .select("id, amount")
        .eq("habit_id", habitId)
        .eq("user_id", user.id)
        .eq("reason", "habit_completed")
        .gte("created_at", `${completedOn}T00:00:00`)
        .lt("created_at", `${completedOn}T23:59:59`)
        .limit(1)
        .maybeSingle();

    if (matchingXp) {
        await awardXP(-matchingXp.amount, "log_removed", habitId);
    }

    await syncHabitStreak(habitId);

    revalidatePath("/dashboard");
    return { data: { removed: true } };
}