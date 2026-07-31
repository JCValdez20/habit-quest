"use client";

import { createContext, useContext, useState, useCallback } from "react";
import BadgeUnlockModal from "./BadgeUnlockModal";
import type { Badge } from "@/types";

interface GamificationContextValue {
    celebrateBadges: (badges: Badge[]) => void;
}

const GamificationContext = createContext<GamificationContextValue | null>(null);

export function useGamification() {
    const ctx = useContext(GamificationContext);
    if (!ctx) throw new Error("useGamification must be used within a GamificationProvider");
    return ctx;
}

export default function GamificationProvider({ children }: { children: React.ReactNode }) {
    const [queue, setQueue] = useState<Badge[]>([]);

    const celebrateBadges = useCallback((badges: Badge[]) => {
        if (badges.length === 0) return;
        setQueue((prev) => [...prev, ...badges]);
    }, []);

    function dismissCurrent() {
        setQueue((prev) => prev.slice(1));
    }

    return (
        <GamificationContext.Provider value={{ celebrateBadges }}>
            {children}
            {queue[0] && <BadgeUnlockModal badge={queue[0]} onDismiss={dismissCurrent} />}
        </GamificationContext.Provider>
    );
}