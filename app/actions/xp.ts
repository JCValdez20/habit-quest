"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { XpTransaction } from "@/types";

type ActionResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

async function getAuthedUser() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    return { supabase, user };
}

export interface AwardXPResult {
    transaction: XpTransaction | null;
    totalXP: number;
}

/**
 * Records an XP transaction and atomically updates profiles.total_xp.
 * `amount` may be negative (e.g. reversing XP when a log is removed) —
 * this is the single place XP is ever written, called by both
 * logHabitCompletion and removeHabitLog.
 */
export async function awardXP(
    amount: number,
    reason: string,
    habitId?: string | null
): Promise<ActionResult<AwardXPResult>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    if (amount === 0) {
        const { data: profile } = await supabase.from("profiles").select("total_xp").eq("id", user.id).single();
        return { data: { transaction: null, totalXP: profile?.total_xp ?? 0 } };
    }

    const { data: transaction, error: txError } = await supabase
        .from("xp_transactions")
        .insert({ user_id: user.id, habit_id: habitId ?? null, amount, reason })
        .select()
        .single();

    if (txError) return { error: txError.message };
    if (!transaction) return { error: "XP transaction insert returned no row." };

    const rpcName = amount >= 0 ? "increment_profile_xp" : "decrement_profile_xp";
    const { error: rpcError } = await supabase.rpc(rpcName, {
        p_user_id: user.id,
        p_amount: Math.abs(amount),
    });

    if (rpcError) return { error: rpcError.message };

    const { data: profile } = await supabase.from("profiles").select("total_xp").eq("id", user.id).single();

    revalidatePath("/dashboard");
    return { data: { transaction, totalXP: profile?.total_xp ?? 0 } };
}

export async function fetchTotalXP(): Promise<ActionResult<number>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data, error } = await supabase.from("profiles").select("total_xp").eq("id", user.id).single();
    if (error) return { error: error.message };
    if (!data) return { error: "Profile not found." };

    return { data: data.total_xp };
}