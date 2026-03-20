"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface Toast {
    id: number;
    message: string;
    type: "success" | "error" | "info";
}

const ToastContext = createContext<{
    toast: (message: string, type?: "success" | "error" | "info") => void;
}>({ toast: () => { } });

export function useToast() {
    return useContext(ToastContext);
}

let toastId = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const toast = useCallback((message: string, type: "success" | "error" | "info" = "success") => {
        const id = ++toastId;
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
    }, []);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 pointer-events-none">
                {toasts.map((t) => (
                    <div
                        key={t.id}
                        className={`pointer-events-auto flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl text-sm font-medium border backdrop-blur-sm animate-slide-up
                            ${t.type === "success" ? "bg-emerald-50/95 dark:bg-emerald-900/90 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800" : ""}
                            ${t.type === "error" ? "bg-red-50/95 dark:bg-red-900/90 text-red-800 dark:text-red-200 border-red-200 dark:border-red-800" : ""}
                            ${t.type === "info" ? "bg-blue-50/95 dark:bg-blue-900/90 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800" : ""}
                        `}
                    >
                        <span className="material-symbols-outlined text-[20px]">
                            {t.type === "success" ? "check_circle" : t.type === "error" ? "error" : "info"}
                        </span>
                        {t.message}
                        <button
                            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                            className="ml-2 opacity-60 hover:opacity-100 transition-opacity"
                        >
                            <span className="material-symbols-outlined text-[16px]">close</span>
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
