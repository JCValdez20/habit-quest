import { logOut } from "@/app/actions/auth";

export default function LogoutButton({ collapsed = false }: { collapsed?: boolean }) {
    return (
        <form action={logOut} className="w-full flex justify-center">
            <button
                type="submit"
                className={`flex items-center gap-3 rounded-lg font-medium text-[#14181B]/60 dark:text-white/60 hover:text-[#14181B] dark:hover:text-white hover:bg-[#14181B]/5 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] ${collapsed ? "justify-center p-2" : "w-full px-3 py-2.5 text-sm"
                    }`}
                title={collapsed ? "Log out" : undefined}
            >

                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" x2="9" y1="12" y2="12" />
                </svg>


                {!collapsed && <span>Log out</span>}
            </button>
        </form>
    );
}