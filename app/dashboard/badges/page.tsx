import { fetchAllBadgesWithStatus } from "@/app/actions/badges";

function formatProgressLabel(criteriaType: string, current: number, target: number) {
    const clampedCurrent = Math.min(current, target);
    switch (criteriaType) {
        case "xp":
            return `${clampedCurrent.toLocaleString()} / ${target.toLocaleString()} XP`;
        case "streak":
            return `${clampedCurrent} / ${target} day streak`;
        case "total_completions":
            return `${clampedCurrent} / ${target} completions`;
        default:
            return `${clampedCurrent} / ${target}`;
    }
}

export default async function BadgesPage() {
    const { data: badges, error } = await fetchAllBadgesWithStatus();

    return (
        <div className="max-w-4xl mx-auto">
            <header className="mb-8 sm:mb-12">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14181B] dark:text-white">
                    Achievements
                </h1>
                <p className="text-sm text-[#14181B]/60 dark:text-white/60 mt-2">
                    Milestones you've unlocked on your habit journey.
                </p>
            </header>

            {error ? (
                <p className="text-red-500">Couldn't load badges: {error}</p>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    {(badges ?? []).map((badge) => (
                        <div
                            key={badge.id}
                            className={`p-4 sm:p-5 rounded-2xl border text-center transition-all ${badge.unlocked
                                    ? "bg-white dark:bg-[#2a2424] border-[#E8A93D]/30 shadow-sm"
                                    : "bg-[#F6F3EC]/50 dark:bg-[#2a2424]/40 border-black/5 dark:border-white/5"
                                }`}
                        >
                            <div
                                className={`mx-auto mb-3 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full text-2xl sm:text-3xl ${badge.unlocked ? "bg-[#E8A93D]/15" : "bg-black/5 dark:bg-white/5 grayscale opacity-40"
                                    }`}
                            >
                                {badge.icon ?? "🏆"}
                            </div>

                            <p className={`text-sm font-bold ${badge.unlocked ? "text-[#14181B] dark:text-white" : "text-[#14181B]/40 dark:text-white/40"}`}>
                                {badge.name}
                            </p>
                            <p className="text-xs text-[#14181B]/50 dark:text-white/50 mt-1 leading-snug">
                                {badge.description}
                            </p>

                            {badge.unlocked && badge.unlocked_at ? (
                                <p className="text-[10px] font-semibold text-[#E8A93D] mt-2">
                                    {new Date(badge.unlocked_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                </p>
                            ) : (
                                <div className="mt-3">
                                    <div className="h-1.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-[#E8A93D] transition-all duration-500"
                                            style={{ width: `${badge.progress * 100}%` }}
                                        />
                                    </div>
                                    <p className="text-[10px] font-semibold text-[#14181B]/50 dark:text-white/50 mt-1.5">
                                        {formatProgressLabel(badge.criteria_type, badge.current_value, badge.criteria_value)}
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}