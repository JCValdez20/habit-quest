import type { Badge } from "@/types";

export interface UserGamificationStats {
    totalXp: number;
    bestStreak: number; // best-ever (longest) streak across all of the user's habits
    totalCompletions: number; // total habit_logs rows, across all habits
}

export function evaluateNewlyQualifyingBadges(
    badges: Badge[],
    alreadyUnlockedIds: Set<string>,
    stats: UserGamificationStats
): Badge[] {
    return badges.filter((badge) => {
        if (alreadyUnlockedIds.has(badge.id)) return false;

        switch (badge.criteria_type) {
            case "xp":
                return stats.totalXp >= badge.criteria_value;
            case "streak":
                return stats.bestStreak >= badge.criteria_value;
            case "total_completions":
                return stats.totalCompletions >= badge.criteria_value;
            default:
                return false;
        }
    });
}