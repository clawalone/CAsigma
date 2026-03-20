"use client";

import React, { useState, useEffect } from "react";
import { useToast } from "@/components/ui/Toast";

interface Member { id: string; name: string | null; email: string; role: string; }
interface CompanyInfo { id: string; name: string; gstNumber: string | null; logoUrl: string | null; bankName: string | null; bankAccountNo: string | null; bankIfsc: string | null; }

export default function SettingsPage() {
    const { toast } = useToast();
    const [company, setCompany] = useState<CompanyInfo | null>(null);
    const [members, setMembers] = useState<Member[]>([]);
    const [pendingInvites, setPendingInvites] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editName, setEditName] = useState("");
    const [editGst, setEditGst] = useState("");
    const [editBankName, setEditBankName] = useState("");
    const [editBankAccount, setEditBankAccount] = useState("");
    const [editBankIfsc, setEditBankIfsc] = useState("");
    const [currentUserRole, setCurrentUserRole] = useState("VIEWER");

    // Invite Modal specific
    const [showInvite, setShowInvite] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteRole, setInviteRole] = useState("VIEWER");
    const [inviting, setInviting] = useState(false);

    useEffect(() => {
        fetch("/api/settings")
            .then((r) => r.json())
            .then((data) => {
                setCompany(data.company);
                setMembers(data.members || []);
                setPendingInvites(data.pendingInvites || []);
                setEditName(data.company?.name || "");
                setEditGst(data.company?.gstNumber || "");
                setEditBankName(data.company?.bankName || "");
                setEditBankAccount(data.company?.bankAccountNo || "");
                setEditBankIfsc(data.company?.bankIfsc || "");
                setCurrentUserRole(data.currentUserRole || "VIEWER");
            })
            .finally(() => setLoading(false));
    }, []);

    const handleSave = async () => {
        setSaving(true);
        try {
            const res = await fetch("/api/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: editName,
                    gstNumber: editGst,
                    bankName: editBankName,
                    bankAccountNo: editBankAccount,
                    bankIfsc: editBankIfsc
                }),
            });
            if (res.ok) {
                toast("Settings saved successfully!", "success");
            } else {
                toast("Failed to save settings", "error");
            }
        } catch {
            toast("Network error. Please try again.", "error");
        }
        setSaving(false);
    };

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setInviting(true);
        try {
            const res = await fetch("/api/team", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
            });
            const data = await res.json();
            if (res.ok) {
                toast("Member invited!", "success");
                setShowInvite(false);
                setInviteEmail("");
                fetch("/api/settings").then(r => r.json()).then(d => {
                    setMembers(d.members || []);
                    setPendingInvites(d.pendingInvites || []);
                });
            } else {
                toast(data.message || "Failed to invite", "error");
            }
        } catch {
            toast("Network error.", "error");
        }
        setInviting(false);
    };

    const handleUpdateRole = async (userId: string, newRole: string) => {
        try {
            const res = await fetch("/api/team", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, role: newRole }),
            });
            if (res.ok) {
                toast("Role updated!", "success");
                setMembers(members.map(m => m.id === userId ? { ...m, role: newRole } : m));
            } else {
                const data = await res.json();
                toast(data.message || "Failed to update role", "error");
            }
        } catch {
            toast("Network error.", "error");
        }
    };

    const handleRemoveMember = async (userId: string) => {
        if (!confirm("Are you sure you want to remove this member?")) return;
        try {
            const res = await fetch("/api/team", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId }),
            });
            if (res.ok) {
                toast("Member removed!", "success");
                setMembers(members.filter(m => m.id !== userId));
            } else {
                const data = await res.json();
                toast(data.message || "Failed to remove member", "error");
            }
        } catch {
            toast("Network error.", "error");
        }
    };

    const handleRevokeInvite = async (inviteId: string) => {
        if (!confirm("Are you sure you want to revoke this invite?")) return;
        try {
            const res = await fetch("/api/team?type=invite", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inviteId }),
            });
            if (res.ok) {
                toast("Invite revoked!", "success");
                setPendingInvites(pendingInvites.filter(i => i.id !== inviteId));
            } else {
                const data = await res.json();
                toast(data.message || "Failed to revoke invite", "error");
            }
        } catch {
            toast("Network error.", "error");
        }
    };

    if (loading) {
        return (
            <div className="mx-auto w-full max-w-[1200px] space-y-6">
                <div className="h-8 w-40 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                <div className="h-4 w-64 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                <div className="grid grid-cols-3 gap-4 mt-8">
                    {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>)}
                </div>
                <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1200px]">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-text-primary dark:text-white">Settings</h1>
                    <p className="mt-1 text-text-secondary dark:text-slate-400">Manage your organization, billing, and team permissions.</p>
                </div>
                <div className="flex gap-3">
                    {currentUserRole === "ADMIN" && (
                        <button onClick={handleSave} disabled={saving} className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50">
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-8 lg:flex-row">
                {/* Sidebar */}
                <aside className="w-full lg:w-64 flex-shrink-0">
                    <nav className="flex flex-row overflow-x-auto lg:flex-col lg:space-y-1 rounded-xl bg-surface-light dark:bg-surface-dark p-2 shadow-sm border border-border-light dark:border-border-dark">
                        <a href="#company" className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text-secondary dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-text-primary dark:hover:text-white whitespace-nowrap transition-colors">
                            <span className="material-symbols-outlined text-[20px]">domain</span> Company Info
                        </a>
                        <a href="#team" className="flex items-center gap-3 rounded-lg bg-primary/10 dark:bg-primary/20 px-3 py-2.5 text-sm font-bold text-primary dark:text-blue-400 whitespace-nowrap">
                            <span className="material-symbols-outlined text-[20px] text-primary dark:text-blue-400">group</span> Team Members
                        </a>
                    </nav>
                </aside>

                <div className="flex-1 space-y-6 overflow-hidden">
                    {/* Company Info */}
                    <div id="company" className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6 shadow-sm">
                        <h3 className="text-base font-bold text-text-primary dark:text-white mb-4">Company Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1">Company Name</label>
                                <input disabled={currentUserRole !== "ADMIN"} className={`w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 px-4 py-2.5 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm ${currentUserRole !== "ADMIN" ? "opacity-60 cursor-not-allowed" : ""}`} value={editName} onChange={(e) => setEditName(e.target.value)} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1">GST Number</label>
                                <input disabled={currentUserRole !== "ADMIN"} className={`w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 px-4 py-2.5 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm ${currentUserRole !== "ADMIN" ? "opacity-60 cursor-not-allowed" : ""}`} value={editGst} onChange={(e) => setEditGst(e.target.value)} placeholder="e.g. 29ABCDE1234F1Z5" />
                            </div>
                        </div>

                        <h3 className="text-base font-bold text-text-primary dark:text-white mt-8 mb-4 border-t border-border-light dark:border-border-dark pt-6">Bank Details (For Invoices)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1">Bank Name</label>
                                <input disabled={currentUserRole !== "ADMIN"} className={`w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 px-4 py-2.5 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm ${currentUserRole !== "ADMIN" ? "opacity-60 cursor-not-allowed" : ""}`} value={editBankName} onChange={(e) => setEditBankName(e.target.value)} placeholder="HDFC Bank" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1">Account Number</label>
                                <input disabled={currentUserRole !== "ADMIN"} className={`w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 px-4 py-2.5 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm ${currentUserRole !== "ADMIN" ? "opacity-60 cursor-not-allowed" : ""}`} value={editBankAccount} onChange={(e) => setEditBankAccount(e.target.value)} placeholder="50100..." />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1">IFSC Code</label>
                                <input disabled={currentUserRole !== "ADMIN"} className={`w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 px-4 py-2.5 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm ${currentUserRole !== "ADMIN" ? "opacity-60 cursor-not-allowed" : ""}`} value={editBankIfsc} onChange={(e) => setEditBankIfsc(e.target.value)} placeholder="HDFC000123" />
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <StatCard icon="supervisor_account" iconColors="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" title="Total Members" value={String(members.length)} />
                        <StatCard icon="verified_user" iconColors="bg-green-50 text-green-600 dark:bg-emerald-900/30 dark:text-emerald-400" title="Active Roles" value={String(new Set(members.map(m => m.role)).size)} />
                        <StatCard icon="domain" iconColors="bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" title="Company" value={company?.name || "—"} />
                    </div>

                    {/* Team Table */}
                    <div id="team" className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark px-6 py-4">
                            <h3 className="text-base font-bold text-text-primary dark:text-white">Team Members</h3>
                            {currentUserRole === "ADMIN" && (
                                <button onClick={() => setShowInvite(true)} className="inline-flex items-center gap-2 rounded-lg bg-primary/10 dark:bg-primary/20 px-3 py-1.5 text-sm font-semibold text-primary dark:text-blue-400 hover:bg-primary/20 dark:hover:bg-primary/30 transition-colors">
                                    <span className="material-symbols-outlined text-[18px]">person_add</span>
                                    Invite
                                </button>
                            )}
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm border-collapse">
                                <thead className="bg-slate-50 dark:bg-slate-800/50 text-text-secondary dark:text-slate-400 border-b border-border-light dark:border-border-dark">
                                    <tr>
                                        <th className="px-6 py-3 font-semibold uppercase text-xs">User</th>
                                        <th className="px-6 py-3 font-semibold uppercase text-xs">Role</th>
                                        <th className="px-6 py-3 font-semibold uppercase text-xs">Email</th>
                                        {currentUserRole === "ADMIN" && <th className="px-6 py-3 font-semibold uppercase text-xs text-right">Actions</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                                    {members.map((m) => (
                                        <tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="size-9 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary dark:text-blue-400 font-bold text-xs">
                                                        {(m.name || m.email).slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <span className="font-semibold text-text-primary dark:text-white">{m.name || "—"}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {currentUserRole === "ADMIN" ? (
                                                    <select
                                                        value={m.role}
                                                        onChange={(e) => handleUpdateRole(m.id, e.target.value)}
                                                        className={`outline-none bg-transparent font-medium text-xs rounded-lg px-2 py-1 cursor-pointer border hover:border-border-light dark:hover:border-border-dark transition-colors ${m.role === "ADMIN" ? "text-purple-700 dark:text-purple-400 border-transparent" : m.role === "ACCOUNTANT" ? "text-blue-700 dark:text-blue-400 border-transparent" : "text-slate-700 dark:text-slate-300 border-transparent"}`}
                                                    >
                                                        <option value="ADMIN" className="text-text-primary dark:bg-slate-800">ADMIN</option>
                                                        <option value="ACCOUNTANT" className="text-text-primary dark:bg-slate-800">ACCOUNTANT</option>
                                                        <option value="VIEWER" className="text-text-primary dark:bg-slate-800">VIEWER</option>
                                                    </select>
                                                ) : (
                                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${m.role === "ADMIN" ? "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800" : m.role === "ACCOUNTANT" ? "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800" : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"}`}>
                                                        {m.role}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-text-secondary dark:text-slate-400">{m.email}</td>
                                            {currentUserRole === "ADMIN" && (
                                                <td className="px-6 py-4 text-right">
                                                    <button onClick={() => handleRemoveMember(m.id)} className="p-1.5 text-text-secondary hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors" title="Remove Member">
                                                        <span className="material-symbols-outlined text-[18px]">delete</span>
                                                    </button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                    {members.length === 0 && (
                                        <tr><td colSpan={currentUserRole === "ADMIN" ? 4 : 3} className="px-6 py-8 text-center text-text-secondary dark:text-slate-400">No active team members found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pending Invites Section */}
                        {pendingInvites.length > 0 && (
                            <div className="mt-8">
                                <div className="flex items-center justify-between border-b border-t border-border-light dark:border-border-dark px-6 py-4 bg-slate-50/50 dark:bg-slate-800/20">
                                    <h3 className="text-sm font-bold text-text-primary dark:text-white flex items-center gap-2">
                                        <span className="material-symbols-outlined text-[18px] text-amber-500">schedule</span>
                                        Pending Invites
                                    </h3>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm border-collapse">
                                        <thead className="bg-slate-50 dark:bg-slate-800/50 text-text-secondary dark:text-slate-400 border-b border-border-light dark:border-border-dark">
                                            <tr>
                                                <th className="px-6 py-3 font-semibold uppercase text-xs w-[40%]">Email</th>
                                                <th className="px-6 py-3 font-semibold uppercase text-xs w-[30%]">Role</th>
                                                <th className="px-6 py-3 font-semibold uppercase text-xs w-[30%]">Sent</th>
                                                {currentUserRole === "ADMIN" && <th className="px-6 py-3 font-semibold uppercase text-xs text-right">Actions</th>}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border-light dark:divide-border-dark">
                                            {pendingInvites.map((invite) => (
                                                <tr key={invite.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                                                    <td className="px-6 py-4 text-text-primary dark:text-slate-300 font-medium">{invite.email}</td>
                                                    <td className="px-6 py-4">
                                                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] uppercase font-bold tracking-wider border bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800">
                                                            Pending ({invite.role})
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-text-secondary dark:text-slate-400">{new Date(invite.createdAt).toLocaleDateString()}</td>
                                                    {currentUserRole === "ADMIN" && (
                                                        <td className="px-6 py-4 text-right">
                                                            <button onClick={() => handleRevokeInvite(invite.id)} className="text-xs font-semibold text-text-secondary hover:text-red-500 transition-colors">
                                                                Revoke
                                                            </button>
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Role Guide */}
                    <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6 shadow-sm">
                        <h3 className="mb-4 text-base font-bold text-text-primary dark:text-white">Role Permissions Guide</h3>
                        <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <li className="flex items-start gap-3">
                                <div className="mt-1 flex size-6 items-center justify-center rounded bg-purple-100 dark:bg-purple-900/30 shrink-0">
                                    <span className="material-symbols-outlined text-[16px] text-purple-700 dark:text-purple-400">admin_panel_settings</span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary dark:text-white">Admin</p>
                                    <p className="text-sm text-text-secondary dark:text-slate-400 mt-1">Full access to all settings, team management, and financial data.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 flex size-6 items-center justify-center rounded bg-blue-100 dark:bg-blue-900/30 shrink-0">
                                    <span className="material-symbols-outlined text-[16px] text-blue-700 dark:text-blue-400">edit_note</span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary dark:text-white">Accountant</p>
                                    <p className="text-sm text-text-secondary dark:text-slate-400 mt-1">Can view and edit invoices, expenses, and generate reports.</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="mt-1 flex size-6 items-center justify-center rounded bg-slate-100 dark:bg-slate-800 shrink-0">
                                    <span className="material-symbols-outlined text-[16px] text-slate-600 dark:text-slate-400">visibility</span>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary dark:text-white">Viewer</p>
                                    <p className="text-sm text-text-secondary dark:text-slate-400 mt-1">Read-only access to dashboards and reports.</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Invite Modal */}
            {showInvite && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl shadow-2xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-text-primary dark:text-white">Invite Team Member</h3>
                            <button onClick={() => setShowInvite(false)} className="text-text-secondary hover:text-text-primary dark:hover:text-white">
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                        <form onSubmit={handleInvite} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1">Email Address</label>
                                <input type="email" required className="w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 px-4 py-2.5 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@company.com" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1">Role</label>
                                <select className="w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 px-4 py-2.5 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
                                    <option value="ADMIN">Admin</option>
                                    <option value="ACCOUNTANT">Accountant</option>
                                    <option value="VIEWER">Viewer</option>
                                </select>
                            </div>
                            <div className="pt-2 flex gap-3">
                                <button type="button" onClick={() => setShowInvite(false)} className="flex-1 py-2 rounded-lg text-sm font-semibold text-text-primary dark:text-white border border-border-light dark:border-border-dark hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">Cancel</button>
                                <button type="submit" disabled={inviting || !inviteEmail} className="flex-1 py-2 rounded-lg text-sm font-semibold text-white bg-primary hover:bg-blue-600 transition-colors disabled:opacity-50">
                                    {inviting ? "Sending..." : "Send Invite"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ icon, iconColors, title, value }: any) {
    return (
        <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-5 shadow-sm">
            <div className="flex items-center gap-3">
                <div className={`flex size-10 items-center justify-center rounded-lg ${iconColors}`}>
                    <span className="material-symbols-outlined">{icon}</span>
                </div>
                <div>
                    <p className="text-sm font-medium text-text-secondary dark:text-slate-400">{title}</p>
                    <p className="text-2xl font-bold text-text-primary dark:text-white">{value}</p>
                </div>
            </div>
        </div>
    );
}
