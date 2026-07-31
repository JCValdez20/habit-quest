import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/layout/Sidebar";
import GamificationProvider from "@/components/gamification/GamificationProvider";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect("/login");

    const sidebarUser = {
        name: user.user_metadata?.full_name || user.email?.split("@")[0] || "there",
        email: user.email ?? "",
        avatarUrl: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
    };

    return (
        <div className="min-h-screen flex bg-[#F6F3EC] dark:bg-[#342d2d] transition-colors duration-300">
            <Sidebar user={sidebarUser} />
            <main className="flex-1 overflow-y-auto p-4 pt-20 md:p-8">
                <GamificationProvider>{children}</GamificationProvider>
            </main>
        </div>
    );
}