import type { Database } from "./database.types";


export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Habit = Database["public"]["Tables"]["habits"]["Row"];
export type HabitLog = Database["public"]["Tables"]["habit_logs"]["Row"];
export type HabitStreak = Database["public"]["Tables"]["habit_streaks"]["Row"];
export type XpTransaction = Database["public"]["Tables"]["xp_transactions"]["Row"];
export type Badge = Database["public"]["Tables"]["badges"]["Row"];
export type UserBadge = Database["public"]["Tables"]["user_badges"]["Row"];


export type HabitInsert = Database["public"]["Tables"]["habits"]["Insert"];
export type HabitUpdate = Database["public"]["Tables"]["habits"]["Update"];


export type Frequency = Database["public"]["Enums"]["frequency_type"];


export type HabitWithStreak = Habit & {
    habit_streaks: HabitStreak | null;
};


export interface CalendarDay {
    date: string;
    completed: boolean;
}