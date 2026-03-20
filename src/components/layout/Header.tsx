"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
    const { data: session } = useSession();
    const [isDark, setIsDark] = useState(false);
    const [invites, setInvites] = useState<any[]>([]);
    const [gstUpdates, setGstUpdates] = useState<any[]>([]);
    const [invitesOpen, setInvitesOpen] = useState(false);
    const [switcherOpen, setSwitcherOpen] = useState(false);

    const [currentCompanyId, setCurrentCompanyId] = useState<string | null>(null);
    const [currentCompanyName, setCurrentCompanyName] = useState<string>("Select Company");
    const [allRoles, setAllRoles] = useState<any[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem("theme");
        if (saved === "dark") {
            setIsDark(true);
            document.documentElement.classList.add("dark");
        }

        // Fetch pending invites
        fetch("/api/invites")
            .then(res => res.json())
            .then(data => {
                if (data.invites) setInvites(data.invites);
                if (data.currentUser) {
                    setCurrentCompanyId(data.currentUser.companyId);
                    setCurrentCompanyName(data.currentUser.companyName);
                    setAllRoles(data.currentUser.allRoles || []);
                }
            })
            .catch(err => console.error("Failed to fetch invites", err));

        // Fetch live GST updates for notifications
        fetch("/api/gst-updates")
            .then(res => res.json())
            .then(data => setGstUpdates(data || []))
            .catch(err => console.error("Failed to fetch GST updates for header", err));
    }, []);

    const handleInviteAction = async (inviteId: string, action: "accept" | "decline") => {
        try {
            const res = await fetch("/api/invites", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inviteId, action }),
            });
            if (res.ok) {
                if (action === "accept") {
                    // Full reload to guarantee session and middleware pick up new cookie instantly
                    window.location.href = "/dashboard";
                } else {
                    setInvites(invites.filter(i => i.id !== inviteId));
                }
            }
        } catch (error) {
            console.error("Invite action failed", error);
        }
    };

    const handleSwitchCompany = async (companyId: string) => {
        try {
            await fetch("/api/switch-company", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ companyId }),
            });
            window.location.href = "/dashboard";
        } catch (error) {
            console.error("Switch failed", error);
        }
    };

    const toggleTheme = () => {
        const next = !isDark;
        setIsDark(next);
        if (next) {
            document.documentElement.classList.add("dark");
            localStorage.setItem("theme", "dark");
        } else {
            document.documentElement.classList.remove("dark");
            localStorage.setItem("theme", "light");
        }
    };

    return (
        <header className="h-16 bg-surface-light dark:bg-surface-dark border-b border-border-light dark:border-border-dark flex items-center justify-between px-6 shrink-0 z-10 w-full print:hidden">
            <div className="flex items-center gap-4">
                <button onClick={onMenuClick} className="md:hidden p-1 text-text-secondary hover:text-primary">
                    <span className="material-symbols-outlined">menu</span>
                </button>
                {/* Company Switcher */}
                {allRoles.length > 0 && (
                    <div className="relative">
                        <button
                            onClick={() => setSwitcherOpen(!switcherOpen)}
                            className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border-light dark:border-border-dark hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                            <span className="material-symbols-outlined text-[18px] text-text-secondary">domain</span>
                            <span className="text-sm font-bold text-text-primary dark:text-slate-200 truncate max-w-[120px]">
                                {currentCompanyName}
                            </span>
                            <span className="material-symbols-outlined text-[16px] text-text-secondary">unfold_more</span>
                        </button>

                        {switcherOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setSwitcherOpen(false)}></div>
                                <div className="absolute left-0 top-full mt-2 w-64 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xl z-50 overflow-hidden py-1">
                                    <div className="px-3 py-2 text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">Switch Company</div>
                                    {allRoles.map((roleRecord: any) => (
                                        <button
                                            key={roleRecord.companyId}
                                            onClick={() => handleSwitchCompany(roleRecord.companyId)}
                                            className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition-colors ${roleRecord.companyId === currentCompanyId ? 'bg-primary/10 text-primary dark:text-blue-400 font-bold' : 'text-text-primary dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                                        >
                                            <span className="truncate pr-4">{roleRecord.company.name}</span>
                                            {roleRecord.companyId === currentCompanyId && (
                                                <span className="material-symbols-outlined text-[18px]">check</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* User Profile Dropdown */}
                <div className="relative group">
                    <button className="flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 p-1.5 rounded-lg transition-colors">
                        <div className="size-8 bg-blue-100 dark:bg-blue-900 rounded flex items-center justify-center text-primary dark:text-blue-300">
                            <span className="material-symbols-outlined text-[20px]">
                                person
                            </span>
                        </div>
                        <h2 className="text-base font-bold text-text-primary dark:text-slate-100 hidden sm:block">
                            {session?.user?.name || "Welcome Back"}
                        </h2>
                        <span className="material-symbols-outlined text-text-secondary text-[18px]">
                            expand_more
                        </span>
                    </button>

                    {/* Dropdown Menu */}
                    <div className="absolute left-0 top-full mt-1 w-48 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-1 z-50">
                        <a href="/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-text-primary dark:hover:text-white transition-colors">
                            <span className="material-symbols-outlined text-[18px]">settings</span>
                            Settings
                        </a>
                        <a href="/subscription" className="flex items-center gap-2 px-4 py-2 text-sm text-text-secondary dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-text-primary dark:hover:text-white transition-colors">
                            <span className="material-symbols-outlined text-[18px]">workspace_premium</span>
                            My Plan
                        </a>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-6">
                <div className="relative hidden sm:block w-64">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
                        <span className="material-symbols-outlined text-[20px]">
                            search
                        </span>
                    </span>
                    <input
                        className="w-full pl-10 pr-4 py-2 bg-background-light dark:bg-slate-800 border-none rounded-lg text-sm text-text-primary dark:text-slate-200 placeholder-text-secondary focus:ring-2 focus:ring-primary focus:outline-none"
                        placeholder="Search invoices, customers..."
                        type="text"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={toggleTheme}
                        className="p-2 text-text-secondary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Toggle Theme"
                    >
                        <span className="material-symbols-outlined text-[20px]">
                            {isDark ? "dark_mode" : "light_mode"}
                        </span>
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setInvitesOpen(!invitesOpen)}
                            className={`p-2 rounded-lg transition-colors relative ${invitesOpen ? "bg-slate-100 dark:bg-slate-800 text-primary dark:text-blue-400" : "text-text-secondary hover:bg-slate-100 dark:hover:bg-slate-800"}`}
                        >
                            <span className="material-symbols-outlined text-[20px]">
                                notifications
                            </span>
                            {(invites.length > 0 || gstUpdates.length > 0) && (
                                <span className="absolute top-1.5 right-1.5 size-2.5 bg-red-500 rounded-full border-2 border-surface-light dark:border-surface-dark animate-pulse"></span>
                            )}
                        </button>

                        {/* Notifications Dropdown */}
                        {invitesOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setInvitesOpen(false)}></div>
                                <div className="absolute right-0 top-full mt-2 w-80 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-xl z-50 overflow-hidden">
                                    <div className="px-4 py-3 border-b border-border-light dark:border-border-dark flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                                        <h3 className="text-sm font-bold text-text-primary dark:text-slate-100">Notifications</h3>
                                        <span className="text-xs font-medium text-slate-500 bg-slate-200 dark:bg-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full">{invites.length + gstUpdates.length} new</span>
                                    </div>
                                    <div className="max-h-96 overflow-y-auto">
                                        {(invites.length > 0 || gstUpdates.length > 0) ? (
                                            <>
                                                {invites.map(invite => (
                                                    <div key={invite.id} className="p-4 border-b border-border-light dark:border-border-dark last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                        <div className="flex gap-3">
                                                            <div className="size-10 rounded bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center shrink-0">
                                                                <span className="material-symbols-outlined text-[20px] text-blue-600 dark:text-blue-400">domain_add</span>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-text-primary dark:text-slate-200 mb-1 leading-snug">
                                                                    You have been invited to join <span className="font-bold">{invite.company?.name || "a company"}</span> as <span className="font-semibold text-primary dark:text-blue-400">{invite.role}</span>.
                                                                </p>
                                                                <div className="flex gap-2 mt-3">
                                                                    <button onClick={() => handleInviteAction(invite.id, "accept")} className="px-3 py-1.5 text-xs font-bold text-white bg-primary hover:bg-blue-600 rounded-lg transition-colors flex-1">
                                                                        Accept
                                                                    </button>
                                                                    <button onClick={() => handleInviteAction(invite.id, "decline")} className="px-3 py-1.5 text-xs font-bold text-text-secondary hover:text-red-600 bg-slate-100 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-900/30 rounded-lg transition-colors flex-1">
                                                                        Decline
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                                {gstUpdates.map(update => (
                                                    <a key={update.id} href={update.link} target="_blank" rel="noopener noreferrer" className="block p-4 border-b border-border-light dark:border-border-dark last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                        <div className="flex gap-3">
                                                            <div className={`size-10 rounded ${update.type === 'Deadline' ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' : 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'} flex items-center justify-center shrink-0`}>
                                                                <span className="material-symbols-outlined text-[20px]">
                                                                    {update.type === 'Deadline' ? 'warning' : 'campaign'}
                                                                </span>
                                                            </div>
                                                            <div>
                                                                <p className="text-xs font-semibold uppercase tracking-wider mb-1 text-primary dark:text-blue-400">GST {update.type}</p>
                                                                <p className="text-sm text-text-primary dark:text-slate-200 mb-1 leading-snug line-clamp-2">
                                                                    {update.title}
                                                                </p>
                                                                <p className="text-xs text-text-secondary dark:text-slate-400 mt-1">{new Date(update.date).toLocaleDateString()}</p>
                                                            </div>
                                                        </div>
                                                    </a>
                                                ))}
                                            </>
                                        ) : (
                                            <div className="p-6 text-center">
                                                <div className="mx-auto size-12 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center mb-3 text-slate-400">
                                                    <span className="material-symbols-outlined text-[24px]">notifications_off</span>
                                                </div>
                                                <p className="text-sm text-text-secondary dark:text-slate-400">You're all caught up!</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                    <button className="p-2 text-text-secondary hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
                        <span className="material-symbols-outlined text-[20px]">
                            help
                        </span>
                    </button>
                    <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-2"></div>
                    <button
                        onClick={() => signOut({ callbackUrl: '/login' })}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex items-center gap-1"
                        title="Sign Out"
                    >
                        <span className="material-symbols-outlined text-[20px]">
                            logout
                        </span>
                        <span className="hidden sm:inline text-sm font-medium">Logout</span>
                    </button>
                </div>
            </div>
        </header>
    );
}
