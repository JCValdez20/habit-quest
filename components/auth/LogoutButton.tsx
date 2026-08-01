"use client";

import { useTransition } from "react";
import { logOut } from "@/app/actions/auth";

export default function LogoutButton({ collapsed = false }: { collapsed?: boolean }) {
    const [isPending, startTransition] = useTransition();

    function handleLogout() {
        startTransition(async () => {
            await logOut();
        });
    }

    return (
        <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            className={`flex items-center gap-3 rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] disabled:opacity-60 disabled:cursor-not-allowed ${
                isPending
                    ? "text-[#E8A93D] dark:text-[#E8A93D]"
                    : "text-[#14181B]/60 dark:text-white/60 hover:text-[#14181B] dark:hover:text-white hover:bg-[#14181B]/5 dark:hover:bg-white/5"
            } ${collapsed ? "justify-center p-2" : "w-full px-3 py-2.5 text-sm"}`}
            title={collapsed ? "Log out" : undefined}
        >
            {isPending ? (
                /* Spinning loader */
                <svg
                    className="shrink-0 animate-spin-slow"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
            ) : (
                /* Default logout icon */
                <svg
                    className="shrink-0"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" x2="9" y1="12" y2="12" />
                </svg>
            )}

            {!collapsed && (
                <span>{isPending ? "Logging out…" : "Log out"}</span>
            )}
        </button>
    );
}