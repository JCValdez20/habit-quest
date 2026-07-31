"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function Logo() {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => setMounted(true), []);

    if (!mounted) return <div className="w-32 md:w-40 h-10 md:h-12" />;

    const isDark = resolvedTheme === "dark";

    return (

        <div className="relative w-32 md:w-44 h-10 md:h-12 overflow-hidden flex items-center justify-center rounded-sm">
            <Image
                src={isDark ? "/images/logo-black-transparent-bg.png" : "/images/logo-white-transparent-bg.png"}
                alt="Brand Logo"
                fill
                sizes="(max-width: 768px) 128px, 176px"
                className="object-contain object-center scale-[2.5] md:scale-[3]"
                priority
            />
        </div>
    );
}