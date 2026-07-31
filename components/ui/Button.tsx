import React from "react";
import Link from "next/link";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    href?: string;
    variant?: "primary" | "secondary";
    size?: "md" | "lg";
    children: React.ReactNode;
}

export default function Button({
    href,
    variant = "primary",
    size = "md",
    className = "",
    children,
    ...props
}: ButtonProps) {

    const baseStyles = "inline-flex items-center justify-center font-semibold rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#E8A93D] dark:focus-visible:ring-offset-[#342d2d]";


    const variants = {
        primary: "bg-[#14181B] text-white hover:bg-[#14181B]/90 dark:bg-[#E8A93D] dark:text-[#14181B] dark:hover:bg-[#E8A93D]/90",
        secondary: "border border-[#14181B]/20 text-[#14181B] hover:bg-[#14181B]/5 dark:border-white/30 dark:text-white dark:hover:bg-white/10"
    };


    const sizes = {
        md: "px-4 py-2 text-sm",
        lg: "px-8 py-3.5 text-base"
    };


    const combinedClassName = `${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`;

    if (href) {
        return (
            <Link href={href} className={combinedClassName}>
                {children}
            </Link>
        );
    }


    return (
        <button className={combinedClassName} {...props}>
            {children}
        </button>
    );
}