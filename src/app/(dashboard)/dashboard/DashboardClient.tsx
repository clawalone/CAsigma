"use client";

import Link from "next/link";
import { useState } from "react";

interface KPIs {
    totalRevenue: number;
    totalPaid: number;
    totalOutstanding: number;
    totalExpenses: number;
    gstLiability: number;
    invoiceCount: number;
    overdueInvoices: number;
    netProfit: number;
}

interface Transaction {
    id: string;
    type: string;
    amount: number;
    date: Date;
    description: string | null;
}

interface TopCustomer {
    customerId: string;
    customerName: string;
    totalAmount: number;
    invoiceCount: number;
}

interface MonthlyData {
    month: string;
    revenue: number;
    expenses: number;
}

interface DashboardClientProps {
    initialKpis: KPIs;
    initialTransactions: Transaction[];
    initialTopCustomers: TopCustomer[];
    initialMonthlyData: MonthlyData[];
    currentUserRole: string;
}

export default function DashboardClient({
    initialKpis,
    initialTransactions,
    initialTopCustomers,
    initialMonthlyData,
    currentUserRole,
}: DashboardClientProps) {
    const [kpis] = useState<KPIs>(initialKpis);
    const [transactions] = useState<Transaction[]>(initialTransactions);
    const [topCustomers] = useState<TopCustomer[]>(initialTopCustomers);
    const [monthlyData] = useState<MonthlyData[]>(initialMonthlyData);

    const fmt = (n: number) =>
        new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

    return (
        <div className="flex flex-col gap-6 w-full max-w-[1200px] mx-auto">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-text-primary dark:text-white tracking-tight">
                        Dashboard
                    </h2>
                    <p className="text-text-secondary dark:text-slate-400 mt-1">
                        Overview of your business performance.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {currentUserRole !== "VIEWER" && (
                        <Link
                            href="/invoices/new"
                            className="h-10 px-4 rounded-lg bg-primary text-white font-medium text-sm shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
                        >
                            <span className="material-symbols-outlined text-[20px]">add</span>
                            New Invoice
                        </Link>
                    )}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard
                    title="Total Revenue"
                    amount={fmt(kpis.totalRevenue)}
                    icon="trending_up"
                    color="emerald"
                    trend={kpis.invoiceCount ? `${kpis.invoiceCount} invoices` : "No invoices yet"}
                    isPositive={true}
                />
                <KPICard
                    title="Outstanding"
                    amount={fmt(kpis.totalOutstanding)}
                    icon="schedule"
                    color="amber"
                    trend={kpis.overdueInvoices ? `${kpis.overdueInvoices} overdue` : "All clear"}
                    isPositive={false}
                />
                <KPICard
                    title="Total Expenses"
                    amount={fmt(kpis.totalExpenses)}
                    icon="payments"
                    color="red"
                    trend=""
                    isPositive={false}
                />
                <KPICard
                    title="Net Profit"
                    amount={fmt(kpis.netProfit)}
                    icon="account_balance"
                    color="primary"
                    trend={`GST: ${fmt(kpis.gstLiability)}`}
                    isPositive={kpis.netProfit >= 0}
                />
            </div>

            {/* Revenue Overview Chart */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-lg font-bold text-text-primary dark:text-white">Revenue Overview</h3>
                        <p className="text-sm text-text-secondary dark:text-slate-400">Past 6 Months Performance</p>
                    </div>
                    <div className="flex items-center gap-4 text-sm font-medium">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-primary"></span>
                            <span className="text-text-primary dark:text-white">Revenue</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                            <span className="text-text-primary dark:text-white">Expenses</span>
                        </div>
                    </div>
                </div>

                <div className="relative w-full h-[240px] flex flex-col justify-end">
                    {(() => {
                        if (monthlyData.length === 0) return <div className="absolute inset-0 flex items-center justify-center text-text-secondary">No data available</div>;

                        const maxVal = Math.max(...monthlyData.flatMap(m => [m.revenue, m.expenses]), 1000);
                        const yTicks = [maxVal, maxVal * 0.75, maxVal * 0.5, maxVal * 0.25, 0];

                        const pts = monthlyData.map((m, i) => {
                            const x = (i / (monthlyData.length - 1)) * 100;
                            const revY = 35 - (m.revenue / maxVal) * 30;
                            const expY = 35 - (m.expenses / maxVal) * 30;
                            return { x, revY, expY, ...m };
                        });

                        let expPathStr = `M ${pts[0].x} ${pts[0].expY}`;
                        let revPathStr = `M ${pts[0].x} ${pts[0].revY}`;

                        for (let i = 0; i < pts.length - 1; i++) {
                            const p0 = pts[i];
                            const p1 = pts[i + 1];
                            const cx = (p0.x + p1.x) / 2;
                            expPathStr += ` C ${cx} ${p0.expY}, ${cx} ${p1.expY}, ${p1.x} ${p1.expY}`;
                            revPathStr += ` C ${cx} ${p0.revY}, ${cx} ${p1.revY}, ${p1.x} ${p1.revY}`;
                        }

                        const revFillStr = `${revPathStr} L 100 40 L 0 40 Z`;

                        return (
                            <>
                                <div className="absolute inset-0 flex flex-col justify-between pointer-events-none pb-6 pt-2">
                                    {yTicks.map((val, i) => (
                                        <div key={i} className="flex items-center w-full gap-4 relative z-0">
                                            <span className="text-xs text-text-secondary dark:text-slate-500 w-10 text-right opacity-50">
                                                {new Intl.NumberFormat('en-IN', { notation: "compact", compactDisplay: "short" }).format(val)}
                                            </span>
                                            <div className="flex-1 border-t border-dashed border-border-light dark:border-slate-700/50 relative -top-[1px]"></div>
                                        </div>
                                    ))}
                                </div>

                                <div className="absolute inset-0 left-14 right-2 bottom-6 top-2 z-10">
                                    <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 40">
                                        <defs>
                                            <linearGradient id="revGrad" x1="0" x2="0" y1="0" y2="1">
                                                <stop offset="0%" stopColor="#2463eb" stopOpacity="0.4"></stop>
                                                <stop offset="100%" stopColor="#2463eb" stopOpacity="0"></stop>
                                            </linearGradient>
                                        </defs>

                                        <path d={expPathStr} fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="dark:stroke-slate-600"></path>

                                        <path d={revFillStr} fill="url(#revGrad)"></path>
                                        <path d={revPathStr} fill="none" stroke="#2463eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"></path>
                                    </svg>

                                    <div className="absolute inset-0 pointer-events-none">
                                        {pts.map((p, i) => (
                                            <div key={`pt-${i}`}>
                                                <div
                                                    className="absolute w-2 h-2 bg-white dark:bg-slate-900 border-2 border-slate-400 dark:border-slate-500 rounded-full shadow-sm opacity-50"
                                                    style={{ left: `${p.x}%`, top: `${(p.expY / 40) * 100}%`, transform: 'translate(-50%, -50%)' }}
                                                ></div>

                                                <div
                                                    className={`absolute ${i === pts.length - 1 ? 'w-3.5 h-3.5 bg-[#2463eb] border-white dark:border-slate-800 z-10' : 'w-2.5 h-2.5 bg-white dark:bg-slate-900 border-[#2463eb]'} border-2 rounded-full shadow-md`}
                                                    style={{ left: `${p.x}%`, top: `${(p.revY / 40) * 100}%`, transform: 'translate(-50%, -50%)' }}
                                                >
                                                    {i === pts.length - 1 && (
                                                        <div className="absolute inset-0 w-full h-full border-2 border-[#2463eb] rounded-full animate-ping opacity-60 scale-150"></div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="absolute bottom-0 left-14 right-2 flex justify-between text-xs text-text-secondary dark:text-slate-400 font-medium z-10">
                                    {pts.map((p, i) => (
                                        <span key={i} className={i === pts.length - 1 ? "text-primary dark:text-primary font-bold" : ""}>{p.month}</span>
                                    ))}
                                </div>
                            </>
                        );
                    })()}
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Top Customers */}
                <div className="lg:col-span-2 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-text-primary dark:text-white mb-4">Top Customers</h3>
                    {topCustomers.length === 0 ? (
                        <p className="text-sm text-text-secondary dark:text-slate-400">No customers yet. Create your first invoice!</p>
                    ) : (
                        <div className="space-y-4">
                            {topCustomers.map((c) => (
                                <div key={c.customerId} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                                            {c.customerName.substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-text-primary dark:text-white">{c.customerName}</p>
                                            <p className="text-xs text-text-secondary">{c.invoiceCount} invoices</p>
                                        </div>
                                    </div>
                                    <span className="text-sm font-semibold text-text-primary dark:text-white">{fmt(c.totalAmount)}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recent Transactions */}
                <div className="lg:col-span-3 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-text-primary dark:text-white mb-4">Recent Transactions</h3>
                    {transactions.length === 0 ? (
                        <p className="text-sm text-text-secondary dark:text-slate-400">No transactions yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {transactions.map((t) => (
                                <div
                                    key={t.id}
                                    className="flex items-center justify-between py-3 border-b border-border-light dark:border-border-dark last:border-0"
                                >
                                    <div className="flex items-center gap-3">
                                        <div
                                            className={`h-8 w-8 rounded-full flex items-center justify-center ${t.type === "INCOME"
                                                ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
                                                : "bg-red-100 dark:bg-red-900/30 text-red-600"
                                                }`}
                                        >
                                            <span className="material-symbols-outlined text-[16px]">
                                                {t.type === "INCOME" ? "arrow_downward" : "arrow_upward"}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-text-primary dark:text-white">
                                                {t.description || t.type}
                                            </p>
                                            <p className="text-xs text-text-secondary">
                                                {new Date(t.date).toLocaleDateString("en-IN", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`text-sm font-semibold ${t.type === "INCOME"
                                            ? "text-emerald-600"
                                            : "text-red-600"
                                            }`}
                                    >
                                        {t.type === "INCOME" ? "+" : "-"}{fmt(t.amount)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function KPICard({ title, amount, trend, isPositive, icon, color }: any) {
    const colorMap: any = {
        emerald: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600",
        amber: "bg-amber-100 dark:bg-amber-900/30 text-amber-600",
        red: "bg-red-100 dark:bg-red-900/30 text-red-600",
        primary: "bg-primary/10 text-primary",
    };

    return (
        <div className="p-5 rounded-xl bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark shadow-sm flex flex-col gap-3 group hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-text-secondary dark:text-slate-400 uppercase tracking-wider">
                    {title}
                </p>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${colorMap[color]}`}>
                    <span className="material-symbols-outlined text-[18px]">{icon}</span>
                </div>
            </div>
            <p className="text-2xl font-bold text-text-primary dark:text-white">{amount}</p>
            {trend && (
                <p className="text-xs text-text-secondary dark:text-slate-400 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">
                        {isPositive ? "trending_up" : "info"}
                    </span>
                    {trend}
                </p>
            )}
        </div>
    );
}
