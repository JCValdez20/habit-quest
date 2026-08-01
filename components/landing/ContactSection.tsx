"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { useScrollReveal } from "@/hooks/useScrollReveal";

export default function ContactSection() {
    const [submitted, setSubmitted] = useState(false);
    const ref = useScrollReveal<HTMLElement>();

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setSubmitted(true);
    }

    return (
        <section id="contact" ref={ref} className="py-24">
            <div className="mx-auto max-w-6xl px-6 grid md:grid-cols-2 gap-16">
                <div className="reveal-left">
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#6B4A34] dark:text-[#E8A93D] mb-4">
                        Get in touch
                    </p>
                    <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#14181B] dark:text-white leading-tight mb-6">
                        Questions? We read every note.
                    </h2>
                    <p className="text-[#14181B]/70 dark:text-white/70 leading-relaxed max-w-sm">
                        Bug reports, feature ideas, or just want to say the streak
                        counter made your week — drop us a line and a person will
                        actually reply.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8 reveal-right" style={{ transitionDelay: "0.12s" }}>
                    <div>
                        <label htmlFor="name" className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-2">
                            Name
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            className="w-full bg-transparent border-b border-[#14181B]/20 dark:border-white/20 pb-2 text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 focus:outline-none focus:border-[#E8A93D] transition-colors"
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
                            className="w-full bg-transparent border-b border-[#14181B]/20 dark:border-white/20 pb-2 text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 focus:outline-none focus:border-[#E8A93D] transition-colors"
                            placeholder="you@example.com"
                        />
                    </div>

                    <div>
                        <label htmlFor="message" className="block text-xs font-semibold tracking-widest uppercase text-[#14181B]/50 dark:text-white/50 mb-2">
                            Message
                        </label>
                        <textarea
                            id="message"
                            name="message"
                            rows={3}
                            required
                            className="w-full bg-transparent border-b border-[#14181B]/20 dark:border-white/20 pb-2 text-[#14181B] dark:text-white placeholder:text-[#14181B]/30 dark:placeholder:text-white/30 focus:outline-none focus:border-[#E8A93D] transition-colors resize-none"
                            placeholder="What's on your mind?"
                        />
                    </div>

                    <Button type="submit" size="lg">
                        {submitted ? "Sent — thank you" : "Send message"}
                    </Button>
                </form>
            </div>
        </section>
    );
}