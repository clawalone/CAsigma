"use client";

import { useEffect, useRef } from "react";

export default function ParticleGrid() {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let animId: number;
        let mouse = { x: -1000, y: -1000 };

        const resize = () => {
            canvas.width = canvas.offsetWidth * window.devicePixelRatio;
            canvas.height = canvas.offsetHeight * window.devicePixelRatio;
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        };
        resize();
        window.addEventListener("resize", resize);

        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        };
        canvas.addEventListener("mousemove", handleMouseMove);

        // Particles
        const COLS = 30;
        const ROWS = 20;
        const particles: { x: number; y: number; baseX: number; baseY: number; vx: number; vy: number }[] = [];

        const init = () => {
            particles.length = 0;
            const w = canvas.offsetWidth;
            const h = canvas.offsetHeight;
            const gapX = w / COLS;
            const gapY = h / ROWS;
            for (let i = 0; i <= COLS; i++) {
                for (let j = 0; j <= ROWS; j++) {
                    particles.push({
                        x: i * gapX,
                        y: j * gapY,
                        baseX: i * gapX,
                        baseY: j * gapY,
                        vx: 0,
                        vy: 0,
                    });
                }
            }
        };
        init();

        const draw = () => {
            const w = canvas.offsetWidth;
            const h = canvas.offsetHeight;
            ctx.clearRect(0, 0, w, h);

            // Update particles
            for (const p of particles) {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const maxDist = 120;

                if (dist < maxDist) {
                    const force = (maxDist - dist) / maxDist;
                    p.vx -= (dx / dist) * force * 2;
                    p.vy -= (dy / dist) * force * 2;
                }

                // Spring back
                p.vx += (p.baseX - p.x) * 0.03;
                p.vy += (p.baseY - p.y) * 0.03;
                p.vx *= 0.9;
                p.vy *= 0.9;
                p.x += p.vx;
                p.y += p.vy;
            }

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 80) {
                        const alpha = (1 - dist / 80) * 0.15;
                        ctx.strokeStyle = `rgba(100, 150, 255, ${alpha})`;
                        ctx.lineWidth = 0.5;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.stroke();
                    }
                }
            }

            // Draw dots
            for (const p of particles) {
                const dx = mouse.x - p.x;
                const dy = mouse.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const glow = dist < 150 ? (1 - dist / 150) * 0.8 : 0;

                ctx.fillStyle = `rgba(100, 160, 255, ${0.2 + glow})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 1.2 + glow * 2, 0, Math.PI * 2);
                ctx.fill();
            }

            animId = requestAnimationFrame(draw);
        };
        draw();

        return () => {
            cancelAnimationFrame(animId);
            window.removeEventListener("resize", resize);
            canvas.removeEventListener("mousemove", handleMouseMove);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-auto"
            style={{ opacity: 0.6 }}
        />
    );
}
