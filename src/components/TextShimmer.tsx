"use client";

import { useState, type ReactNode } from "react";

interface TextShimmerProps {
    children: ReactNode;
    className?: string;
}

export default function TextShimmer({ children, className = "" }: TextShimmerProps) {
    const [hovered, setHovered] = useState(false);

    return (
        <span
            className={`relative inline-block ${className}`}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <span className="relative z-10">{children}</span>
            <span
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-in-out"
                style={{
                    transform: hovered ? "translateX(100%)" : "translateX(-100%)",
                }}
            />
        </span>
    );
}
