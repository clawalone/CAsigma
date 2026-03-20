"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddExpensePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [gstEnabled, setGstEnabled] = useState(true);

    const [description, setDescription] = useState("");
    const [amount, setAmount] = useState("");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [category, setCategory] = useState("");
    const [cgst, setCgst] = useState("");
    const [sgst, setSgst] = useState("");

    const [file, setFile] = useState<File | null>(null);
    const [scanning, setScanning] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const selectedFile = e.target.files[0];
            setFile(selectedFile);
        }
    };



    const handleSubmit = async () => {
        if (!category || !amount) {
            setError("Category and amount are required.");
            return;
        }
        setLoading(true);
        setError(null);

        const gstAmount = gstEnabled ? (parseFloat(cgst || "0") + parseFloat(sgst || "0")) : 0;

        try {
            const res = await fetch("/api/expenses", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ category, description, amount, gstAmount, date }),
            });

            if (res.ok) {
                router.push("/expenses");
            } else {
                const data = await res.json();
                setError(data.message || "Failed to save expense");
            }
        } catch {
            setError("Failed to connect to server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-3xl w-full">
            {/* Header */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-text-secondary mb-2">
                        <Link href="/expenses" className="hover:text-primary">Expenses</Link>
                        <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                        <span className="text-text-primary dark:text-white font-medium">Add Expense</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-text-primary dark:text-white">Add New Expense</h1>
                    <p className="mt-1 text-text-secondary">Record a transaction for tracking</p>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-sm">
                    {error}
                </div>
            )}

            <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark shadow-sm">
                <div className="p-6 md:p-8 space-y-8">
                    {/* Receipt Upload */}
                    <div className="relative group">
                        <input
                            type="file"
                            accept=".pdf,image/png,image/jpeg"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${file ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/10' : 'border-slate-300 dark:border-border-dark hover:border-primary hover:bg-primary/5 bg-slate-50 dark:bg-slate-800/30'}`}
                        >
                            {file ? (
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-3">
                                        <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-2xl">check_circle</span>
                                    </div>
                                    <p className="text-sm font-bold text-text-primary dark:text-white">{file.name}</p>
                                    <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-medium">Receipt attached</p>
                                    <p className="text-xs text-slate-500 mt-2 hover:underline" onClick={(e) => { e.stopPropagation(); setFile(null); }}>Remove file</p>
                                </div>
                            ) : (
                                <>
                                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                        <span className="material-symbols-outlined text-slate-400 text-2xl">cloud_upload</span>
                                    </div>
                                    <p className="text-sm font-medium text-text-primary dark:text-white">Click to upload or drag and drop</p>
                                    <p className="text-xs text-text-secondary mt-1">PDF, PNG, JPG (max. 10MB)</p>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1.5">Description</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <span className="material-symbols-outlined text-[20px]">storefront</span>
                                </span>
                                <input
                                    className="block w-full pl-10 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 py-2.5 text-text-primary dark:text-white focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm placeholder:text-text-secondary outline-none"
                                    placeholder="e.g. Amazon Web Services, Uber Ride"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1.5">Amount (INR) *</label>
                                <div className="relative">
                                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-semibold">₹</span>
                                    <input
                                        className="block w-full pl-8 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 py-2.5 text-text-primary dark:text-white focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm outline-none"
                                        placeholder="0.00"
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1.5">Date</label>
                                <input
                                    className="block w-full rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 py-2.5 px-3 text-text-primary dark:text-white focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm outline-none"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-secondary dark:text-slate-300 mb-1.5">Category *</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                                    <span className="material-symbols-outlined text-[20px]">category</span>
                                </span>
                                <select
                                    className="block w-full pl-10 pr-10 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-slate-800 py-2.5 text-text-primary dark:text-white focus:border-primary focus:ring-1 focus:ring-primary sm:text-sm appearance-none outline-none cursor-pointer"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    <option disabled value="">Select a category</option>
                                    <option value="Software">Software Subscriptions</option>
                                    <option value="Travel">Travel & Meals</option>
                                    <option value="Rent & Office">Rent & Office</option>
                                    <option value="Equipment">Equipment</option>
                                    <option value="Marketing">Marketing</option>
                                    <option value="Operations">Operations</option>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                                    <span className="material-symbols-outlined text-[20px]">expand_more</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* GST Section */}
                    <div className="pt-6 border-t border-border-light dark:border-border-dark">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">receipt</span>
                                <span className="text-sm font-medium text-text-primary dark:text-white">GST Details</span>
                            </div>
                            <label className="inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" checked={gstEnabled} onChange={(e) => setGstEnabled(e.target.checked)} />
                                <div className="relative w-11 h-6 bg-slate-200 peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                            </label>
                        </div>
                        {gstEnabled && (
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-border-light dark:border-border-dark">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1">CGST</label>
                                        <input
                                            className="block w-full rounded-md border border-border-light dark:border-border-dark bg-surface-light dark:bg-slate-800 px-3 py-2 text-sm outline-none text-text-primary dark:text-white"
                                            placeholder="₹0.00"
                                            type="number"
                                            value={cgst}
                                            onChange={(e) => setCgst(e.target.value)}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1">SGST</label>
                                        <input
                                            className="block w-full rounded-md border border-border-light dark:border-border-dark bg-surface-light dark:bg-slate-800 px-3 py-2 text-sm outline-none text-text-primary dark:text-white"
                                            placeholder="₹0.00"
                                            type="number"
                                            value={sgst}
                                            onChange={(e) => setSgst(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border-light dark:border-border-dark bg-slate-50 dark:bg-slate-800/30 flex justify-end gap-3 rounded-b-xl">
                    <Link href="/expenses" className="py-2.5 px-6 rounded-lg border border-border-light dark:border-slate-600 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                        Cancel
                    </Link>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="py-2.5 px-6 rounded-lg bg-primary hover:bg-blue-600 text-white font-medium shadow-md shadow-primary/25 transition-all disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Save Expense"}
                    </button>
                </div>
            </div>
        </div>
    );
}
