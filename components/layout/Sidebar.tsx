"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "@/components/ui/Logo";
import LogoutButton from "@/components/auth/LogoutButton";
import ThemeToggle from "@/components/ui/ThemeToggle";

interface SidebarUser {
    name: string;
    email: string;
    avatarUrl?: string | null;
}

const navItems = [
    {
        name: "Dashboard",
        href: "/dashboard",
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="7" height="9" x="3" y="3" rx="1" />
                <rect width="7" height="5" x="14" y="3" rx="1" />
                <rect width="7" height="9" x="14" y="12" rx="1" />
                <rect width="7" height="5" x="3" y="16" rx="1" />
            </svg>
        ),
    },
    {
        name: "Calendar",
        href: "/dashboard/calendar",
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                <line x1="16" x2="16" y1="2" y2="6" />
                <line x1="8" x2="8" y1="2" y2="6" />
                <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
        ),
    },
    {
        name: "Achievements",
        href: "/dashboard/badges",
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="6" />
                <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
            </svg>
        ),
    },
];

function getInitials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function HamburgerIcon() {
    return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" x2="20" y1="7" y2="7" />
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="17" y2="17" />
        </svg>
    );
}

function CloseIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" x2="6" y1="6" y2="18" />
            <line x1="6" x2="18" y1="6" y2="18" />
        </svg>
    );
}

function ChevronIcon({ collapsed }: { collapsed: boolean }) {
    return (
        <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
        >
            <polyline points="15 18 9 12 15 6" />
        </svg>
    );
}

function UserAvatar({ user, size = 36 }: { user: SidebarUser; size?: number }) {
    if (user.avatarUrl) {
        return (
            <img
                src={user.avatarUrl}
                alt={user.name}
                style={{ width: size, height: size }}
                className="rounded-full object-cover shrink-0"
            />
        );
    }
    return (
        <div
            style={{ width: size, height: size }}
            className="flex items-center justify-center rounded-full bg-[#E8A93D]/15 text-[#E8A93D] text-xs font-bold shrink-0"
        >
            {getInitials(user.name)}
        </div>
    );
}

function NavLinks({
    pathname,
    collapsed,
    onNavigate,
}: {
    pathname: string;
    collapsed: boolean;
    onNavigate: () => void;
}) {
    return (
        <nav className="flex-1 px-3 py-6 space-y-1">
            {!collapsed && (
                <p className="px-2 text-xs font-semibold tracking-widest uppercase text-[#14181B]/40 dark:text-white/40 mb-4">
                    Your Quest
                </p>
            )}

            {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                    <div key={item.name} className="relative group">
                        <Link
                            href={item.href}
                            onClick={onNavigate}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] ${collapsed ? "justify-center" : ""
                                } ${isActive
                                    ? "bg-[#E8A93D]/10 text-[#E8A93D]"
                                    : "text-[#14181B]/70 dark:text-white/70 hover:bg-[#14181B]/5 dark:hover:bg-white/5 hover:text-[#14181B] dark:hover:text-white"
                                }`}
                        >
                            {item.icon}
                            {!collapsed && item.name}
                        </Link>

                        {collapsed && (
                            <span className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 whitespace-nowrap rounded-md bg-[#14181B] dark:bg-white px-2 py-1 text-xs font-medium text-white dark:text-[#14181B] opacity-0 group-hover:opacity-100 transition-opacity z-50">
                                {item.name}
                            </span>
                        )}
                    </div>
                );
            })}
        </nav>
    );
}

export default function Sidebar({ user }: { user: SidebarUser }) {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const saved = localStorage.getItem("sidebar-collapsed");
        if (saved === "true") setCollapsed(true);
        setMounted(true);
    }, []);

    useEffect(() => {
        if (mounted) localStorage.setItem("sidebar-collapsed", String(collapsed));
    }, [collapsed, mounted]);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [mobileOpen]);

    return (
        <>

            <div className="md:hidden fixed top-0 inset-x-0 z-30 h-16 flex items-center justify-between px-4 bg-white/80 dark:bg-[#2a2424]/80 backdrop-blur-md border-b border-[#14181B]/10 dark:border-white/10">
                <button
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open menu"
                    className="p-2 -ml-2 text-[#14181B] dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-lg"
                >
                    <HamburgerIcon />
                </button>
                <Logo />
                <button
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open menu"
                    className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-full"
                >
                    <UserAvatar user={user} size={32} />
                </button>
            </div>


            <div
                onClick={() => setMobileOpen(false)}
                aria-hidden="true"
                className={`md:hidden fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 ${mobileOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                    }`}
            />

            <aside
                className={`md:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[80vw] flex flex-col bg-white dark:bg-[#2a2424] transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="h-16 flex items-center justify-between px-4 border-b border-[#14181B]/10 dark:border-white/10">
                    <Logo />
                    <button
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close menu"
                        className="p-2 text-[#14181B]/60 dark:text-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-lg"
                    >
                        <CloseIcon />
                    </button>
                </div>

                <div className="flex items-center gap-3 px-4 py-4 border-b border-[#14181B]/10 dark:border-white/10">
                    <UserAvatar user={user} size={40} />
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#14181B] dark:text-white truncate">
                            {user.name}
                        </p>
                        <p className="text-xs text-[#14181B]/50 dark:text-white/50 truncate">
                            {user.email}
                        </p>
                    </div>
                </div>

                <NavLinks pathname={pathname} collapsed={false} onNavigate={() => setMobileOpen(false)} />


                <div className="p-4 border-t border-[#14181B]/10 dark:border-white/10 flex items-center justify-between gap-2">
                    <ThemeToggle />
                    <div className="flex-1">
                        <LogoutButton />
                    </div>
                </div>
            </aside>


            <aside
                className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen bg-white dark:bg-[#2a2424] border-r border-[#14181B]/10 dark:border-white/10 transition-[width] duration-300 ${collapsed ? "w-20" : "w-64"
                    }`}
            >
                <div className={`flex flex-col border-b border-[#14181B]/10 dark:border-white/10 transition-all ${collapsed ? "p-4 items-center" : "p-6 items-start"}`}>
                    {!collapsed && (
                        <Link href="/dashboard" className="mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm">
                            <Logo />
                        </Link>
                    )}
                    <button
                        onClick={() => setCollapsed((c) => !c)}
                        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className={`p-2 rounded-lg text-[#14181B]/50 dark:text-white/50 hover:bg-[#14181B]/5 dark:hover:bg-white/5 hover:text-[#14181B] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] ${collapsed ? "" : "-ml-2"
                            }`}
                    >
                        <ChevronIcon collapsed={collapsed} />
                    </button>
                </div>

                <div className={`flex items-center gap-3 px-4 py-4 border-b border-[#14181B]/10 dark:border-white/10 ${collapsed ? "justify-center px-2" : ""}`}>
                    <UserAvatar user={user} size={36} />
                    {!collapsed && (
                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#14181B] dark:text-white truncate">
                                {user.name}
                            </p>
                            <p className="text-xs text-[#14181B]/50 dark:text-white/50 truncate">
                                {user.email}
                            </p>
                        </div>
                    )}
                </div>

                <NavLinks pathname={pathname} collapsed={collapsed} onNavigate={() => { }} />


                <div
                    className={`p-4 border-t border-[#14181B]/10 dark:border-white/10 flex ${collapsed ? "flex-col items-center gap-3" : "items-center justify-between gap-2"
                        }`}
                >
                    <ThemeToggle />
                    <div className={collapsed ? "" : "flex-1"}>
                        <LogoutButton collapsed={collapsed} />
                    </div>
                </div>
            </aside>
        </>
    );
}