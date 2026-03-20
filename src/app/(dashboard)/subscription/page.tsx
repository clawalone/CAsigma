"use client";

import React, { useState, useEffect } from "react";

export default function SubscriptionPage() {
    const [currentPlan, setCurrentPlan] = useState("FREE");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/subscription")
            .then((r) => r.json())
            .then((d) => setCurrentPlan(d.plan || "FREE"))
            .finally(() => setLoading(false));
    }, []);

    const handleUpgrade = async (plan: string) => {
        await fetch("/api/subscription", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ plan }),
        });
        setCurrentPlan(plan);
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-7xl pt-4 space-y-6">
                <div className="h-10 w-72 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                <div className="h-4 w-96 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                <div className="grid grid-cols-3 gap-8 mt-8">
                    {[1, 2, 3].map(i => <div key={i} className="h-96 bg-slate-200 dark:bg-slate-700 rounded-2xl animate-pulse"></div>)}
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl pt-4">
            {/* Header */}
            <div className="mb-12 text-center md:text-left md:flex md:items-end md:justify-between">
                <div className="max-w-2xl">
                    <h2 className="text-3xl font-black tracking-tight text-text-primary dark:text-white sm:text-4xl">Choose the right plan for your business</h2>
                    <p className="mt-4 text-lg text-text-secondary dark:text-slate-400">Flexible pricing for Indian MSMEs. Scale your accounting and compliance as you grow with AI-powered automation.</p>
                </div>
                <div className="mt-6 flex items-center justify-center gap-3 rounded-lg bg-surface-light dark:bg-slate-800 p-1 ring-1 ring-border-light dark:ring-border-dark md:mt-0 shadow-sm">
                    <button className="rounded-md bg-primary px-4 py-1.5 text-sm font-medium text-white shadow-sm">Monthly</button>
                    <button className="rounded-md px-4 py-1.5 text-sm font-medium text-text-secondary dark:text-slate-400 hover:text-text-primary dark:hover:text-white transition-colors">
                        Yearly <span className="ml-1 text-[10px] text-green-600 dark:text-green-400 font-bold">-20%</span>
                    </button>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="grid gap-8 lg:grid-cols-3 lg:gap-8">
                <PlanCard plan="FREE" label="Free Trial" tag="Startup" price="₹0" desc="Perfect for solo entrepreneurs just getting started with GST invoicing." current={currentPlan} onSelect={handleUpgrade}
                    features={["Basic Invoicing (Unlimited)", "Manual GST Filing", "1 User Account", "Email Support"]} />
                <PlanCard plan="PRO" label="Pro Trial" price="Free" desc="Automate your finances with AI and stay compliant effortlessly." current={currentPlan} onSelect={handleUpgrade} highlighted
                    features={["Automated Invoicing", "AI-Assisted GST Filing", "3 User Accounts", "Expense Tracking & OCR", "Priority Email & Chat Support"]} />
                <PlanCard plan="GROWTH" label="Growth Trial" tag="Scaling" price="Free" desc="Full-stack financial OS for growing teams with custom needs." current={currentPlan} onSelect={handleUpgrade}
                    features={["Everything in Pro", "Dedicated Account Manager", "Unlimited Users", "API Access for ERP Integration", "Custom Financial Reports"]} />
            </div>

            {/* Comparison Table */}
            <div className="mt-24">
                <h2 className="mb-8 text-2xl font-bold tracking-tight text-text-primary dark:text-white">Compare Features</h2>
                <div className="overflow-hidden rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px] border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-border-light dark:border-border-dark">
                                    <th className="p-4 font-medium text-text-secondary dark:text-slate-400 w-1/3">Feature</th>
                                    <th className="p-4 font-medium text-text-primary dark:text-white w-1/5">Free</th>
                                    <th className="p-4 font-bold text-primary w-1/5">Pro</th>
                                    <th className="p-4 font-medium text-text-primary dark:text-white w-1/5">Growth</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border-light dark:divide-border-dark">
                                <TableRow feature="GST Reconciliation" free="Manual" pro="AI-Automated" growth="AI-Automated" />
                                <TableRow feature="E-Invoicing" free="Limited (10/mo)" pro="Unlimited" growth="Unlimited" />
                                <TableRow feature="Inventory Management" free="Basic" pro="Advanced" growth="Advanced + Multi-warehouse" />
                                <TableRow feature="Payment Gateway Fee" free="2% fee" pro="1.5% fee" growth="1% fee" />
                                <TableRow feature="Audit Trail History" free="30 days" pro="1 year" growth="Unlimited" />
                                <TableRow feature="Support SLA" free="48 hours" pro="12 hours" growth="1 hour dedicated" />
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* CTA */}
            <div className="mt-20 mb-8 rounded-2xl bg-gradient-to-r from-slate-50 to-background-light dark:from-slate-800 dark:to-background-dark border border-border-light dark:border-border-dark p-8 md:p-12 text-center shadow-sm">
                <div className="mx-auto max-w-2xl">
                    <h3 className="text-2xl font-bold text-text-primary dark:text-white">Still have questions?</h3>
                    <p className="mt-4 text-text-secondary dark:text-slate-400">Our team is happy to help you find the perfect plan.</p>
                    <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                        <button className="inline-flex items-center gap-2 rounded-lg border border-border-light dark:border-slate-700 bg-white dark:bg-slate-800 px-6 py-3 text-sm font-bold text-text-primary dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                            <span className="material-symbols-outlined">chat</span> Chat with Sales
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PlanCard({ plan, label, tag, price, desc, current, onSelect, highlighted, features }: any) {
    const isCurrent = current === plan;
    return (
        <div className={`relative flex flex-col rounded-2xl ${highlighted ? "border-2 border-primary shadow-xl shadow-primary/10" : "border border-border-light dark:border-border-dark shadow-sm"} bg-surface-light dark:bg-surface-dark p-8 transition-transform hover:-translate-y-1`}>
            {highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-bold text-white shadow-sm">MOST POPULAR</div>
            )}
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-text-primary dark:text-white">{label}</h3>
                {tag && <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-text-secondary dark:text-slate-400">{tag}</span>}
            </div>
            <div className="mb-6 flex items-baseline gap-1">
                <span className="text-4xl font-black text-text-primary dark:text-white">{price}</span>
                <span className="text-sm font-medium text-text-secondary dark:text-slate-400">/ 14 days</span>
            </div>
            <p className="mb-6 text-sm text-text-secondary dark:text-slate-400">{desc}</p>
            <button onClick={() => !isCurrent && onSelect(plan)} className={`mb-8 w-full rounded-lg py-2.5 text-sm font-bold transition-all ${isCurrent ? "border border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 cursor-default" : highlighted ? "bg-primary text-white hover:bg-blue-600 shadow-lg shadow-primary/25" : "border border-border-light dark:border-border-dark bg-transparent text-text-primary dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"}`}>
                {isCurrent ? "✓ Current Plan" : `Start Free Trial`}
            </button>
            <div className="flex flex-col gap-3">
                {features.map((f: string) => (
                    <div key={f} className="flex items-start gap-3 text-sm text-text-secondary dark:text-slate-400">
                        <span className={`material-symbols-outlined shrink-0 text-xl ${highlighted ? "text-primary" : "text-emerald-600 dark:text-emerald-500"}`}>
                            {highlighted ? "check_circle" : "check"}
                        </span>
                        <span>{f}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function TableRow({ feature, free, pro, growth }: any) {
    return (
        <tr className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
            <td className="p-4 text-text-secondary dark:text-slate-400">{feature}</td>
            <td className="p-4 text-text-primary dark:text-white">{free}</td>
            <td className="p-4 font-semibold text-primary">{pro}</td>
            <td className="p-4 text-text-primary dark:text-white">{growth}</td>
        </tr>
    );
}
