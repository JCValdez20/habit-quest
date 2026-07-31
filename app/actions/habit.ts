"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Habit, HabitInsert, HabitUpdate } from "@/types";

type ActionResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string };

async function getAuthedUser() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    return { supabase, user };
}

export async function createHabit(
    input: Omit<HabitInsert, "user_id">
): Promise<ActionResult<Habit>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };
    if (!input.name?.trim()) return { error: "Habit name is required." };

    const { data, error } = await supabase
        .from("habits")
        .insert({ ...input, user_id: user.id })
        .select()
        .single();

    if (error) return { error: error.message };
    if (!data) return { error: "Insert succeeded but no row was returned." };

    revalidatePath("/dashboard");
    return { data };
}

export async function fetchUserHabits(
    options: { includeArchived?: boolean } = {}
): Promise<ActionResult<Habit[]>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    let query = supabase.from("habits").select("*").eq("user_id", user.id);
    if (!options.includeArchived) query = query.eq("is_archived", false);

    const { data, error } = await query.order("created_at", { ascending: false });
    if (error) return { error: error.message };
    if (!data) return { error: "No habits data returned." };

    return { data };
}

export async function updateHabit(
    habitId: string,
    updates: HabitUpdate
): Promise<ActionResult<Habit>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data, error } = await supabase
        .from("habits")
        .update(updates)
        .eq("id", habitId)
        .eq("user_id", user.id)
        .select()
        .single();

    if (error) return { error: error.message };
    if (!data) return { error: "Habit not found, or you don't have permission to edit it." };

    revalidatePath("/dashboard");
    return { data };
}

export async function archiveHabit(habitId: string): Promise<ActionResult<Habit>> {
    const { supabase, user } = await getAuthedUser();
    if (!user) return { error: "You must be logged in." };

    const { data, error } = await supabase
        .from("habits")
        .update({ is_archived: true })
        .eq("id", habitId)
        .eq("user_id", user.id)
        .select()
        .single();

    if (error) return { error: error.message };
    if (!data) return { error: "Habit not found, or you don't have permission to archive it." };

    revalidatePath("/dashboard");
    return { data };
}