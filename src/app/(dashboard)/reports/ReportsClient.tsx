"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

interface MonthlyDataPoint {
    month: string;
    revenue: number;
    expenses: number;
}

interface ReportData {
    revenue: number;
    subtotal: number;
    expenses: number;
    netProfit: number;
    gstCollected: number;
    gstPaid: number;
    gstLiability: number;
    monthlyData: MonthlyDataPoint[];
    expenseBreakdown: { category: string; amount: number; gst: number; count: number }[];
}

interface ReportsClientProps {
    data: ReportData;
}

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function ReportsClient({ data }: ReportsClientProps) {
    const revenue = data.revenue || 0;
    const expenses = data.expenses || 0;
    const netProfit = data.netProfit || 0;
    const gstLiability = data.gstLiability || 0;
    const profitMargin = revenue > 0 ? ((netProfit / revenue) * 100).toFixed(1) : "0";
    const expPct = revenue > 0 ? ((expenses / revenue) * 100).toFixed(1) : "0";

    const chartRef = useRef<HTMLDivElement>(null);
    const [chartWidth, setChartWidth] = useState(0);

    useEffect(() => {
        const el = chartRef.current;
        if (!el) return;
        const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setChartWidth(entry.contentRect.width);
            }
        });
        ro.observe(el);
        // initial measurement
        setChartWidth(el.getBoundingClientRect().width);
        return () => ro.disconnect();
    }, []);

    return (
        <div className="flex flex-col gap-6 w-full max-w-[1440px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-2">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white tracking-tight mb-2">Financial Statements</h1>
                    <p className="text-text-secondary dark:text-slate-400">Real-time view of your business health and compliance status.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-surface-light dark:bg-slate-800 border border-border-light dark:border-slate-700 rounded-lg text-text-primary dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                        <span className="material-symbols-outlined text-[20px]">picture_as_pdf</span> Download PDF
                    </button>
                    <a href="/api/export?format=csv" download className="flex items-center gap-2 px-4 py-2 bg-surface-light dark:bg-slate-800 border border-border-light dark:border-slate-700 rounded-lg text-text-primary dark:text-slate-300 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                        <span className="material-symbols-outlined text-[20px]">table_view</span> Export CSV
                    </a>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-border-light dark:border-border-dark mb-4">
                <div className="flex gap-8 overflow-x-auto scrollbar-hide">
                    <Link className="whitespace-nowrap pb-3 border-b-2 border-primary text-primary font-bold text-sm px-1" href="#">Profit &amp; Loss</Link>
                    <Link className="whitespace-nowrap pb-3 border-b-2 border-transparent text-text-secondary dark:text-slate-400 hover:text-text-primary dark:hover:text-slate-200 font-medium text-sm px-1 transition-colors" href="#">Cash Flow</Link>
                    <Link className="whitespace-nowrap pb-3 border-b-2 border-transparent text-text-secondary dark:text-slate-400 hover:text-text-primary dark:hover:text-slate-200 font-medium text-sm px-1 transition-colors" href="#">Balance Sheet</Link>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-2">
                <KPIReportCard title="Total Revenue" value={fmt(revenue)} trend="" trendType="up" trendLabel="from invoices" icon="trending_up" iconStyle="text-emerald-500 bg-emerald-50 dark:bg-emerald-900/30" trendStyle="text-emerald-600 dark:text-emerald-400" />
                <KPIReportCard title="Total Expenses" value={fmt(expenses)} trend="" trendType="up" trendLabel="recorded" icon="trending_flat" iconStyle="text-orange-500 bg-orange-50 dark:bg-orange-900/30" trendStyle="text-orange-600 dark:text-orange-400" />
                <KPIReportCard title="Net Profit" value={fmt(netProfit)} trend={`${profitMargin}% margin`} trendType="up" trendLabel="" icon="account_balance_wallet" iconStyle="text-primary bg-primary/10" trendStyle="text-emerald-600 dark:text-emerald-400" />
                <KPIReportCard title="GST Liability" value={fmt(gstLiability)} trend="Next filing due" trendType="warning" trendLabel="" icon="receipt_long" iconStyle="text-purple-500 bg-purple-50 dark:bg-purple-900/30" trendStyle="text-rose-600 dark:text-rose-400" />
            </div>

            {/* Revenue vs Expenses Chart */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 shadow-sm mb-4">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-text-primary dark:text-white">Revenue vs Expenses ({new Date().getFullYear()})</h3>
                    <div className="flex items-center gap-4 text-xs font-medium">
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block"></span> Revenue</span>
                        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-rose-500 inline-block"></span> Expenses</span>
                    </div>
                </div>
                <div ref={chartRef} style={{ width: '100%', height: 300 }}>
                    {chartWidth > 0 && (
                        <BarChart width={chartWidth} height={300} data={data.monthlyData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '13px', boxShadow: '0 10px 25px rgba(0,0,0,0.3)' }}
                                labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                                formatter={(value: any) => [`₹${Number(value).toLocaleString('en-IN')}`]}
                                cursor={{ fill: 'rgba(100, 116, 139, 0.1)' }}
                            />
                            <Bar dataKey="revenue" name="Revenue" fill="#10b981" radius={[6, 6, 0, 0]} barSize={20} />
                            <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={20} />
                        </BarChart>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden shadow-sm">
                <div className="px-6 py-4 border-b border-border-light dark:border-border-dark bg-slate-50/50 dark:bg-slate-800/50 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-text-primary dark:text-white">P&L Breakdown</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/30 text-text-secondary dark:text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-border-light dark:border-border-dark">
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4 text-right">Amount</th>
                                <th className="px-6 py-4 text-right">GST</th>
                                <th className="px-6 py-4 text-center">Records</th>
                                <th className="px-6 py-4 text-center">% of Revenue</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-light dark:divide-slate-800">
                            {/* Income */}
                            <tr className="bg-slate-50/30 dark:bg-slate-800/20">
                                <td className="px-6 py-3 font-bold text-text-primary dark:text-slate-200" colSpan={5}>Income</td>
                            </tr>
                            <tr className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                <td className="px-6 py-3 text-sm text-text-primary dark:text-slate-300 pl-10">Invoice Revenue</td>
                                <td className="px-6 py-3 text-sm text-right text-text-primary dark:text-slate-300">{fmt(revenue)}</td>
                                <td className="px-6 py-3 text-sm text-right text-text-primary dark:text-slate-300">{fmt(data.gstCollected || 0)}</td>
                                <td className="px-6 py-3 text-sm text-center text-text-secondary dark:text-slate-400">—</td>
                                <td className="px-6 py-3 text-sm text-center text-text-secondary">100%</td>
                            </tr>
                            <tr className="bg-slate-50/80 dark:bg-slate-800/40 border-t border-border-light dark:border-border-dark">
                                <td className="px-6 py-3 text-sm font-bold text-text-primary dark:text-white">Total Income</td>
                                <td className="px-6 py-3 text-sm text-right font-bold text-text-primary dark:text-white">{fmt(revenue)}</td>
                                <td className="px-6 py-3 text-sm text-right font-bold text-text-primary dark:text-white">{fmt(data.gstCollected || 0)}</td>
                                <td className="px-6 py-3 text-sm text-center font-bold text-text-primary dark:text-white">—</td>
                                <td className="px-6 py-3 text-sm text-center font-bold text-text-primary dark:text-white">100%</td>
                            </tr>

                            {/* Expenses */}
                            <tr className="bg-slate-50/30 dark:bg-slate-800/20">
                                <td className="px-6 py-3 font-bold text-text-primary dark:text-slate-200" colSpan={5}>Expenses</td>
                            </tr>
                            {(data.expenseBreakdown || []).map((e) => (
                                <tr key={e.category} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                    <td className="px-6 py-3 text-sm text-text-primary dark:text-slate-300 pl-10">{e.category}</td>
                                    <td className="px-6 py-3 text-sm text-right text-text-primary dark:text-slate-300">{fmt(e.amount)}</td>
                                    <td className="px-6 py-3 text-sm text-right text-text-primary dark:text-slate-300">{fmt(e.gst)}</td>
                                    <td className="px-6 py-3 text-sm text-center text-text-secondary dark:text-slate-400">{e.count}</td>
                                    <td className="px-6 py-3 text-sm text-center text-text-secondary">{revenue > 0 ? ((e.amount / revenue) * 100).toFixed(1) + "%" : "—"}</td>
                                </tr>
                            ))}
                            {(data.expenseBreakdown || []).length === 0 && (
                                <tr><td className="px-6 py-4 text-center text-text-secondary dark:text-slate-400 pl-10" colSpan={5}>No expenses recorded yet</td></tr>
                            )}
                            <tr className="bg-slate-50/80 dark:bg-slate-800/40 border-t border-border-light dark:border-border-dark">
                                <td className="px-6 py-3 text-sm font-bold text-text-primary dark:text-white">Total Expenses</td>
                                <td className="px-6 py-3 text-sm text-right font-bold text-text-primary dark:text-white">{fmt(expenses)}</td>
                                <td className="px-6 py-3 text-sm text-right font-bold text-text-primary dark:text-white">{fmt(data.gstPaid || 0)}</td>
                                <td className="px-6 py-3 text-sm text-center font-bold text-text-primary dark:text-white">—</td>
                                <td className="px-6 py-3 text-sm text-center font-bold text-text-primary dark:text-white">{expPct}%</td>
                            </tr>

                            {/* Net Profit */}
                            <tr className="bg-primary/5 dark:bg-primary/10 border-t border-primary/20">
                                <td className="px-6 py-5 text-base font-black text-primary">Net Profit / (Loss)</td>
                                <td className="px-6 py-5 text-base text-right font-black text-text-primary dark:text-white">{fmt(netProfit)}</td>
                                <td className="px-6 py-5 text-base text-right font-black text-text-primary dark:text-white">{fmt(gstLiability)}</td>
                                <td className="px-6 py-5 text-base text-center font-bold text-text-primary dark:text-white">—</td>
                                <td className="px-6 py-5 text-base text-center font-bold text-emerald-600">{profitMargin}%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function KPIReportCard({ title, value, trend, trendType, trendLabel, icon, iconStyle, trendStyle }: any) {
    return (
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6 border border-border-light dark:border-border-dark shadow-sm">
            <div className="flex justify-between items-start mb-4">
                <p className="text-text-secondary dark:text-slate-400 text-sm font-medium">{title}</p>
                <span className={`material-symbols-outlined rounded-full p-1 text-[20px] ${iconStyle}`}>{icon}</span>
            </div>
            <h3 className="text-2xl font-bold text-text-primary dark:text-white mb-1">{value}</h3>
            <p className={`${trendStyle} text-sm font-medium flex items-center gap-1`}>
                <span className="material-symbols-outlined text-[16px]">{trendType === "up" ? "arrow_upward" : "warning"}</span>
                {trend} {trendLabel && <span className="text-text-secondary dark:text-slate-500 font-normal">{trendLabel}</span>}
            </p>
        </div>
    );
}
