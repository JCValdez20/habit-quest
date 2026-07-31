import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { fetchUserHabits } from "@/app/actions/habit";
import { fetchHabitStats } from "@/app/actions/stats";
import HabitAnalytics from "@/components/calendar/HabitAnalytics";

export default async function CalendarPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const { data: habits, error } = await fetchUserHabits();
    const habitList = habits ?? [];
    const firstHabit = habitList[0];

    const now = new Date();
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth();

    let initialLogs: string[] = [];
    let initialStats = null;

    if (firstHabit) {
        const firstOfMonth = new Date(Date.UTC(year, month, 1));
        const gridStart = new Date(firstOfMonth);
        gridStart.setUTCDate(gridStart.getUTCDate() - firstOfMonth.getUTCDay());
        const gridEnd = new Date(gridStart);
        gridEnd.setUTCDate(gridEnd.getUTCDate() + 41);

        const { data: logs } = await supabase
            .from("habit_logs")
            .select("completed_on")
            .eq("habit_id", firstHabit.id)
            .eq("user_id", user.id)
            .gte("completed_on", gridStart.toISOString().split("T")[0])
            .lte("completed_on", gridEnd.toISOString().split("T")[0]);

        initialLogs = (logs ?? []).map((l) => l.completed_on);

        const statsResult = await fetchHabitStats(firstHabit.id, 30);
        initialStats = statsResult.data ?? null;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <header className="mb-8 sm:mb-12">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14181B] dark:text-white">
                    Your Habit Calendar
                </h1>
                <p className="text-sm text-[#14181B]/60 dark:text-white/60 mt-2">
                    Review your consistency over time.
                </p>
            </header>

            {error ? (
                <p className="text-red-500">Couldn't load habits: {error}</p>
            ) : (
                <HabitAnalytics
                    habits={habitList}
                    initialHabitId={firstHabit?.id ?? ""}
                    initialLogs={initialLogs}
                    initialStats={initialStats}
                    initialYear={year}
                    initialMonth={month}
                />
            )}
        </div>
    );
}