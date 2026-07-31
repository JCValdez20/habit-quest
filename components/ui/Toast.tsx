"use client";

import { toast } from "sonner";

export const showQuestToast = {

    success: (title: string, description?: string, xpGained?: number) => {
        toast.custom((t) => (
            <div className="flex items-center justify-between w-full p-4 bg-white dark:bg-[#2a2424] border-2 border-[#E8A93D] rounded-2xl shadow-lg gap-3">
                <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-xl bg-[#E8A93D]/15 text-[#E8A93D] flex items-center justify-center shrink-0 font-black">
                        ✓
                    </div>
                    <div>
                        <p className="text-sm font-bold text-[#14181B] dark:text-white">
                            {title}
                        </p>
                        {description && (
                            <p className="text-xs text-[#14181B]/60 dark:text-white/60 mt-0.5">
                                {description}
                            </p>
                        )}
                    </div>
                </div>


                {xpGained && (
                    <span className="flex items-center gap-1 bg-[#E8A93D]/15 text-[#E8A93D] border border-[#E8A93D]/30 px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0">
                        ⚡ +{xpGained} XP
                    </span>
                )}
            </div>
        ));
    },


    error: (title: string, description?: string) => {
        toast.error(title, {
            description: description,
            style: {
                border: "2px solid #ef4444",
                background: "#2a2424",
                color: "#fff",
            },
        });
    },
};