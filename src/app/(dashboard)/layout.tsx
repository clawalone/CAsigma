"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { ToastProvider } from "@/components/ui/Toast";
import { ErrorBoundary } from "@/components/ui/ErrorBoundary";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <ToastProvider>
            <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark text-text-primary dark:text-slate-100 font-display transition-colors duration-200 print:block print:h-auto print:overflow-visible print:bg-white print:text-black">
                <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                <div className="flex-1 flex flex-col h-full overflow-hidden relative print:block print:h-auto print:overflow-visible">
                    <Header onMenuClick={() => setSidebarOpen(true)} />
                    <main className="flex-1 overflow-y-auto bg-background-light dark:bg-background-dark p-6 print:p-0 print:overflow-visible print:bg-white">
                        <div className="max-w-7xl mx-auto flex flex-col gap-6 print:block border-0">
                            <ErrorBoundary>
                                {children}
                            </ErrorBoundary>
                        </div>
                    </main>
                </div>
            </div>
        </ToastProvider>
    );
}
