"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { evaluateNewlyQualifyingBadges } from "@/lib/badgeCriteria";
import type { Badge, UserBadge } from "@/types";

type ActionResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

async function getAuthedUser() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return { supabase, user };
}

/**
 * Shared by checkBadgeCriteria and fetchAllBadgesWithStatus so the numbers
 * that decide "is this badge unlocked" and "how close is the user" can
 * never drift apart — one calculation, two consumers.
 */
async function fetchUserGamificationStats(
    supabase: Awaited<ReturnType<typeof createClient>>,
    userId: string
) {
    const [{ data: profile }, { data: userHabits }, { count: totalCompletions }] = await Promise.all([
        supabase.from("profiles").select("total_xp").eq("id", userId).single(),
        supabase.from("habits").select("id").eq("user_id", userId),
        supabase.from("habit_logs").select("id", { count: "exact", head: true }).eq("user_id", userId),
    ]);

    const habitIds = (userHabits ?? []).map((h) => h.id);
    const { data: streaks } = habitIds.length
        ? await supabase.from("habit_streaks").select("longest_streak").in("habit_id", habitIds)
        : { data: [] as { longest_streak: number }[] };

    return {
        totalXp: profile?.total_xp ?? 0,
        bestStreak: (streaks ?? []).reduce((max, s) => Math.max(max, s.longest_streak), 0),
        totalCompletions: totalCompletions ?? 0,
    };
}

function currentValueFor(badge: Badge, stats: Awaited<ReturnType<typeof fetchUserGamificationStats>>): number {
    switch (badge.criteria_type) {
        case "xp":
            return stats.totalXp;
        case "streak":
            return stats.bestStreak;
        case "total_completions":
            return stats.totalCompletions;
        default:
            return 0;
    }
}

export async function unlockBadge(badgeId: string): Promise<ActionResult<UserBadge>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data, error } = await supabase
        .from("user_badges")
        .upsert(
            { user_id: user.id, badge_id: badgeId },
            { onConflict: "user_id,badge_id", ignoreDuplicates: true }
        )
        .select()
        .single();

    if (error) return { error: error.message };
    if (!data) {
        const { data: existing } = await supabase
            .from("user_badges")
            .select("*")
            .eq("user_id", user.id)
            .eq("badge_id", badgeId)
            .single();
        if (existing) return { data: existing };
        return { error: "Badge unlock failed for an unknown reason." };
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/badges");
    return { data };
}

export async function fetchUserBadges(): Promise<ActionResult<(UserBadge & { badge: Badge })[]>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data, error } = await supabase
        .from("user_badges")
        .select("*, badge:badges(*)")
        .eq("user_id", user.id)
        .order("unlocked_at", { ascending: false });

    if (error) return { error: error.message };
    return { data: (data ?? []) as (UserBadge & { badge: Badge })[] };
}

export interface BadgeWithProgress extends Badge {
    unlocked: boolean;
    unlocked_at: string | null;
    current_value: number;
    progress: number; // 0–1, capped at 1 even if current_value exceeds criteria_value
}

/** All badges, each flagged with unlock status AND how close the user currently is. */
export async function fetchAllBadgesWithStatus(): Promise<ActionResult<BadgeWithProgress[]>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const [{ data: allBadges, error: badgesError }, { data: userBadges }] = await Promise.all([
        supabase.from("badges").select("*").order("criteria_value", { ascending: true }),
        supabase.from("user_badges").select("badge_id, unlocked_at").eq("user_id", user.id),
    ]);

    if (badgesError) return { error: badgesError.message };

    const unlockedMap = new Map((userBadges ?? []).map((u) => [u.badge_id, u.unlocked_at]));
    const stats = await fetchUserGamificationStats(supabase, user.id);

    const data: BadgeWithProgress[] = (allBadges ?? []).map((b) => {
        const currentValue = currentValueFor(b, stats);
        return {
            ...b,
            unlocked: unlockedMap.has(b.id),
            unlocked_at: unlockedMap.get(b.id) ?? null,
            current_value: currentValue,
            progress: Math.min(1, b.criteria_value > 0 ? currentValue / b.criteria_value : 0),
        };
    });

    return { data };
}

export async function checkBadgeCriteria(): Promise<ActionResult<Badge[]>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const [stats, { data: allBadges }, { data: unlocked }] = await Promise.all([
        fetchUserGamificationStats(supabase, user.id),
        supabase.from("badges").select("*"),
        supabase.from("user_badges").select("badge_id").eq("user_id", user.id),
    ]);

    const alreadyUnlockedIds = new Set((unlocked ?? []).map((u) => u.badge_id));
    const newlyQualifying = evaluateNewlyQualifyingBadges(allBadges ?? [], alreadyUnlockedIds, stats);

    if (newlyQualifying.length === 0) return { data: [] };

    const results = await Promise.all(newlyQualifying.map((b) => unlockBadge(b.id)));
    const successfullyUnlocked = newlyQualifying.filter((_, i) => !results[i].error);

    return { data: successfullyUnlocked };
}