"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Invoice {
    id: string;
    invoiceNumber: string;
    status: string;
    issueDate: string;
    dueDate: string | null;
    subtotal: number;
    gstAmount: number;
    total: number;
    customer: {
        id: string;
        name: string;
        gstNumber: string | null;
    };
}

export default function InvoicesPage() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [currentUserRole, setCurrentUserRole] = useState("VIEWER");

    const fetchInvoices = () => {
        setLoading(true);
        const params = new URLSearchParams({ page: String(page), status: statusFilter });
        if (search) params.set("search", search);

        fetch(`/api/invoices?${params}`)
            .then((res) => res.json())
            .then((data) => {
                setInvoices(data.invoices || []);
                setTotal(data.total || 0);
                setCurrentUserRole(data.currentUserRole || "VIEWER");
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchInvoices();
    }, [page, statusFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        setPage(1);
        fetchInvoices();
    };

    const fmt = (n: number) =>
        new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);

    const fmtDate = (d: string) =>
        new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

    const statusConfig: any = {
        PAID: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
        SENT: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
        DRAFT: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300",
        OVERDUE: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        CANCELLED: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    };

    const statuses = ["all", "DRAFT", "SENT", "PAID", "OVERDUE"];
    const pageSize = 10;
    const totalPages = Math.ceil(total / pageSize);

    return (
        <div className="flex flex-col gap-6 w-full max-w-[1200px] mx-auto">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-text-primary dark:text-white tracking-tight">Invoices</h2>
                    <p className="text-text-secondary dark:text-slate-400 mt-1">Manage and track all your client invoices.</p>
                </div>
                {currentUserRole !== "VIEWER" && (
                    <Link
                        href="/invoices/new"
                        className="h-10 px-4 rounded-lg bg-primary text-white font-medium text-sm shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[20px]">add</span>
                        Create Invoice
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <form onSubmit={handleSearch} className="md:col-span-5 relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="material-symbols-outlined text-text-secondary group-focus-within:text-primary transition-colors">search</span>
                    </div>
                    <input
                        className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-surface-light dark:bg-surface-dark ring-1 ring-border-light dark:ring-border-dark focus:ring-2 focus:ring-primary text-text-primary dark:text-white placeholder-text-secondary text-sm transition-shadow"
                        placeholder="Search by invoice # or client name..."
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </form>
                <div className="md:col-span-7 flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
                    {statuses.map((s) => (
                        <button
                            key={s}
                            onClick={() => { setStatusFilter(s); setPage(1); }}
                            className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === s
                                ? "bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white"
                                : "bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                                }`}
                        >
                            {s === "all" ? "All Status" : s.charAt(0) + s.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>
            </div>

            {/* Data Table */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm border border-border-light dark:border-border-dark overflow-hidden">
                {loading ? (
                    <div className="p-8 space-y-4 animate-pulse">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded" />
                        ))}
                    </div>
                ) : invoices.length === 0 ? (
                    <div className="p-12 text-center">
                        <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4 block">receipt_long</span>
                        <h3 className="text-lg font-semibold text-text-primary dark:text-white mb-2">No invoices yet</h3>
                        <p className="text-text-secondary dark:text-slate-400 mb-4">Create your first invoice to get started.</p>
                        {currentUserRole !== "VIEWER" && (
                            <Link href="/invoices/new" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">
                                <span className="material-symbols-outlined text-[18px]">add</span> Create Invoice
                            </Link>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-border-light dark:border-border-dark bg-slate-50/50 dark:bg-slate-800/50">
                                        <th className="py-4 px-6 text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">Invoice #</th>
                                        <th className="py-4 px-4 text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">Client</th>
                                        <th className="py-4 px-4 text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">Date Issued</th>
                                        <th className="py-4 px-4 text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">Due Date</th>
                                        <th className="py-4 px-4 text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider text-right">Amount</th>
                                        <th className="py-4 px-4 text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider text-center">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                                    {invoices.map((inv) => (
                                        <tr key={inv.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="py-4 px-6">
                                                <Link href={`/invoices/${inv.id}`} className="text-sm font-medium text-primary hover:underline flex items-center gap-1.5">
                                                    {inv.invoiceNumber}
                                                    <span className="material-symbols-outlined text-[14px] opacity-0 group-hover:opacity-100 transition-opacity">open_in_new</span>
                                                </Link>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                                                        {inv.customer.name.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <span className="text-sm font-medium text-text-primary dark:text-white">{inv.customer.name}</span>
                                                        {inv.customer.gstNumber && (
                                                            <p className="text-xs text-text-secondary">GST: {inv.customer.gstNumber}</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-sm text-slate-600 dark:text-slate-400">{fmtDate(inv.issueDate)}</td>
                                            <td className={`py-4 px-4 text-sm font-medium ${inv.status === "OVERDUE" ? "text-red-500" : "text-slate-600 dark:text-slate-400"}`}>
                                                {inv.dueDate ? fmtDate(inv.dueDate) : "—"}
                                            </td>
                                            <td className="py-4 px-4 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-sm font-medium text-text-primary dark:text-white">₹ {fmt(inv.total)}</span>
                                                    <span className="text-xs text-text-secondary">+ ₹{fmt(inv.gstAmount)} GST</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[inv.status] || statusConfig.DRAFT}`}>
                                                        {inv.status}
                                                    </span>
                                                    <Link href={`/invoices/${inv.id}`} title="View & Download PDF" className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-primary">
                                                        <span className="material-symbols-outlined text-[18px]">download</span>
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination */}
                        <div className="px-6 py-4 border-t border-border-light dark:border-border-dark flex items-center justify-between">
                            <p className="text-sm text-text-secondary dark:text-slate-400">
                                Showing <span className="font-medium text-text-primary dark:text-white">{(page - 1) * pageSize + 1}</span> to{" "}
                                <span className="font-medium text-text-primary dark:text-white">{Math.min(page * pageSize, total)}</span> of{" "}
                                <span className="font-medium text-text-primary dark:text-white">{total}</span> results
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    disabled={page <= 1}
                                    onClick={() => setPage(page - 1)}
                                    className="p-2 rounded-lg border border-border-light dark:border-border-dark text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[20px]">chevron_left</span>
                                </button>
                                <button
                                    disabled={page >= totalPages}
                                    onClick={() => setPage(page + 1)}
                                    className="p-2 rounded-lg border border-border-light dark:border-border-dark text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                                >
                                    <span className="material-symbols-outlined text-[20px]">chevron_right</span>
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
