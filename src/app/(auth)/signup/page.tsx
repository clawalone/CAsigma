"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        companyName: "",
        businessType: "",
        password: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name: formData.name,
                    email: formData.email,
                    companyName: formData.companyName,
                    password: formData.password,
                }),
            });

            if (res.ok) {
                router.push("/login?registered=true&callbackUrl=/onboarding");
            } else {
                const data = await res.json();
                setError(data.message || "Something went wrong.");
            }
        } catch (err) {
            setError("Failed to connect to the server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen flex flex-col bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 overflow-x-hidden">
            {/* Header */}
            <header className="w-full border-b border-border-light dark:border-border-dark bg-white dark:bg-slate-900 px-6 py-4 flex items-center justify-between z-10">
                <div className="flex items-center gap-3">
                    <div className="size-8 text-primary">
                        <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                            <path d="M24 4C25.7818 14.2173 33.7827 22.2182 44 24C33.7827 25.7818 25.7818 33.7827 24 44C22.2182 33.7827 14.2173 25.7818 4 24C14.2173 22.2182 22.2182 14.2173 24 4Z"></path>
                        </svg>
                    </div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        CAsigma
                    </h2>
                </div>
                <div className="flex items-center gap-4">
                    <span className="hidden sm:inline text-sm text-slate-500 dark:text-slate-400">
                        Already have an account?
                    </span>
                    <Link
                        href="/login"
                        className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                        Login
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4 sm:p-8 z-10">
                <div className="w-full max-w-[1000px] bg-white dark:bg-slate-900 rounded-xl shadow-xl overflow-hidden border border-border-light dark:border-border-dark flex flex-col md:flex-row">
                    {/* Left Column: Form */}
                    <div className="w-full md:w-3/5 p-8 lg:p-12 flex flex-col justify-center">
                        <div className="mb-8 text-center md:text-left">
                            <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                                Create your account
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400">
                                Join thousands of Indian MSMEs simplifying compliance.
                            </p>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                                {error}
                            </div>
                        )}

                        <form className="space-y-5" onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <label className="flex flex-col gap-1.5">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Full Name
                                    </span>
                                    <input
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                        placeholder="Rajesh Kumar"
                                        type="text"
                                    />
                                </label>
                                <label className="flex flex-col gap-1.5">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Email Address
                                    </span>
                                    <input
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                        placeholder="name@company.com"
                                        type="email"
                                    />
                                </label>
                            </div>
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Company Name
                                </span>
                                <div className="relative">
                                    <span className="material-symbols-outlined absolute left-3 top-3 text-slate-400 text-[20px]">
                                        apartment
                                    </span>
                                    <input
                                        name="companyName"
                                        value={formData.companyName}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                        placeholder="Acme Traders Pvt Ltd"
                                        type="text"
                                    />
                                </div>
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Business Type
                                </span>
                                <div className="relative">
                                    <select
                                        name="businessType"
                                        value={formData.businessType}
                                        onChange={handleChange}
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none appearance-none transition-all cursor-pointer"
                                    >
                                        <option disabled value="">
                                            Select business type
                                        </option>
                                        <option value="sole">Sole Proprietorship</option>
                                        <option value="llp">LLP (Limited Liability Partnership)</option>
                                        <option value="pvt">Private Limited Company</option>
                                        <option value="other">Other</option>
                                    </select>
                                    <span className="material-symbols-outlined absolute right-3 top-3 text-slate-400 pointer-events-none text-[20px]">
                                        expand_more
                                    </span>
                                </div>
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Password
                                </span>
                                <div className="relative">
                                    <input
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        minLength={8}
                                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                                        placeholder="Create a strong password"
                                        type="password"
                                    />
                                </div>
                                <p className="text-xs text-slate-500">
                                    Must be at least 8 characters
                                </p>
                            </label>
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-primary hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                <span>{isLoading ? "Creating..." : "Create Account"}</span>
                                {!isLoading && (
                                    <span className="material-symbols-outlined text-[20px]">
                                        arrow_forward
                                    </span>
                                )}
                            </button>
                            <p className="text-xs text-center text-slate-500 mt-4">
                                By clicking "Create Account", you agree to our{" "}
                                <a className="text-primary hover:underline" href="#">
                                    Terms of Service
                                </a>{" "}
                                and{" "}
                                <a className="text-primary hover:underline" href="#">
                                    Privacy Policy
                                </a>
                                .
                            </p>
                        </form>
                    </div>

                    {/* Right Column: Visuals & Trust */}
                    <div className="hidden md:flex w-2/5 bg-slate-50 dark:bg-slate-800 flex-col relative overflow-hidden border-l border-border-light dark:border-border-dark">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/20"></div>
                        <div className="relative z-10 flex flex-col h-full p-8 lg:p-12 justify-between">
                            <div className="space-y-6">
                                <div className="bg-white dark:bg-slate-700 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-600 max-w-[280px]">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full flex items-center justify-center">
                                            <span className="material-symbols-outlined text-green-600 dark:text-green-400 text-xl">
                                                check_circle
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                                                GST Filed Successfully
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                Just now
                                            </p>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-600 h-1.5 rounded-full mt-2 overflow-hidden shadow-inner">
                                        <div className="bg-green-500 h-full w-full rounded-full"></div>
                                    </div>
                                </div>
                                <div className="bg-white dark:bg-slate-700 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-600 max-w-[280px] ml-auto translate-x-2">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-full flex items-center justify-center">
                                            <span className="material-symbols-outlined text-primary text-xl">
                                                analytics
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                                                Cashflow Optimized
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                AI Insights Active
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-auto">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                                    Trusted by 50,000+ MSMEs
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                                    Simplify your accounting, tax, and compliance with India's most
                                    advanced AI platform.
                                </p>
                                <div className="flex items-center gap-4">
                                    <div className="flex -space-x-3">
                                        <img
                                            className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-700 object-cover shadow-sm bg-slate-100"
                                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                                            alt=""
                                        />
                                        <img
                                            className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-700 object-cover shadow-sm bg-slate-100"
                                            src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=150&q=80"
                                            alt=""
                                        />
                                        <img
                                            className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-700 object-cover shadow-sm bg-slate-100"
                                            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
                                            alt=""
                                        />
                                        <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-600 border-2 border-white dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 shadow-sm z-10">
                                            +5k
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="py-6 text-center text-slate-500 dark:text-slate-400 text-sm z-10">
                © {new Date().getFullYear()} CAsigma India. All rights reserved.
            </footer>
        </div>
    );
}
