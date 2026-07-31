"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import GoogleLoginButton from "@/components/auth/GoogleLoginButton";
import { registerUser } from "@/app/actions/auth"; // Import the server action

export default function RegisterPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState<{ error?: string; success?: string }>({});

    async function handleClientSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setIsLoading(true);
        setStatus({});

        const formData = new FormData(e.currentTarget);

        const response = await registerUser(formData);

        if (response) {
            setStatus(response);
            setIsLoading(false);
        }
    }

    return (
        <main className="min-h-screen grid md:grid-cols-2 bg-[#F6F3EC] dark:bg-[#342d2d] transition-colors duration-300">

            <div className="hidden md:block relative order-last md:order-first">
                <Image
                    src="/images/login-register-image.jpg"
                    alt="A goal-planning journal open on a desk beside coffee and a watch"
                    fill
                    sizes="50vw"
                    className="object-cover"
                    priority
                />
            </div>


            <div className="relative flex items-center justify-center px-6 py-16">
                <Link
                    href="/"
                    className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 text-sm font-semibold text-[#14181B]/60 dark:text-white/60 hover:text-[#14181B] dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M19 12H5M12 19l-7-7 7-7" />
                    </svg>
                    Back to home
                </Link>

                <div className="w-full max-w-sm mt-8 md:mt-0">
                    <Link href="/" className="flex justify-center mb-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm">
                        <Logo />
                    </Link>

                    <div className="bg-white dark:bg-[#2a2424] rounded-3xl p-8 md:p-10 transition-colors duration-300">
                        <h1 className="text-2xl font-extrabold tracking-tight text-[#14181B] dark:text-white mb-2">
                            Start your streak
                        </h1>
                        <p className="text-sm text-[#14181B]/60 dark:text-white/60 mb-8">
                            One check-in a day is all it takes to begin.
                        </p>

                        <GoogleLoginButton />

                        <div className="flex items-center gap-3 my-7">
                            <div className="h-px flex-1 bg-[#14181B]/10 dark:bg-white/10" />
                            <span className="text-xs text-[#14181B]/40 dark:text-white/40">
                                or continue with email
                            </span>
                            <div className="h-px flex-1 bg-[#14181B]/10 dark:bg-white/10" />
                        </div>


                        {status.error && <p className="text-sm text-red-500 mb-4">{status.error}</p>}
                        {status.success && <p className="text-sm text-green-600 dark:text-green-400 mb-4">{status.success}</p>}

                        <form onSubmit={handleClientSubmit} className="space-y-7">
                            <div>
                                <label htmlFor="name" className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-2">
                                    Name
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    disabled={isLoading}
                                    className="w-full bg-transparent border-b border-[#14181B]/20 dark:border-white/20 pb-2 text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 focus:outline-none focus:border-[#E8A93D] transition-colors disabled:opacity-50"
                                    placeholder="Your name"
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-2">
                                    Email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    disabled={isLoading}
                                    className="w-full bg-transparent border-b border-[#14181B]/20 dark:border-white/20 pb-2 text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 focus:outline-none focus:border-[#E8A93D] transition-colors disabled:opacity-50"
                                    placeholder="you@example.com"
                                />
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        required
                                        minLength={8}
                                        disabled={isLoading}
                                        className="w-full bg-transparent border-b border-[#14181B]/20 dark:border-white/20 pb-2 pr-8 text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 focus:outline-none focus:border-[#E8A93D] transition-colors disabled:opacity-50"
                                        placeholder="At least 8 characters"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((s) => !s)}
                                        className="absolute right-0 bottom-2 text-xs font-semibold text-[#14181B]/40 dark:text-white/40 hover:text-[#14181B] dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm"
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <label className="flex items-start gap-2.5 text-xs text-[#14181B]/60 dark:text-white/60">
                                <input
                                    type="checkbox"
                                    required
                                    disabled={isLoading}
                                    className="mt-0.5 h-4 w-4 rounded border-[#14181B]/30 dark:border-white/30 text-[#E8A93D] focus:ring-[#E8A93D] focus:ring-offset-0 disabled:opacity-50"
                                />
                                <span>
                                    I agree to the{" "}
                                    <Link href="/terms" className="underline hover:text-[#14181B] dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm">
                                        Terms
                                    </Link>{" "}
                                    and{" "}
                                    <Link href="/privacy" className="underline hover:text-[#14181B] dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm">
                                        Privacy Policy
                                    </Link>
                                    .
                                </span>
                            </label>

                            <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
                                {isLoading ? "Creating account..." : "Create account"}
                            </Button>
                        </form>

                        <p className="mt-8 text-center text-sm text-[#14181B]/60 dark:text-white/60">
                            Already have an account?{" "}
                            <Link
                                href="/login"
                                className="font-semibold text-[#14181B] dark:text-white hover:text-[#E8A93D] dark:hover:text-[#E8A93D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8A93D] rounded-sm"
                            >
                                Log in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </main>
    );
}