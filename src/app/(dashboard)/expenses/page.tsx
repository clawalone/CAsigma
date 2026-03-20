"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface Expense {
    id: string;
    category: string;
    description: string | null;
    amount: number;
    gstAmount: number;
    date: string;
    receiptUrl: string | null;
}

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [totalAmount, setTotalAmount] = useState(0);
    const [totalGst, setTotalGst] = useState(0);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [currentUserRole, setCurrentUserRole] = useState("VIEWER");

    const categories = ["all", "Software", "Travel", "Rent & Office", "Equipment", "Marketing", "Operations"];

    const fetchExpenses = () => {
        setLoading(true);
        const params = new URLSearchParams({ page: String(page) });
        if (categoryFilter !== "all") params.set("category", categoryFilter);

        fetch(`/api/expenses?${params}`)
            .then((res) => res.json())
            .then((data) => {
                setExpenses(data.expenses || []);
                setTotal(data.total || 0);
                setTotalAmount(data.totalAmount || 0);
                setTotalGst(data.totalGst || 0);
                setCurrentUserRole(data.currentUserRole || "VIEWER");
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    };

    useEffect(() => { fetchExpenses(); }, [page, categoryFilter]);

    const fmt = (n: number) => new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2 }).format(n);
    const fmtDate = (d: string) =>
        new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

    const pageSize = 10;
    const totalPages = Math.ceil(total / pageSize);

    const categoryColors: any = {
        Software: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
        Travel: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
        "Rent & Office": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
        Equipment: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
        Marketing: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
        Operations: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300",
    };

    return (
        <div className="flex flex-col gap-6 w-full max-w-[1440px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-text-primary dark:text-white text-3xl font-bold tracking-tight">Expenses Management</h1>
                    <p className="text-text-secondary dark:text-slate-400 text-base">Track company spending, reimbursements and GST input credits.</p>
                </div>
                {currentUserRole !== "VIEWER" && (
                    <Link href="/expenses/new" className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm font-semibold shadow-md shadow-blue-500/20 transition-all">
                        <span className="material-symbols-outlined text-[20px]">add</span>
                        <span>Add Expense</span>
                    </Link>
                )}
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SummaryCard title="Total Expenses" value={`₹ ${fmt(totalAmount)}`} icon="payments" color="primary" />
                <SummaryCard title="GST Input Credit" value={`₹ ${fmt(totalGst)}`} icon="percent" color="indigo" />
                <SummaryCard title="Total Records" value={String(total)} icon="receipt_long" color="amber" />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-2 bg-surface-light dark:bg-surface-dark p-2 rounded-xl border border-border-light dark:border-border-dark shadow-sm">
                {categories.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => { setCategoryFilter(cat); setPage(1); }}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${categoryFilter === cat
                            ? "bg-primary/10 text-primary"
                            : "text-text-secondary dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                            }`}
                    >
                        {cat === "all" ? "All Expenses" : cat}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="w-full overflow-hidden rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm">
                {loading ? (
                    <div className="p-8 space-y-4 animate-pulse">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded" />
                        ))}
                    </div>
                ) : expenses.length === 0 ? (
                    <div className="p-12 text-center">
                        <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-slate-600 mb-4 block">payments</span>
                        <h3 className="text-lg font-semibold text-text-primary dark:text-white mb-2">No expenses yet</h3>
                        <p className="text-text-secondary dark:text-slate-400 mb-4">Start tracking your expenses.</p>
                        {currentUserRole !== "VIEWER" && (
                            <Link href="/expenses/new" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium">
                                <span className="material-symbols-outlined text-[18px]">add</span> Add Expense
                            </Link>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-border-light dark:border-border-dark">
                                        <th className="py-4 px-6 text-xs font-semibold uppercase text-text-secondary tracking-wider">Description</th>
                                        <th className="py-4 px-6 text-xs font-semibold uppercase text-text-secondary tracking-wider">Category</th>
                                        <th className="py-4 px-6 text-xs font-semibold uppercase text-text-secondary tracking-wider">Date</th>
                                        <th className="py-4 px-6 text-xs font-semibold uppercase text-text-secondary tracking-wider text-right">Amount</th>
                                        <th className="py-4 px-6 text-xs font-semibold uppercase text-text-secondary tracking-wider text-right">GST</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                                    {expenses.map((exp) => (
                                        <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                            <td className="py-4 px-6 text-sm font-medium text-text-primary dark:text-white">{exp.description || exp.category}</td>
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryColors[exp.category] || categoryColors.Operations}`}>
                                                    {exp.category}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6 text-sm text-text-secondary">{fmtDate(exp.date)}</td>
                                            <td className="py-4 px-6 text-sm font-semibold text-text-primary dark:text-white text-right">₹ {fmt(exp.amount)}</td>
                                            <td className="py-4 px-6 text-sm text-text-secondary text-right">₹ {fmt(exp.gstAmount)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {/* Pagination */}
                        <div className="flex items-center justify-between px-6 py-4 border-t border-border-light dark:border-border-dark">
                            <p className="text-sm text-text-secondary">
                                Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total}
                            </p>
                            <div className="flex items-center gap-2">
                                <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1 text-sm border rounded disabled:opacity-50">Previous</button>
                                <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="px-3 py-1 text-sm border rounded disabled:opacity-50">Next</button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function SummaryCard({ title, value, icon, color }: { title: string; value: string; icon: string; color: string }) {
    const colorMap: any = {
        primary: "text-primary",
        indigo: "text-indigo-500",
        amber: "text-amber-500",
    };
    return (
        <div className="flex flex-col p-6 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm relative overflow-hidden group">
            <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <span className={`material-symbols-outlined text-8xl ${colorMap[color]}`}>{icon}</span>
            </div>
            <p className="text-text-secondary dark:text-slate-400 text-sm font-medium mb-2">{title}</p>
            <p className="text-text-primary dark:text-white text-3xl font-bold">{value}</p>
        </div>
    );
}
