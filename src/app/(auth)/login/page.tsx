"use client";

import Link from "next/link";
import React, { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const registered = searchParams.get("registered");
    const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const res = await signIn("credentials", {
                redirect: false,
                email: formData.email,
                password: formData.password,
                callbackUrl: callbackUrl,
            });

            if (res?.error) {
                setError("Invalid email or password");
            } else if (res?.ok) {
                router.push(callbackUrl);
                router.refresh();
            }
        } catch (err) {
            setError("Failed to connect to the server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="w-full md:w-3/5 p-8 lg:p-12 flex flex-col justify-center">
            <div className="mb-8 text-center md:text-left">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                    Welcome back
                </h1>
                <p className="text-slate-500 dark:text-slate-400">
                    Sign in to manage your MSME accounting securely.
                </p>
            </div>

            {registered && (
                <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-400 text-sm">
                    Account created successfully! Please sign in.
                </div>
            )}

            {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
                    {error}
                </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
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

                <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                            Password
                        </span>
                        <a href="#" className="text-sm font-medium text-primary hover:underline">
                            Forgot password?
                        </a>
                    </div>
                    <div className="relative">
                        <input
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-slate-900 dark:text-white placeholder-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                            placeholder="Enter your password"
                            type="password"
                        />
                    </div>
                </label>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    <span>{isLoading ? "Signing in..." : "Login"}</span>
                    {!isLoading && (
                        <span className="material-symbols-outlined text-[20px]">
                            arrow_forward
                        </span>
                    )}
                </button>
            </form>
        </div>
    );
}

export default function LoginPage() {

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
                        Don't have an account?
                    </span>
                    <Link
                        href="/signup"
                        className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                        Sign Up
                    </Link>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center p-4 sm:p-8 z-10">
                <div className="w-full max-w-[1000px] bg-white dark:bg-slate-900 rounded-xl shadow-xl overflow-hidden border border-border-light dark:border-border-dark flex flex-col md:flex-row">
                    {/* Left Column: Form */}
                    <Suspense fallback={<div className="w-full md:w-3/5 p-8 lg:p-12 flex items-center justify-center">Loading...</div>}>
                        <LoginForm />
                    </Suspense>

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
