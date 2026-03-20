"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface GlowCardProps {
    children: ReactNode;
    className?: string;
    glowColor?: string;
}

export default function GlowCard({ children, className = "", glowColor = "rgba(59, 130, 246, 0.15)" }: GlowCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);
    const [glow, setGlow] = useState({ x: 50, y: 50, active: false });

    useEffect(() => {
        const card = cardRef.current;
        if (!card) return;

        const handleMove = (e: MouseEvent) => {
            const rect = card.getBoundingClientRect();
            setGlow({
                x: ((e.clientX - rect.left) / rect.width) * 100,
                y: ((e.clientY - rect.top) / rect.height) * 100,
                active: true,
            });
        };
        const handleLeave = () => setGlow(g => ({ ...g, active: false }));

        card.addEventListener("mousemove", handleMove);
        card.addEventListener("mouseleave", handleLeave);
        return () => {
            card.removeEventListener("mousemove", handleMove);
            card.removeEventListener("mouseleave", handleLeave);
        };
    }, []);

    return (
        <div
            ref={cardRef}
            className={`relative overflow-hidden rounded-2xl transition-all duration-500 ${className}`}
            style={{
                background: glow.active
                    ? `radial-gradient(600px circle at ${glow.x}% ${glow.y}%, ${glowColor}, transparent 40%)`
                    : undefined,
            }}
        >
            {/* Animated border */}
            <div
                className="absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-500"
                style={{
                    opacity: glow.active ? 1 : 0,
                    background: `radial-gradient(400px circle at ${glow.x}% ${glow.y}%, ${glowColor}, transparent 40%)`,
                }}
            />
            <div className="relative z-10">{children}</div>
        </div>
    );
}
