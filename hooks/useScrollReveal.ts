"use client";

import { useEffect, useRef } from "react";

/**
 * Attach this ref to a container element. Every direct child (or any element
 * inside it) that carries a .reveal / .reveal-left / .reveal-right class will
 * receive .is-visible when it enters the viewport, triggering the CSS transition
 * defined in globals.css.
 *
 * @param threshold  Fraction of element that must be visible before triggering (default 0.15)
 * @param rootMargin Margin around the viewport (default "0px 0px -60px 0px")
 */
export function useScrollReveal<T extends Element>(
    threshold = 0.15,
    rootMargin = "0px 0px -60px 0px"
) {
    const ref = useRef<T>(null);

    useEffect(() => {
        const container = ref.current;
        if (!container) return;

        const targets = container.querySelectorAll<HTMLElement>(
            ".reveal, .reveal-left, .reveal-right"
        );

        if (!targets.length) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target); // animate once
                    }
                });
            },
            { threshold, rootMargin }
        );

        targets.forEach((el) => observer.observe(el));

        return () => observer.disconnect();
    }, [threshold, rootMargin]);

    return ref;
}
