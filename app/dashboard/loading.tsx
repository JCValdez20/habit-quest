import Logo from "@/components/ui/Logo";

export default function DashboardLoading() {
    return (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[70vh] gap-6 px-4">

            <div className="animate-pulse">
                <Logo />
            </div>


            <div className="relative flex items-center justify-center">
                <div className="h-10 w-10 rounded-full border-4 border-[#E8A93D]/20 border-t-[#E8A93D] animate-spin" />
            </div>

            <p className="text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 animate-pulse">
                Preparing your quest...
            </p>
        </div>
    );
}