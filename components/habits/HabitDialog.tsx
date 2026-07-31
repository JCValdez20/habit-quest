"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import { createHabit } from "@/app/actions/habit";
import Button from "@/components/ui/Button";
import type { Habit, Frequency } from "@/types";
import { showQuestToast } from "@/components/ui/Toast";

const ICONS = ["✅", "💧", "📖", "🏃", "🧘", "🥗", "😴", "✍️", "🎯", "💪", "🚴", "🌿"];
const COLORS = ["#E8A93D", "#6B8F71", "#4A6FA5", "#B5566B", "#8A6FB5", "#E07B4F", "#4AADA5"];
const DAYS = [
    { label: "S", fullLabel: "Sun", value: 0 },
    { label: "M", fullLabel: "Mon", value: 1 },
    { label: "T", fullLabel: "Tue", value: 2 },
    { label: "W", fullLabel: "Wed", value: 3 },
    { label: "T", fullLabel: "Thu", value: 4 },
    { label: "F", fullLabel: "Fri", value: 5 },
    { label: "S", fullLabel: "Sat", value: 6 },
];

const FREQUENCIES: { value: Frequency; label: string }[] = [
    { value: "daily", label: "Daily" },
    { value: "weekly", label: "Weekly" },
    { value: "custom", label: "Custom days" },
];

export default function HabitDialog({
    onCreated,
}: {
    onCreated: (habit: Habit) => void;
}) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [icon, setIcon] = useState(ICONS[0]);
    const [color, setColor] = useState(COLORS[0]);
    const [frequency, setFrequency] = useState<Frequency>("daily");
    const [targetDays, setTargetDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();
    const nameRef = useRef<HTMLInputElement>(null);
    const [weeklyTargetCount, setWeeklyTargetCount] = useState(3);


    /* Focus name field when dialog opens */
    useEffect(() => {
        if (open) {
            const t = setTimeout(() => nameRef.current?.focus(), 50);
            return () => clearTimeout(t);
        }
    }, [open]);

    /* Lock body scroll & handle Escape */
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = "";
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    function toggleDay(day: number) {
        setTargetDays((prev) =>
            prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
        );
    }

    function reset() {
        setName("");
        setDescription("");
        setIcon(ICONS[0]);
        setColor(COLORS[0]);
        setFrequency("daily");
        setTargetDays([0, 1, 2, 3, 4, 5, 6]);
        setWeeklyTargetCount(3);
        setError(null);
    }

    function handleClose() {
        reset();
        setOpen(false);
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);

        startTransition(async () => {
            const result = await createHabit({
                name,
                description: description.trim() || null,
                icon,
                color,
                frequency,
                target_days: frequency === "custom" ? targetDays : null,
                weekly_target_count: frequency === "weekly" ? weeklyTargetCount : null,
            });

            if (result.error) {
                setError(result.error);
                showQuestToast.error("Failed to create habit", result.error);
                return;
            }

            showQuestToast.success(
                "Habit created!",
                `"${result.data!.name}" has been added to your list.`
            );
            onCreated(result.data!);
            reset();
            setOpen(false);
        });
    }

    return (
        <>

            <Button onClick={() => setOpen(true)}>
                <span className="flex items-center gap-1.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="12" x2="12" y1="5" y2="19" />
                        <line x1="5" x2="19" y1="12" y2="12" />
                    </svg>
                    <span>New habit</span>
                </span>
            </Button>

            {open && (
                <>

                    <div
                        onClick={handleClose}
                        aria-hidden="true"
                        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm animate-fadeIn"
                    />


                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="habit-dialog-title"
                        className="
                            fixed z-50
                            /* mobile: bottom sheet */
                            bottom-0 left-0 right-0 rounded-t-3xl
                            /* desktop: centered modal */
                            md:bottom-auto md:left-1/2 md:right-auto md:top-1/2
                            md:-translate-x-1/2 md:-translate-y-1/2
                            md:w-full md:max-w-lg md:rounded-3xl
                            bg-white dark:bg-[#1e1a1a]
                            max-h-[92dvh] md:max-h-[88vh]
                            flex flex-col
                            shadow-2xl
                            animate-slideUp md:animate-fadeIn
                        "
                    >

                        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-black/5 dark:border-white/5 shrink-0">
                            <div>
                                <h2 id="habit-dialog-title" className="text-lg font-extrabold tracking-tight text-[#14181B] dark:text-white">
                                    New habit
                                </h2>
                                <p className="text-xs text-[#14181B]/40 dark:text-white/40 mt-0.5">
                                    Build something worth keeping
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleClose}
                                aria-label="Close"
                                className="flex h-8 w-8 items-center justify-center rounded-full bg-black/5 dark:bg-white/5 text-[#14181B]/50 dark:text-white/50 hover:bg-black/10 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                                    <line x1="18" y1="6" x2="6" y2="18" />
                                    <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                            </button>
                        </div>


                        <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto">
                            <div className="px-6 py-5 space-y-6">


                                <div>
                                    <label className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-2">
                                        Habit name
                                    </label>
                                    <input
                                        ref={nameRef}
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        maxLength={80}
                                        className="w-full rounded-xl px-4 py-3 bg-[#F6F3EC] dark:bg-[#2a2424] text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 border border-transparent focus:outline-none focus:border-[#E8A93D] transition-colors text-sm font-medium"
                                        placeholder="e.g. Drink 8 glasses of water"
                                    />
                                </div>


                                <div>
                                    <label className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-2">
                                        Description{" "}
                                        <span className="normal-case font-normal text-[#14181B]/30 dark:text-white/30">(optional)</span>
                                    </label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        maxLength={280}
                                        rows={2}
                                        className="w-full rounded-xl px-4 py-3 bg-[#F6F3EC] dark:bg-[#2a2424] text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 border border-transparent focus:outline-none focus:border-[#E8A93D] transition-colors resize-none text-sm"
                                        placeholder="Why does this habit matter to you?"
                                    />
                                </div>


                                <div className="flex gap-6">

                                    <div className="flex-1">
                                        <label className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-3">
                                            Icon
                                        </label>
                                        <div className="grid grid-cols-6 gap-2">
                                            {ICONS.map((i) => (
                                                <button
                                                    type="button"
                                                    key={i}
                                                    onClick={() => setIcon(i)}
                                                    className={`h-10 w-full rounded-xl flex items-center justify-center text-lg transition-all ${icon === i
                                                        ? "ring-2 ring-[#E8A93D] bg-[#E8A93D]/10 scale-110"
                                                        : "bg-[#F6F3EC] dark:bg-[#2a2424] hover:bg-[#14181B]/5 dark:hover:bg-white/5"
                                                        }`}
                                                >
                                                    {i}
                                                </button>
                                            ))}
                                        </div>
                                    </div>


                                    <div className="shrink-0">
                                        <label className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-3">
                                            Color
                                        </label>
                                        <div className="flex flex-col gap-2">
                                            {COLORS.map((c) => (
                                                <button
                                                    type="button"
                                                    key={c}
                                                    onClick={() => setColor(c)}
                                                    style={{ backgroundColor: c }}
                                                    aria-label={`Color ${c}`}
                                                    className={`h-7 w-7 rounded-full transition-all ${color === c
                                                        ? "ring-2 ring-offset-2 ring-[#14181B] dark:ring-white scale-110"
                                                        : "opacity-70 hover:opacity-100 hover:scale-105"
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>


                                <div>
                                    <label className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-3">
                                        Frequency
                                    </label>
                                    <div className="flex rounded-xl overflow-hidden bg-[#F6F3EC] dark:bg-[#2a2424] p-1 gap-1">
                                        {FREQUENCIES.map((f) => (
                                            <button
                                                type="button"
                                                key={f.value}
                                                onClick={() => setFrequency(f.value)}
                                                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${frequency === f.value
                                                    ? "bg-white dark:bg-[#3a3232] text-[#14181B] dark:text-white shadow-sm"
                                                    : "text-[#14181B]/50 dark:text-white/50 hover:text-[#14181B] dark:hover:text-white"
                                                    }`}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>


                                {frequency === "custom" && (
                                    <div>
                                        <label className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-3">
                                            Days
                                        </label>
                                        <div className="flex gap-2 justify-between">
                                            {DAYS.map((d) => (
                                                <button
                                                    type="button"
                                                    key={d.value}
                                                    onClick={() => toggleDay(d.value)}
                                                    aria-label={d.fullLabel}
                                                    aria-pressed={targetDays.includes(d.value)}
                                                    className={`flex-1 h-10 rounded-xl text-xs font-bold transition-all ${targetDays.includes(d.value)
                                                        ? "bg-[#E8A93D] text-white shadow-md shadow-[#E8A93D]/25"
                                                        : "bg-[#F6F3EC] dark:bg-[#2a2424] text-[#14181B]/50 dark:text-white/50 hover:bg-[#14181B]/5 dark:hover:bg-white/5"
                                                        }`}
                                                >
                                                    {d.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {frequency === "weekly" && (
                                    <div>
                                        <label className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-3">
                                            Times per week
                                        </label>
                                        <div className="flex items-center gap-4 rounded-xl bg-[#F6F3EC] dark:bg-[#2a2424] px-4 py-3">
                                            <button
                                                type="button"
                                                onClick={() => setWeeklyTargetCount((c) => Math.max(1, c - 1))}
                                                aria-label="Decrease"
                                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white dark:bg-[#3a3232] text-[#14181B] dark:text-white font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]"
                                            >
                                                −
                                            </button>

                                            <div className="flex-1 text-center">
                                                <span className="text-2xl font-extrabold text-[#14181B] dark:text-white tabular-nums">
                                                    {weeklyTargetCount}
                                                </span>
                                                <span className="ml-1.5 text-xs text-[#14181B]/50 dark:text-white/50">
                                                    {weeklyTargetCount === 1 ? "day" : "days"} / week
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setWeeklyTargetCount((c) => Math.min(7, c + 1))}
                                                aria-label="Increase"
                                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white dark:bg-[#3a3232] text-[#14181B] dark:text-white font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                )}


                                {error && (
                                    <p className="text-sm text-red-500 bg-red-50 dark:bg-red-500/10 px-3 py-2 rounded-lg">
                                        {error}
                                    </p>
                                )}
                            </div>


                            <div className="flex gap-3 px-6 py-5 border-t border-black/5 dark:border-white/5 shrink-0 bg-white dark:bg-[#1e1a1a]">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="flex-1 py-3 text-sm font-semibold rounded-xl bg-[#F6F3EC] dark:bg-[#2a2424] text-[#14181B]/70 dark:text-white/70 hover:bg-[#14181B]/8 dark:hover:bg-white/8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D]"
                                >
                                    Cancel
                                </button>
                                <Button type="submit" className="flex-1" disabled={isPending}>
                                    {isPending ? (
                                        <span className="flex items-center justify-center gap-2">
                                            <span className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                                            Creating…
                                        </span>
                                    ) : (
                                        "Create habit"
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>
                </>
            )}


            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to   { opacity: 1; }
                }
                @keyframes slideUp {
                    from { transform: translateY(100%); opacity: 0; }
                    to   { transform: translateY(0);    opacity: 1; }
                }
                .animate-fadeIn  { animation: fadeIn  0.18s ease both; }
                .animate-slideUp { animation: slideUp 0.28s cubic-bezier(0.32,0.72,0,1) both; }
            `}</style>
        </>
    );
}