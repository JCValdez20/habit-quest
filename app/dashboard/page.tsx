import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import HabitsSection from "@/components/habits/HabitsSection";
import { fetchUserHabits } from "@/app/actions/habit";
import { fetchTotalXP } from "@/app/actions/xp";

export default async function Dashboard() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: totalXP } = await fetchTotalXP();

    if (!user) {
        redirect("/login");
    }

    const userName = user.user_metadata?.full_name || user.email;
    const { data: habits, error } = await fetchUserHabits();


    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 6);


    const startDateStr = weekAgo.toISOString().split("T")[0];


    const { data: logs } = await supabase
        .from("habit_logs")
        .select("habit_id, completed_on")
        .eq("user_id", user.id)
        .gte("completed_on", startDateStr);

    return (

        <div className="max-w-4xl mx-auto">
            <header className="flex items-center justify-between mb-12">
                <h1 className="text-3xl font-extrabold tracking-tight text-[#14181B] dark:text-white">
                    Welcome back, {userName}! 👋
                </h1>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E8A93D]/15">
                    <span className="text-sm">⚡</span>
                    <span className="text-sm font-bold text-[#14181B] dark:text-white tabular-nums">
                        {(totalXP ?? 0).toLocaleString()}
                    </span>
                    <span className="text-xs text-[#14181B]/50 dark:text-white/50">XP</span>
                </div>
            </header>

            {error ? (
                <p className="text-red-500">Couldn't load habits: {error}</p>
            ) : (
                <HabitsSection
                    initialHabits={habits ?? []}
                    initialLogs={logs ?? []}
                />
            )}
        </div>
    );
}