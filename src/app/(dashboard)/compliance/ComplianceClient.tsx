"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";

interface Deadline {
    id: string; name: string; description: string;
    dueDate: string; type: string; daysUntil: number;
    status: "overdue" | "urgent" | "upcoming" | "filed";
}

interface ComplianceData {
    gstCollected: number; gstPaid: number; gstLiability: number;
    totalInvoices: number; totalExpenses: number;
    deadlines: Deadline[]; complianceScore: number;
}

interface ComplianceClientProps {
    initialData: ComplianceData;
    currentUserRole: string;
}

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const statusConfig = {
    overdue: { color: "red", label: "Overdue", barColor: "bg-red-600", borderColor: "border-red-200 dark:border-red-900/50", sideColor: "bg-red-600", badgeBg: "bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-100 dark:border-red-900/50", textColor: "text-red-600 dark:text-red-400", btnClass: "bg-red-600 hover:bg-red-700 text-white", btnText: "File Now", footerBg: "bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-900/30" },
    urgent: { color: "orange", label: "Urgent", barColor: "bg-orange-500", borderColor: "border-orange-200 dark:border-orange-900/50", sideColor: "bg-orange-500", badgeBg: "bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border-orange-100 dark:border-orange-900/50", textColor: "text-orange-600 dark:text-orange-400", btnClass: "bg-orange-500 hover:bg-orange-600 text-white", btnText: "Review & File", footerBg: "bg-orange-50/50 dark:bg-orange-900/10 border-orange-100 dark:border-orange-900/30" },
    upcoming: { color: "blue", label: "Upcoming", barColor: "bg-blue-500", borderColor: "border-border-light dark:border-border-dark", sideColor: "bg-blue-500", badgeBg: "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-100 dark:border-blue-900/50", textColor: "text-blue-600 dark:text-blue-400", btnClass: "bg-surface-light dark:bg-slate-800 border border-border-light dark:border-slate-600 text-text-primary dark:text-white hover:border-primary", btnText: "Prepare", footerBg: "bg-slate-50/50 dark:bg-slate-800/20 border-border-light dark:border-border-dark" },
    filed: { color: "emerald", label: "Filed", barColor: "bg-emerald-500", borderColor: "border-border-light dark:border-border-dark", sideColor: "bg-emerald-500", badgeBg: "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-100 dark:border-emerald-900/50", textColor: "text-emerald-600 dark:text-emerald-400", btnClass: "text-text-secondary dark:text-slate-400 hover:text-text-primary", btnText: "Download Receipt", footerBg: "bg-slate-50/50 dark:bg-slate-800/20 border-border-light dark:border-border-dark" },
};

export default function ComplianceClient({ initialData, currentUserRole }: ComplianceClientProps) {
    const [data, setData] = useState<ComplianceData>(initialData);
    const [filingId, setFilingId] = useState<string | null>(null);
    const [previewReceiptId, setPreviewReceiptId] = useState<{ id: string, name: string } | null>(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isNewFilingModalOpen, setIsNewFilingModalOpen] = useState(false);
    const [gstUpdates, setGstUpdates] = useState<any[]>([]);
    const [isLoadingUpdates, setIsLoadingUpdates] = useState(true);

    React.useEffect(() => {
        const fetchUpdates = async () => {
            try {
                const res = await fetch("/api/gst-updates");
                const data = await res.json();
                setGstUpdates(data);
            } catch (error) {
                console.error("Failed to fetch GST updates:", error);
            } finally {
                setIsLoadingUpdates(false);
            }
        };
        fetchUpdates();
    }, []);

    const fetchData = async () => {
        const res = await fetch("/api/compliance");
        const json = await res.json();
        setData(json);
    };

    const handleSync = async () => {
        setIsSyncing(true);
        const toastId = toast.loading("Syncing with compliance portal...");
        try {
            await fetchData();
            toast.success("Portal sync successful!", { id: toastId });
        } catch (e) {
            toast.error("Failed to sync with portal.", { id: toastId });
        } finally {
            setIsSyncing(false);
        }
    };

    const handleMarkAsFiled = async (id: string) => {
        setFilingId(id);
        const toastId = toast.loading("Marking as filed...");
        try {
            const res = await fetch(`/api/compliance/${id}`, { method: 'POST' });
            if (res.ok) {
                toast.success("Marked as filed successfully!", { id: toastId });
                await fetchData();
            } else {
                toast.error("Failed to mark as filed.", { id: toastId });
            }
        } catch (e) {
            toast.error("An error occurred.", { id: toastId });
        } finally {
            setFilingId(null);
        }
    };

    const pendingCount = data.deadlines.filter(d => d.status !== "filed").length || 0;
    const overdueCount = data.deadlines.filter(d => d.status === "overdue").length || 0;

    return (
        <div className="flex flex-col gap-8 w-full max-w-[1440px] mx-auto">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-text-primary dark:text-white text-3xl font-bold tracking-tight">Compliance & GST Calendar</h1>
                    <p className="text-text-secondary text-base">Track upcoming deadlines for GST, TDS, and MCA filings.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleSync}
                        disabled={isSyncing}
                        className="flex items-center gap-2 px-4 py-2 bg-surface-light dark:bg-slate-800 border border-border-light dark:border-slate-700 rounded-lg text-text-primary dark:text-white text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm disabled:opacity-50"
                    >
                        <span className={`material-symbols-outlined text-[18px] ${isSyncing ? 'animate-spin' : ''}`}>sync</span>
                        {isSyncing ? 'Syncing...' : 'Sync Portal'}
                    </button>
                    {currentUserRole !== "VIEWER" && (
                        <button
                            onClick={() => setIsNewFilingModalOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm"
                        >
                            <span className="material-symbols-outlined text-[18px]">add</span> New Filing
                        </button>
                    )}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Pending Filings" value={String(pendingCount)} sublabel="this month" icon="pending_actions" iconBg="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" />

                <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 border border-red-100 dark:border-red-900/50 shadow-sm flex flex-col gap-1 relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-16 h-16 bg-red-500/5 dark:bg-red-500/10 rounded-bl-full -mr-4 -mt-4"></div>
                    <div className="flex items-center justify-between relative z-10">
                        <span className="text-text-secondary dark:text-slate-400 text-sm font-medium">Overdue</span>
                        <div className="size-8 rounded-full bg-red-50 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
                            <span className="material-symbols-outlined text-[18px]">warning</span>
                        </div>
                    </div>
                    <div className="flex items-baseline gap-2 mt-2 relative z-10">
                        <span className="text-3xl font-bold text-text-primary dark:text-white">{overdueCount}</span>
                        {overdueCount > 0 && <span className="text-sm font-medium text-red-600 dark:text-red-400">Action Required</span>}
                        {overdueCount === 0 && <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">All clear ✓</span>}
                    </div>
                </div>

                <StatCard label="GST Liability" value={fmt(data.gstLiability || 0)} sublabel="net payable" icon="event" iconBg="bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" />

                <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 border border-border-light dark:border-border-dark shadow-sm flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                        <span className="text-text-secondary dark:text-slate-400 text-sm font-medium">Compliance Score</span>
                        <div className="size-8 rounded-full bg-green-50 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                            <span className="material-symbols-outlined text-[18px]">check_circle</span>
                        </div>
                    </div>
                    <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-3xl font-bold text-text-primary dark:text-white">{data.complianceScore || 0}%</span>
                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                            <span className="material-symbols-outlined text-[14px]">trending_up</span>
                            based on filings
                        </span>
                    </div>
                </div>
            </div>

            {/* Filing Cards Timeline */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark shadow-sm overflow-hidden">
                <div className="p-5 border-b border-border-light dark:border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-text-primary dark:text-white">Filings Timeline</h2>
                    <div className="text-sm text-text-secondary dark:text-slate-400">
                        {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                    </div>
                </div>
                <div className="p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {(data.deadlines || []).map((d) => {
                            const cfg = statusConfig[d.status];
                            const dueDateStr = new Date(d.dueDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
                            const daysLabel = d.daysUntil < 0
                                ? `${Math.abs(d.daysUntil)} days overdue`
                                : d.daysUntil === 0 ? "Due today"
                                    : `Due in ${d.daysUntil} days`;

                            return (
                                <div key={d.id} className={`group flex flex-col bg-surface-light dark:bg-surface-dark rounded-xl border ${cfg.borderColor} shadow-sm hover:shadow-md transition-all relative overflow-hidden`}>
                                    <div className={`absolute top-0 left-0 w-1.5 h-full ${cfg.sideColor}`}></div>
                                    <div className="p-5 flex flex-col gap-3">
                                        <div className="flex justify-between items-start">
                                            <div className="flex flex-col">
                                                <span className={`text-xs font-bold uppercase tracking-wider ${cfg.textColor} mb-1`}>{daysLabel}</span>
                                                <h3 className="text-base font-bold text-text-primary dark:text-white">{d.name}</h3>
                                            </div>
                                            <div className={`${cfg.badgeBg} px-2.5 py-1 rounded-full text-xs font-medium border`}>{cfg.label}</div>
                                        </div>
                                        <div className="flex items-center gap-2 text-text-secondary dark:text-slate-400 text-sm mt-1">
                                            <span className="material-symbols-outlined text-[18px]">calendar_today</span>
                                            <span>Due: <span className="font-semibold text-text-primary dark:text-slate-300">{dueDateStr}</span></span>
                                        </div>
                                        <p className="text-xs text-text-secondary dark:text-slate-400">{d.description}</p>
                                    </div>
                                    <div className={`${cfg.footerBg} p-3 px-5 border-t flex justify-end`}>
                                        {d.status === 'filed' ? (
                                            <button
                                                onClick={() => setPreviewReceiptId({ id: d.id, name: d.name })}
                                                className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-colors w-full ${cfg.btnClass}`}
                                            >
                                                {cfg.btnText}
                                            </button>
                                        ) : currentUserRole !== "VIEWER" && (
                                            <button
                                                onClick={() => handleMarkAsFiled(d.id)}
                                                disabled={filingId === d.id}
                                                className={`text-sm font-medium px-4 py-1.5 rounded-lg transition-colors w-full ${cfg.btnClass} ${filingId === d.id ? 'opacity-70 cursor-wait' : ''}`}
                                            >
                                                {filingId === d.id ? 'Processing...' : cfg.btnText}
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* GST Summary + Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-text-primary dark:text-white mb-4">GST Summary</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                        <div className="bg-background-light dark:bg-slate-800/50 rounded-lg p-4 border border-border-light dark:border-border-dark">
                            <p className="text-xs text-text-secondary dark:text-slate-400 font-medium mb-1">GST Collected</p>
                            <p className="text-xl font-bold text-text-primary dark:text-white">{fmt(data.gstCollected || 0)}</p>
                            <p className="text-xs text-text-secondary dark:text-slate-400 mt-1">from {data.totalInvoices || 0} invoices</p>
                        </div>
                        <div className="bg-background-light dark:bg-slate-800/50 rounded-lg p-4 border border-border-light dark:border-border-dark">
                            <p className="text-xs text-text-secondary dark:text-slate-400 font-medium mb-1">Input Tax Credit</p>
                            <p className="text-xl font-bold text-text-primary dark:text-white">{fmt(data.gstPaid || 0)}</p>
                            <p className="text-xs text-text-secondary dark:text-slate-400 mt-1">from {data.totalExpenses || 0} expenses</p>
                        </div>
                        <div className="bg-background-light dark:bg-slate-800/50 rounded-lg p-4 border border-primary/20 dark:border-primary/30">
                            <p className="text-xs text-primary font-medium mb-1">Net GST Liability</p>
                            <p className="text-xl font-bold text-primary">{fmt(data.gstLiability || 0)}</p>
                            <p className="text-xs text-text-secondary dark:text-slate-400 mt-1">payable this month</p>
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-start gap-4 pb-4 border-b border-border-light dark:border-border-dark">
                            <div className="size-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                                <span className="material-symbols-outlined text-[18px]">upload_file</span>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-text-primary dark:text-white">Sales Data Synced for GSTR-1</p>
                                <p className="text-xs text-text-secondary dark:text-slate-400 mt-0.5">{data.totalInvoices || 0} invoices ready for filing</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4 pb-4 border-b border-border-light dark:border-border-dark">
                            <div className="size-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-primary dark:text-blue-400 shrink-0">
                                <span className="material-symbols-outlined text-[18px]">calculate</span>
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-medium text-text-primary dark:text-white">ITC Calculated from Expenses</p>
                                <p className="text-xs text-text-secondary dark:text-slate-400 mt-0.5">{fmt(data.gstPaid || 0)} input credit available</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    {isLoadingUpdates ? (
                        <div className="bg-gradient-to-br from-primary to-[#1d4ed8] rounded-xl p-6 text-white shadow-md relative overflow-hidden h-full flex items-center justify-center min-h-[220px]">
                            <span className="material-symbols-outlined animate-spin text-4xl">sync</span>
                        </div>
                    ) : gstUpdates.length > 0 ? (
                        <>
                            {/* Latest Highlight */}
                            <div className="bg-gradient-to-br from-primary to-[#1d4ed8] rounded-xl p-6 text-white shadow-md relative overflow-hidden">
                                <div className="absolute right-0 top-0 opacity-10 transform translate-x-1/4 -translate-y-1/4">
                                    <span className="material-symbols-outlined text-[180px]">campaign</span>
                                </div>
                                <div className="relative z-10 h-full flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-3 opacity-90">
                                            <span className="material-symbols-outlined text-[20px]">{gstUpdates[0].type === 'Deadline' ? 'event' : 'new_releases'}</span>
                                            <span className="text-sm font-semibold uppercase tracking-wide">Live {gstUpdates[0].type}</span>
                                        </div>
                                        <h3 className="text-xl font-bold mb-2 line-clamp-2">{gstUpdates[0].title}</h3>
                                        <p className="text-sm text-blue-100 mb-4">{new Date(gstUpdates[0].date).toLocaleDateString()} — Google News RSS</p>
                                    </div>
                                    <a href={gstUpdates[0].link} target="_blank" rel="noopener noreferrer" className="bg-white text-primary text-center text-sm font-bold py-2.5 px-4 rounded-lg w-full hover:bg-blue-50 transition-colors shadow-sm inline-block">Read Full Notification</a>
                                </div>
                            </div>

                            {/* Older Updates Scrollable List */}
                            <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl shadow-sm flex-1 flex flex-col overflow-hidden max-h-[300px]">
                                <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center gap-2 bg-slate-50/50 dark:bg-slate-800/50">
                                    <span className="material-symbols-outlined text-text-secondary text-[20px]">history</span>
                                    <h4 className="text-sm font-bold text-text-primary dark:text-slate-200">Recent News Feed</h4>
                                </div>
                                <div className="overflow-y-auto divide-y divide-border-light dark:divide-border-dark p-2">
                                    {gstUpdates.slice(1).map((update: any) => (
                                        <a key={update.id} href={update.link} target="_blank" rel="noopener noreferrer" className="block p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg transition-colors">
                                            <div className="flex items-start gap-3">
                                                <div className={`mt-0.5 size-8 rounded-full flex items-center justify-center shrink-0 ${update.type === 'Deadline' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400'}`}>
                                                    <span className="material-symbols-outlined text-[16px]">{update.type === 'Deadline' ? 'warning' : 'article'}</span>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-text-primary dark:text-slate-200 line-clamp-2 leading-snug">{update.title}</p>
                                                    <p className="text-xs text-text-secondary dark:text-slate-400 mt-1">{new Date(update.date).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-6 shadow-sm h-full flex flex-col justify-center items-center text-center">
                            <span className="material-symbols-outlined text-[48px] text-slate-300 dark:text-slate-600 mb-4">notifications_off</span>
                            <p className="text-sm text-text-secondary dark:text-slate-400">No recent GST updates found.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Receipt Preview Modal */}
            {previewReceiptId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-2 min-h-screen pt-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setPreviewReceiptId(null)}></div>
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-[98vw] max-w-[1600px] flex flex-col overflow-hidden h-[96vh] relative z-10 border border-border-light dark:border-border-dark animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-4 px-6 border-b border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark">
                            <div>
                                <h3 className="text-lg font-bold text-text-primary dark:text-white">Receipt Preview</h3>
                                <p className="text-sm text-text-secondary dark:text-slate-400">{previewReceiptId.name}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => {
                                        const iframe = document.getElementById('receipt-iframe') as HTMLIFrameElement;
                                        if (iframe && iframe.contentWindow) {
                                            iframe.contentWindow.print();
                                        } else {
                                            toast.error("Unable to access PDF frame for printing");
                                        }
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
                                >
                                    <span className="material-symbols-outlined text-[18px]">print</span>
                                    Print / Save PDF
                                </button>
                                <button
                                    onClick={() => setPreviewReceiptId(null)}
                                    className="p-2 text-text-secondary dark:text-slate-400 hover:text-text-primary dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[20px]">close</span>
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 bg-slate-100 dark:bg-slate-950 p-2 sm:p-4 overflow-hidden relative">
                            <iframe
                                id="receipt-iframe"
                                src={`/api/compliance/${previewReceiptId.id}/download/Receipt_${previewReceiptId.name.replace(/[^a-zA-Z0-9]/g, "_")}.pdf#toolbar=0`}
                                className="w-full h-full rounded-lg border border-border-light dark:border-border-dark shadow-sm bg-white dark:bg-slate-900"
                                title="PDF Preview"
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* New Filing Modal */}
            {isNewFilingModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsNewFilingModalOpen(false)}></div>
                    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md flex flex-col overflow-hidden relative z-10 border border-border-light dark:border-border-dark animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-border-light dark:border-border-dark">
                            <h3 className="text-xl font-bold text-text-primary dark:text-white">Create New Filing</h3>
                            <p className="text-sm text-text-secondary dark:text-slate-400 mt-1">Add a custom compliance deadline to your calendar.</p>
                        </div>
                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const payload = {
                                title: formData.get("title"),
                                description: formData.get("description"),
                                dueDate: formData.get("dueDate"),
                            };

                            const toastId = toast.loading("Creating filing...");
                            try {
                                const res = await fetch("/api/compliance", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify(payload),
                                });

                                if (res.ok) {
                                    toast.success("Filing created!", { id: toastId });
                                    setIsNewFilingModalOpen(false);
                                    fetchData();
                                } else {
                                    const err = await res.json();
                                    toast.error(err.message || "Failed to create filing", { id: toastId });
                                }
                            } catch (err) {
                                toast.error("An error occurred", { id: toastId });
                            }
                        }} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-text-primary dark:text-slate-300 mb-1.5">Filing Title</label>
                                <input name="title" required type="text" placeholder="e.g., Annual GST Audit" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border-light dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-text-primary dark:text-slate-300 mb-1.5">Due Date</label>
                                <input name="dueDate" required type="date" className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border-light dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-text-primary dark:text-slate-300 mb-1.5">Description (Optional)</label>
                                <textarea name="description" rows={3} placeholder="Brief details about this filing..." className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-border-light dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none placeholder:text-slate-400 dark:placeholder:text-slate-500" />
                            </div>
                            <div className="flex items-center gap-3 pt-2">
                                <button type="button" onClick={() => setIsNewFilingModalOpen(false)} className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-text-primary dark:text-slate-300 text-sm font-bold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                                <button type="submit" className="flex-1 px-4 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">Create Filing</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ label, value, sublabel, icon, iconBg }: any) {
    return (
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 border border-border-light dark:border-border-dark shadow-sm flex flex-col gap-1">
            <div className="flex items-center justify-between">
                <span className="text-text-secondary dark:text-slate-400 text-sm font-medium">{label}</span>
                <div className={`size-8 rounded-full flex items-center justify-center ${iconBg}`}>
                    <span className="material-symbols-outlined text-[18px]">{icon}</span>
                </div>
            </div>
            <div className="flex items-baseline gap-2 mt-2">
                <span className="text-3xl font-bold text-text-primary dark:text-white">{value}</span>
                <span className="text-xs font-medium text-text-secondary">{sublabel}</span>
            </div>
        </div>
    );
}
