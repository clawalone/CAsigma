"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

const steps = [
    { title: "Welcome to CAsigma!", subtitle: "Let's set up your business in 2 minutes", icon: "rocket_launch" },
    { title: "Company Details", subtitle: "Tell us about your organization", icon: "domain" },
    { title: "You're All Set!", subtitle: "Start managing your finances", icon: "celebration" },
];

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState(0);
    const [companyName, setCompanyName] = useState("");
    const [gstNumber, setGstNumber] = useState("");
    const [saving, setSaving] = useState(false);

    const handleSaveAndFinish = async () => {
        if (!companyName.trim()) return;
        setSaving(true);
        try {
            await fetch("/api/settings", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: companyName, gstNumber: gstNumber || null }),
            });
            setStep(2);
        } catch {
            alert("Something went wrong. Please try again.");
        }
        setSaving(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-background-light via-blue-50/30 to-background-light dark:from-background-dark dark:via-slate-900 dark:to-background-dark flex items-center justify-center p-6">
            <div className="w-full max-w-lg">
                {/* Progress indicator */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {steps.map((_, i) => (
                        <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= step ? "w-12 bg-primary" : "w-8 bg-slate-200 dark:bg-slate-700"}`}></div>
                    ))}
                </div>

                <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-light dark:border-border-dark shadow-xl p-8 md:p-10">
                    {/* Step 0: Welcome */}
                    {step === 0 && (
                        <div className="text-center">
                            <div className="size-20 mx-auto mb-6 rounded-2xl bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/30">
                                <span className="material-symbols-outlined text-white text-[40px]">rocket_launch</span>
                            </div>
                            <h1 className="text-3xl font-black text-text-primary dark:text-white mb-3">Welcome to CAsigma!</h1>
                            <p className="text-text-secondary dark:text-slate-400 text-lg mb-2">Your AI-powered business finance OS</p>
                            <p className="text-text-secondary dark:text-slate-400 text-sm mb-8">Let&apos;s get your company set up in under 2 minutes.</p>

                            <div className="grid grid-cols-3 gap-4 mb-8">
                                <FeatureChip icon="description" label="GST Invoicing" />
                                <FeatureChip icon="bar_chart" label="P&L Reports" />
                                <FeatureChip icon="smart_toy" label="AI CFO" />
                            </div>

                            <button onClick={() => setStep(1)} className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-primary/25">
                                Get Started →
                            </button>
                        </div>
                    )}

                    {/* Step 1: Company Details */}
                    {step === 1 && (
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="size-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-primary dark:text-blue-400 text-[24px]">domain</span>
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-text-primary dark:text-white">Company Details</h2>
                                    <p className="text-sm text-text-secondary dark:text-slate-400">We&apos;ll use this for your invoices and reports</p>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-text-primary dark:text-slate-200 mb-2">Company Name *</label>
                                    <input
                                        className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm transition-all"
                                        placeholder="e.g. Sigma Technologies Pvt Ltd"
                                        value={companyName}
                                        onChange={(e) => setCompanyName(e.target.value)}
                                        autoFocus
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-text-primary dark:text-slate-200 mb-2">
                                        GST Number <span className="text-text-secondary dark:text-slate-400 font-normal">(optional)</span>
                                    </label>
                                    <input
                                        className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 text-text-primary dark:text-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 text-sm transition-all"
                                        placeholder="e.g. 29ABCDE1234F1Z5"
                                        value={gstNumber}
                                        onChange={(e) => setGstNumber(e.target.value)}
                                    />
                                    <p className="text-xs text-text-secondary dark:text-slate-500 mt-1.5">You can add this later in Settings</p>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8">
                                <button onClick={() => setStep(0)} className="px-6 py-3 rounded-xl border border-border-light dark:border-border-dark text-text-secondary dark:text-slate-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                    Back
                                </button>
                                <button
                                    onClick={handleSaveAndFinish}
                                    disabled={!companyName.trim() || saving}
                                    className="flex-1 py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {saving ? "Saving..." : "Save & Continue →"}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Done */}
                    {step === 2 && (
                        <div className="text-center">
                            <div className="size-20 mx-auto mb-6 rounded-2xl bg-gradient-to-tr from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                                <span className="material-symbols-outlined text-white text-[40px]">celebration</span>
                            </div>
                            <h2 className="text-2xl font-black text-text-primary dark:text-white mb-3">You&apos;re All Set! 🎉</h2>
                            <p className="text-text-secondary dark:text-slate-400 mb-8">
                                <span className="font-semibold text-text-primary dark:text-white">{companyName}</span> is ready to go. Start by creating your first invoice or exploring your dashboard.
                            </p>

                            <div className="flex flex-col gap-3">
                                <button onClick={() => router.push("/invoices/new")} className="w-full py-3 bg-primary text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-primary/25 flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined text-[20px]">add</span> Create First Invoice
                                </button>
                                <button onClick={() => router.push("/dashboard")} className="w-full py-3 border border-border-light dark:border-border-dark rounded-xl text-sm font-medium text-text-primary dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                    Go to Dashboard →
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <p className="text-center text-xs text-text-secondary dark:text-slate-500 mt-6">
                    You can update all of this anytime in Settings
                </p>
            </div>
        </div>
    );
}

function FeatureChip({ icon, label }: { icon: string; label: string }) {
    return (
        <div className="flex flex-col items-center gap-2 p-3 rounded-xl bg-background-light dark:bg-slate-800/50 border border-border-light dark:border-border-dark">
            <span className="material-symbols-outlined text-primary dark:text-blue-400 text-[24px]">{icon}</span>
            <span className="text-[11px] font-medium text-text-secondary dark:text-slate-400">{label}</span>
        </div>
    );
}
