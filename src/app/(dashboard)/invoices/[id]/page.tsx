"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function InvoicePrintPage() {
    const params = useParams();
    const router = useRouter();
    const [invoice, setInvoice] = useState<any>(null);
    const [company, setCompany] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [currentUserRole, setCurrentUserRole] = useState("VIEWER");

    useEffect(() => {
        Promise.all([
            fetch(`/api/invoices/${params.id}`).then((r) => r.json()),
            fetch("/api/settings").then((r) => r.json()),
        ])
            .then(([invData, settingsData]) => {
                setInvoice(invData.invoice);
                setCompany(settingsData.company);
                setCurrentUserRole(invData.currentUserRole || "VIEWER");
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [params.id]);

    if (loading) return <div className="p-12 text-center animate-pulse">Loading Invoice...</div>;
    if (!invoice) return <div className="p-12 text-center text-red-500">Invoice not found.</div>;

    const fmt = (n: number) => new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2 }).format(n || 0);
    const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

    return (
        <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 shadow-xl rounded-xl overflow-hidden print:shadow-none print:rounded-none">
            {/* Header Actions (hidden when printing) */}
            <div className="bg-slate-50 dark:bg-slate-800 p-4 border-b border-border-light dark:border-border-dark flex justify-between items-center print:hidden">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span> Back
                </button>
                <div className="flex items-center gap-3">
                    {currentUserRole !== "VIEWER" && (
                        <div className="relative group">
                            <select
                                disabled={updating}
                                value={invoice.status || "DRAFT"}
                                onChange={async (e) => {
                                    setUpdating(true);
                                    try {
                                        const res = await fetch(`/api/invoices/${invoice.id}`, {
                                            method: "PUT",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ status: e.target.value }),
                                        });
                                        if (res.ok) {
                                            setInvoice({ ...invoice, status: e.target.value });
                                        }
                                    } catch (err) {
                                        console.error(err);
                                    } finally {
                                        setUpdating(false);
                                    }
                                }}
                                className={`text-sm font-semibold rounded-lg px-3 py-2 outline-none cursor-pointer appearance-none pr-8 border border-border-light dark:border-border-dark bg-white dark:bg-slate-800 disabled:opacity-50
                                    ${invoice.status === "PAID" ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" : ""}
                                    ${invoice.status === "OVERDUE" ? "text-red-600 bg-red-50 dark:bg-red-900/20" : ""}
                                `}
                            >
                                <option value="DRAFT">Draft</option>
                                <option value="SENT">Sent</option>
                                <option value="PAID">Paid</option>
                                <option value="OVERDUE">Overdue</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                            <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[18px] pointer-events-none text-slate-500">expand_more</span>
                        </div>
                    )}
                    <button onClick={() => window.print()} className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-bold shadow-md hover:bg-blue-600 transition-colors">
                        <span className="material-symbols-outlined text-[20px]">print</span> Print / Save PDF
                    </button>
                </div>
            </div>

            {/* Print Document A4 style */}
            <div className="bg-white text-slate-900 print:p-0 relative">
                {/* Accent Header */}
                <div className="absolute top-0 left-0 right-0 h-3 bg-primary print:bg-primary" style={{ WebkitPrintColorAdjust: 'exact', colorAdjust: 'exact' }}></div>

                <div className="p-6 md:p-8 pt-8 md:pt-10">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-6 gap-4">
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 mb-1 whitespace-pre-wrap">{company?.name || "Company Name"}</h1>
                            {company?.gstNumber && <p className="text-slate-500 text-xs font-medium">GSTIN: {company.gstNumber}</p>}
                        </div>
                        <div className="md:text-right">
                            <h2 className="text-3xl font-black text-slate-200 uppercase tracking-widest mb-1">Invoice</h2>
                            <p className="text-sm font-bold text-slate-900">#{invoice.invoiceNumber}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Billed To</p>
                            <h3 className="text-base font-bold text-slate-900 mb-0.5">{invoice.customer?.name}</h3>
                            {invoice.customer?.gstNumber && (
                                <p className="text-xs text-slate-500">GSTIN: {invoice.customer.gstNumber}</p>
                            )}
                        </div>
                        <div className="md:text-right space-y-2 text-sm">
                            <div className="flex md:justify-end gap-8">
                                <span className="font-medium text-slate-500">Issue Date</span>
                                <span className="font-bold text-slate-900 w-28">{fmtDate(invoice.issueDate)}</span>
                            </div>
                            {invoice.dueDate && (
                                <div className="flex md:justify-end gap-8">
                                    <span className="font-medium text-slate-500">Due Date</span>
                                    <span className="font-bold text-slate-900 w-28">{fmtDate(invoice.dueDate)}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="overflow-hidden border border-slate-200 rounded-lg mb-6">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200" style={{ WebkitPrintColorAdjust: 'exact', colorAdjust: 'exact' }}>
                                    <th className="py-2 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Description</th>
                                    <th className="py-2 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right w-20">Qty</th>
                                    <th className="py-2 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right w-32">Rate</th>
                                    <th className="py-2 px-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right w-32">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {invoice.items?.map((item: any) => (
                                    <tr key={item.id}>
                                        <td className="py-2 px-4 text-sm text-slate-900 font-medium">{item.description}</td>
                                        <td className="py-2 px-4 text-sm text-slate-600 text-right">{item.quantity}</td>
                                        <td className="py-2 px-4 text-sm text-slate-600 text-right">₹ {fmt(item.unitPrice)}</td>
                                        <td className="py-2 px-4 text-sm text-slate-900 text-right font-bold">₹ {fmt(item.amount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-end mb-6">
                        <div className="w-72 space-y-2">
                            <div className="flex justify-between text-sm text-slate-600 px-3">
                                <span>Subtotal</span>
                                <span className="font-semibold text-slate-900">₹ {fmt(invoice.subtotal)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-slate-600 px-3">
                                <span>GST (18%)</span>
                                <span className="font-semibold text-slate-900">₹ {fmt(invoice.gstAmount)}</span>
                            </div>
                            <div className="flex justify-between items-center bg-slate-50 p-3 rounded-lg mt-1" style={{ WebkitPrintColorAdjust: 'exact', colorAdjust: 'exact' }}>
                                <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">Total Due</span>
                                <span className="text-lg font-black text-primary">₹ {fmt(invoice.total)}</span>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Bottom Professional Details */}
                <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-12 gap-8 px-6 md:px-8 pb-8">
                    <div className="md:col-span-8 space-y-4">
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Payment Details</p>
                                <div className="bg-slate-50 p-2.5 rounded-lg space-y-1" style={{ WebkitPrintColorAdjust: 'exact', colorAdjust: 'exact' }}>
                                    <div className="flex gap-2 p-0 m-0">
                                        <span className="w-20 text-[11px] font-medium text-slate-500">Bank</span>
                                        <span className="text-[11px] font-bold text-slate-900">{company?.bankName || "HDFC Bank Ltd."}</span>
                                    </div>
                                    <div className="flex gap-2 p-0 m-0">
                                        <span className="w-20 text-[11px] font-medium text-slate-500">Account No.</span>
                                        <span className="text-[11px] font-bold text-slate-900">{company?.bankAccountNo || "50200012345678"}</span>
                                    </div>
                                    <div className="flex gap-2 p-0 m-0">
                                        <span className="w-20 text-[11px] font-medium text-slate-500">IFSC Code</span>
                                        <span className="text-[11px] font-bold text-slate-900">{company?.bankIfsc || "HDFC0001234"}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Terms & Conditions</p>
                                <ul className="text-[11px] text-slate-600 space-y-0.5 list-disc list-inside">
                                    <li>Please pay within 15 days from the date of invoice.</li>
                                    <li>Late payment is subject to 1.5% interest per month.</li>
                                    <li>All disputes are subject to local jurisdiction only.</li>
                                    {invoice.notes && <li className="font-medium text-slate-800 mt-1 list-none">{invoice.notes}</li>}
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-4 flex flex-col justify-end items-end pt-4 md:pt-0">
                        <div className="w-48 text-center">
                            <div className="h-12 border-b-2 border-slate-300 mb-2 relative">
                                {/* Placeholder for actual signature image if added later */}
                                <span className="absolute bottom-1 left-0 right-0 text-slate-300 italic text-lg font-serif">Digitally Signed</span>
                            </div>
                            <p className="text-xs font-bold text-slate-900">Authorized Signatory</p>
                            <p className="text-[10px] text-slate-500">For {company?.name}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
