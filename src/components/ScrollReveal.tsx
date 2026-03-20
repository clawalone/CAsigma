"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ScrollRevealProps {
    children: ReactNode;
    className?: string;
    /** Animation type: 'up' | 'left' | 'right' | 'scale' | 'stagger' */
    animation?: "up" | "left" | "right" | "scale" | "stagger";
    /** IntersectionObserver threshold (0-1) */
    threshold?: number;
    /** Delay in ms before adding visible class */
    delay?: number;
}

export default function ScrollReveal({
    children,
    className = "",
    animation = "up",
    threshold = 0.15,
    delay = 0,
}: ScrollRevealProps) {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    if (delay > 0) {
                        setTimeout(() => el.classList.add("visible"), delay);
                    } else {
                        el.classList.add("visible");
                    }
                    observer.unobserve(el);
                }
            },
            { threshold, rootMargin: "0px 0px -50px 0px" }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [threshold, delay]);

    const animClass = {
        up: "reveal",
        left: "reveal-left",
        right: "reveal-right",
        scale: "reveal-scale",
        stagger: "reveal-stagger",
    }[animation];

    return (
        <div ref={ref} className={`${animClass} ${className}`}>
            {children}
        </div>
    );
}
