"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { name: "Invoices", href: "/invoices", icon: "description" },
    { name: "Expenses", href: "/expenses", icon: "receipt_long" },
    { name: "Reports", href: "/reports", icon: "bar_chart" },
    { name: "Compliance", href: "/compliance", icon: "verified_user" },
    { name: "AI CFO", href: "/ai-cfo", icon: "smart_toy" },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
    const pathname = usePathname();
    const router = useRouter();

    // Aggressively prefetch all dashboard routes on mount for instant switching
    useEffect(() => {
        navItems.forEach((item) => {
            router.prefetch(item.href);
        });
    }, [router]);

    return (
        <>
            {/* Mobile backdrop */}
            {open && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden transition-opacity print:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`
                    fixed md:static inset-y-0 left-0 z-40 w-64 bg-surface-light dark:bg-surface-dark border-r border-border-light dark:border-border-dark flex flex-col
                    transform transition-transform duration-200 ease-in-out print:hidden
                    ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0
                `}
            >
                <div className="p-6 flex items-center gap-3">
                    <img src="/logo.png" alt="CAsigma Logo" className="size-11 rounded-lg object-cover scale-[1.15] bg-white shrink-0 shadow-sm overflow-hidden" />
                    <div>
                        <h1 className="text-base font-bold leading-tight">CAsigma</h1>
                        <p className="text-text-secondary dark:text-slate-400 text-xs">Free Trial Active</p>
                    </div>
                    {/* Mobile close button */}
                    <button onClick={onClose} className="ml-auto md:hidden p-1 text-text-secondary hover:text-text-primary dark:hover:text-white">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2">
                    {navItems.map((item) => {
                        const isActive = pathname.includes(item.href);
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={onClose}
                                prefetch={true}
                                className={`sidebar-link flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive
                                    ? "active"
                                    : "text-text-secondary dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-text-primary dark:hover:text-slate-200"
                                    }`}
                            >
                                <span className="material-symbols-outlined">{item.icon}</span>
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-border-light dark:border-border-dark">
                    <div className="flex items-center gap-3 px-2 py-2">
                        <div className="size-8 rounded-full bg-slate-200 dark:bg-slate-700"></div>
                        <div className="flex flex-col">
                            <p className="text-sm font-medium text-text-primary dark:text-slate-200">User Name</p>
                            <p className="text-xs text-text-secondary dark:text-slate-400">user@example.com</p>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
