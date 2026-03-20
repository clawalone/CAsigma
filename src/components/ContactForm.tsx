"use client";

import { useState } from "react";

export default function ContactForm() {
    const [form, setForm] = useState({ name: "", email: "", subject: "General Inquiry", message: "" });
    const [emailError, setEmailError] = useState("");
    const [formError, setFormError] = useState("");

    // Real-time Gmail validation
    function validateGmail(email: string) {
        if (!email) { setEmailError(""); return; }
        const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
        if (!gmailRegex.test(email)) {
            setEmailError("Please enter a valid Gmail address (e.g. name@gmail.com)");
        } else {
            setEmailError("");
        }
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setFormError("");

        // Validate all fields
        if (!form.name || !form.email || !form.message) {
            setFormError("Please fill in all fields.");
            return;
        }

        // Validate Gmail
        const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
        if (!gmailRegex.test(form.email)) {
            setEmailError("Please enter a valid Gmail address (e.g. name@gmail.com)");
            return;
        }

        // Build Gmail compose URL
        const to = "acadrio.query@gmail.com";
        const subject = encodeURIComponent(`[CAsigma] ${form.subject} — from ${form.name}`);
        const body = encodeURIComponent(
            `Hi CAsigma Team,\n\n${form.message}\n\n---\nName: ${form.name}\nEmail: ${form.email}\nSubject: ${form.subject}`
        );

        const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${to}&su=${subject}&body=${body}`;

        // Open Gmail compose in new tab
        window.open(gmailUrl, "_blank");
    }

    const inputClass =
        "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all placeholder:text-slate-400";

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label className="block text-sm font-medium mb-1.5">Full Name <span className="text-red-400">*</span></label>
                    <input
                        type="text"
                        placeholder="John Doe"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className={inputClass}
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1.5">Gmail Address <span className="text-red-400">*</span></label>
                    <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={form.email}
                        onChange={(e) => {
                            setForm({ ...form, email: e.target.value });
                            validateGmail(e.target.value);
                        }}
                        className={`${inputClass} ${emailError ? "!border-red-400 !ring-red-400/20 focus:!ring-red-400/30 focus:!border-red-400" : ""}`}
                        required
                    />
                    {emailError && (
                        <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">error</span>
                            {emailError}
                        </p>
                    )}
                    {form.email && !emailError && (
                        <p className="mt-1 text-xs text-emerald-400 flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">check_circle</span>
                            Valid Gmail address
                        </p>
                    )}
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium mb-1.5">Subject</label>
                <select
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className={inputClass}
                >
                    <option>General Inquiry</option>
                    <option>Request a Demo</option>
                    <option>Partnership</option>
                    <option>Technical Support</option>
                    <option>Billing Question</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium mb-1.5">Message <span className="text-red-400">*</span></label>
                <textarea
                    rows={5}
                    placeholder="Tell us how we can help..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className={`${inputClass} resize-none`}
                    required
                />
            </div>

            {/* Error message */}
            {formError && (
                <div className="flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
                    <span className="material-symbols-outlined text-[18px]">error</span>
                    {formError}
                </div>
            )}

            <div className="flex items-center gap-3">
                <button
                    type="submit"
                    disabled={!!emailError}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span className="material-symbols-outlined text-[18px]">mail</span>
                    Open in Gmail
                </button>
                <span className="text-xs text-slate-500">Opens Gmail compose with your message pre-filled</span>
            </div>
        </form>
    );
}
