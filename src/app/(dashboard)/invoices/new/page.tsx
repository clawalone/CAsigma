"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface LineItem {
    id: number;
    description: string;
    hsn: string;
    quantity: number;
    unitPrice: number;
    gstRate: number;
}

export default function NewInvoicePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [customerName, setCustomerName] = useState("");
    const [customerGst, setCustomerGst] = useState("");
    const [customerAddress, setCustomerAddress] = useState("");
    const [invoiceNumber, setInvoiceNumber] = useState("INV-00124");
    const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
    const [dueDate, setDueDate] = useState("");
    const [notes, setNotes] = useState("");

    const [items, setItems] = useState<LineItem[]>([
        { id: 1, description: "", hsn: "", quantity: 1, unitPrice: 0, gstRate: 18 },
    ]);

    const updateItem = (id: number, field: keyof LineItem, value: any) => {
        setItems(items.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
    };

    const addItem = () => {
        setItems([...items, { id: Date.now(), description: "", hsn: "", quantity: 1, unitPrice: 0, gstRate: 18 }]);
    };

    const removeItem = (id: number) => {
        if (items.length > 1) setItems(items.filter((i) => i.id !== id));
    };

    const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
    const gstAmount = items.reduce((sum, item) => sum + item.quantity * item.unitPrice * (item.gstRate / 100), 0);
    const total = subtotal + gstAmount;

    const fmt = (n: number) => new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2 }).format(n);

    const handleSubmit = async () => {
        if (!customerName || !invoiceNumber || items.every((i) => !i.description)) {
            setError("Please fill in customer name, invoice number, and at least one item.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/invoices", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customerName,
                    customerGst,
                    customerAddress,
                    invoiceNumber,
                    issueDate,
                    dueDate: dueDate || null,
                    items: items.filter((i) => i.description).map((i) => ({
                        description: i.description,
                        quantity: i.quantity,
                        unitPrice: i.unitPrice,
                        gstRate: i.gstRate,
                    })),
                }),
            });

            if (res.ok) {
                router.push("/invoices");
            } else {
                const data = await res.json();
                setError(data.message || "Failed to create invoice");
            }
        } catch {
            setError("Failed to connect to server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-7xl w-full">
            {/* Header */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-text-secondary dark:text-slate-400 mb-2">
                        <Link href="/invoices" className="hover:text-primary">Invoices</Link>
                        <span className="material-symbols-outlined text-[12px]">chevron_right</span>
                        <span className="text-text-primary dark:text-white font-medium">New Invoice</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-text-primary dark:text-white">Create New Invoice</h1>
                    <p className="mt-1 text-text-secondary dark:text-slate-400">Generate a GST-compliant invoice for your client.</p>
                </div>
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-lg border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark px-4 py-2 text-sm font-medium shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                >
                    <span className="material-symbols-outlined mr-2 text-[18px]">save</span>
                    {loading ? "Saving..." : "Save Draft"}
                </button>
            </div>

            {error && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Client Info */}
                    <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6 shadow-sm">
                        <h3 className="flex items-center gap-2 text-lg font-bold text-text-primary dark:text-white mb-6 pb-4 border-b border-border-light dark:border-border-dark">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <span className="material-symbols-outlined text-[16px]">person</span>
                            </span>
                            Client Information
                        </h3>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-text-secondary dark:text-slate-300">Client Name *</label>
                                <input
                                    className="block w-full rounded-lg border border-border-light dark:border-slate-700 bg-background-light dark:bg-slate-800 py-2.5 px-4 text-text-primary dark:text-white placeholder-text-secondary shadow-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all sm:text-sm"
                                    placeholder="Enter client name"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-text-secondary dark:text-slate-300">GSTIN</label>
                                <input
                                    className="block w-full rounded-lg border border-border-light dark:border-slate-700 bg-background-light dark:bg-slate-800 py-2.5 px-4 text-text-primary dark:text-white placeholder-text-secondary shadow-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all sm:text-sm uppercase"
                                    placeholder="ex. 29ABCDE1234F1Z5"
                                    value={customerGst}
                                    onChange={(e) => setCustomerGst(e.target.value)}
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="mb-1.5 block text-sm font-medium text-text-secondary dark:text-slate-300">Billing Address</label>
                                <textarea
                                    className="block w-full rounded-lg border border-border-light dark:border-slate-700 bg-background-light dark:bg-slate-800 py-2 px-4 text-text-primary dark:text-white placeholder-text-secondary shadow-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none sm:text-sm"
                                    placeholder="Enter complete billing address"
                                    rows={3}
                                    value={customerAddress}
                                    onChange={(e) => setCustomerAddress(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* Invoice Details */}
                        <div className="mt-8 pt-6 border-t border-border-light dark:border-border-dark">
                            <h3 className="flex items-center gap-2 text-lg font-bold text-text-primary dark:text-white mb-6">
                                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <span className="material-symbols-outlined text-[16px]">description</span>
                                </span>
                                Invoice Details
                            </h3>
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-text-secondary dark:text-slate-300">Invoice Number *</label>
                                    <input
                                        className="block w-full rounded-lg border border-border-light dark:border-slate-700 bg-background-light dark:bg-slate-800 py-2.5 px-4 sm:text-sm outline-none text-text-primary dark:text-white"
                                        value={invoiceNumber}
                                        onChange={(e) => setInvoiceNumber(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-text-secondary dark:text-slate-300">Invoice Date</label>
                                    <input
                                        className="block w-full rounded-lg border border-border-light dark:border-slate-700 bg-background-light dark:bg-slate-800 py-2.5 px-3 sm:text-sm outline-none text-text-primary dark:text-white"
                                        type="date"
                                        value={issueDate}
                                        onChange={(e) => setIssueDate(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-text-secondary dark:text-slate-300">Due Date</label>
                                    <input
                                        className="block w-full rounded-lg border border-border-light dark:border-slate-700 bg-background-light dark:bg-slate-800 py-2.5 px-3 sm:text-sm outline-none text-text-primary dark:text-white"
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Line Items */}
                    <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-text-primary dark:text-white">Items</h3>
                            <button onClick={addItem} className="text-sm font-medium text-primary flex items-center gap-1">
                                <span className="material-symbols-outlined text-[16px]">add</span> Add Item
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-slate-50 dark:bg-slate-800/50 text-text-secondary">
                                    <tr>
                                        <th className="px-4 py-3 font-medium w-[35%]">Description</th>
                                        <th className="px-4 py-3 font-medium w-[10%] text-right">Qty</th>
                                        <th className="px-4 py-3 font-medium w-[15%] text-right">Rate (₹)</th>
                                        <th className="px-4 py-3 font-medium w-[15%] text-right">GST %</th>
                                        <th className="px-4 py-3 font-medium w-[15%] text-right">Amount (₹)</th>
                                        <th className="px-2 py-3 w-[5%]"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-light dark:divide-slate-800">
                                    {items.map((item) => {
                                        const amount = item.quantity * item.unitPrice;
                                        return (
                                            <tr key={item.id} className="group">
                                                <td className="px-4 py-3">
                                                    <input
                                                        className="block w-full rounded-md border-0 bg-transparent py-1.5 text-text-primary dark:text-white ring-1 ring-inset ring-border-light dark:ring-slate-700 focus:ring-2 focus:ring-primary sm:text-sm px-2"
                                                        placeholder="Item name"
                                                        value={item.description}
                                                        onChange={(e) => updateItem(item.id, "description", e.target.value)}
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        className="block w-full rounded-md border-0 bg-transparent py-1.5 text-right ring-1 ring-inset ring-border-light dark:ring-slate-700 focus:ring-2 focus:ring-primary sm:text-sm px-2 text-text-primary dark:text-white"
                                                        type="number"
                                                        min={1}
                                                        value={item.quantity}
                                                        onChange={(e) => updateItem(item.id, "quantity", parseInt(e.target.value) || 1)}
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <input
                                                        className="block w-full rounded-md border-0 bg-transparent py-1.5 text-right ring-1 ring-inset ring-border-light dark:ring-slate-700 focus:ring-2 focus:ring-primary sm:text-sm px-2 text-text-primary dark:text-white"
                                                        type="number"
                                                        min={0}
                                                        value={item.unitPrice}
                                                        onChange={(e) => updateItem(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <select
                                                        className="block w-full rounded-md border-0 bg-transparent py-1.5 text-right ring-1 ring-inset ring-border-light dark:ring-slate-700 focus:ring-2 focus:ring-primary sm:text-sm text-text-primary dark:text-white"
                                                        value={item.gstRate}
                                                        onChange={(e) => updateItem(item.id, "gstRate", parseInt(e.target.value))}
                                                    >
                                                        <option value={18}>18%</option>
                                                        <option value={12}>12%</option>
                                                        <option value={5}>5%</option>
                                                        <option value={0}>0%</option>
                                                    </select>
                                                </td>
                                                <td className="px-4 py-4 text-right font-medium text-text-primary dark:text-white">₹ {fmt(amount)}</td>
                                                <td className="px-2 py-3 text-right">
                                                    <button
                                                        onClick={() => removeItem(item.id)}
                                                        className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <span className="material-symbols-outlined text-[20px]">delete</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <button
                            onClick={addItem}
                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-border-light dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-4 py-3 text-sm font-medium text-text-secondary hover:text-primary transition-colors"
                        >
                            <span className="material-symbols-outlined text-[20px]">add_circle</span>
                            Add New Line Item
                        </button>
                    </div>
                </div>

                {/* Right Column — Summary */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark p-6 shadow-sm sticky top-24">
                        <h3 className="text-lg font-bold text-text-primary dark:text-white mb-6 pb-4 border-b border-border-light dark:border-border-dark">Summary</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between text-text-secondary"><span>Subtotal</span><span className="font-medium text-text-primary dark:text-white">₹ {fmt(subtotal)}</span></div>
                            <div className="flex justify-between text-text-secondary"><span>CGST</span><span className="font-medium text-text-primary dark:text-white">₹ {fmt(gstAmount / 2)}</span></div>
                            <div className="flex justify-between text-text-secondary"><span>SGST</span><span className="font-medium text-text-primary dark:text-white">₹ {fmt(gstAmount / 2)}</span></div>
                        </div>
                        <div className="mt-6 pt-4 border-t border-border-light dark:border-border-dark flex justify-between items-end">
                            <div>
                                <p className="text-sm font-medium text-text-secondary">Total Amount</p>
                                <p className="text-xs text-text-secondary">Including all taxes</p>
                            </div>
                            <p className="text-2xl font-bold text-text-primary dark:text-white">₹ {fmt(total)}</p>
                        </div>
                        <div className="mt-8 space-y-3">
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-md hover:bg-primary/90 transition-all disabled:opacity-50"
                            >
                                <span className="material-symbols-outlined text-[20px]">send</span>
                                {loading ? "Creating..." : "Create Invoice"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
