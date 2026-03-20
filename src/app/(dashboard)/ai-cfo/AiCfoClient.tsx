"use client";

import React, { useState, useRef, useEffect } from "react";

interface Message {
    role: "user" | "assistant";
    content: string;
}

interface AiCfoClientProps {
    initialMetrics: any;
}

export default function AiCfoClient({ initialMetrics }: AiCfoClientProps) {
    const [chatMessage, setChatMessage] = useState("");
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content:
                "Good morning! I'm your AI CFO assistant. I have access to your company's financial data including invoices, expenses, and GST information. Ask me anything about your finances, tax optimization, or business strategy! 📊",
        },
    ]);
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [metrics] = useState<any>(initialMetrics);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async (text?: string) => {
        const msg = text || chatMessage.trim();
        if (!msg || isLoading) return;

        const userMsg: Message = { role: "user", content: msg };
        const newMessages = [...messages, userMsg];
        setMessages(newMessages);
        setChatMessage("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/ai-cfo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
                }),
            });
            const data = await res.json();
            setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
        } catch {
            setMessages((prev) => [
                ...prev,
                { role: "assistant", content: "Sorry, I couldn't connect. Please try again." },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    // Financial Health Calculations
    let runwayDays = 0;
    let riskScore = 0;
    let netMargin = 0;
    let cashFlowProj = 0;

    if (metrics) {
        const { totalRevenue, totalPaid, totalExpenses, invoiceCount, overdueInvoices, netProfit } = metrics;
        const avgDailyExpense = totalExpenses / 30 > 0 ? totalExpenses / 30 : 1;
        const currentCash = totalPaid - totalExpenses > 0 ? totalPaid - totalExpenses : 0;
        runwayDays = Math.round(currentCash / avgDailyExpense);

        riskScore = invoiceCount > 0 ? Math.round((overdueInvoices / invoiceCount) * 100) : 0;
        netMargin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;
        cashFlowProj = netProfit * 3;
    }

    // Dynamic Chart Calculations
    let chartLines = { path: "M0 35 Q 15 35, 25 25 T 50 20 T 75 10 T 100 5", fill: "M0 35 Q 15 35, 25 25 T 50 20 T 75 10 T 100 5 L 100 40 L 0 40 Z", stroke: "#3b82f6" };
    let dateLabels = ["Jun 1", "Jun 15", "Jul 1", "Jul 15", "Aug 1"];

    if (metrics) {
        // Date labels (Today -> +90 days)
        dateLabels = Array.from({ length: 5 }).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() + Math.round(i * 22.5));
            return d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
        });

        // Generate Catmull/Bezier SVG curve
        chartLines.stroke = cashFlowProj >= 0 ? "#10b981" : "#ef4444"; // emerald (growth) or red (burn)

        const currentCash = (metrics.totalPaid || 0) - (metrics.totalExpenses || 0);
        const vals = [
            currentCash,
            currentCash + (cashFlowProj * 0.25),
            currentCash + (cashFlowProj * 0.50),
            currentCash + (cashFlowProj * 0.75),
            currentCash + cashFlowProj
        ];

        const minVal = Math.min(...vals, 0);
        const maxVal = Math.max(...vals, currentCash > 0 ? currentCash : 1);
        const range = (maxVal - minVal) || 1;

        const pts = vals.map((v, i) => ({
            x: i * 25,
            y: 35 - ((v - minVal) / range) * 30 // scale to SVG 5-35 Y range, inverted as SVG 0 is top
        }));

        let dLine = `M ${pts[0].x} ${pts[0].y}`;
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i];
            const p1 = pts[i + 1];
            dLine += ` C ${p0.x + 12.5} ${p0.y}, ${p1.x - 12.5} ${p1.y}, ${p1.x} ${p1.y}`;
        }
        chartLines.path = dLine;
        chartLines.fill = `${dLine} L 100 40 L 0 40 Z`;
    }

    const fmt = (n: number) => new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1, notation: "compact", compactDisplay: "short" }).format(n);

    return (
        <div className="flex-1 w-full max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6">
            {/* Left Column: Metrics & Charts */}
            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2 mb-2">
                    <div className="flex items-center gap-2 text-primary text-sm font-medium uppercase tracking-wider">
                        <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                        <span>AI Intelligence</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black text-text-primary dark:text-white tracking-tight">
                        Financial Health
                    </h1>
                    <p className="text-text-secondary dark:text-slate-400 text-base max-w-2xl">
                        Real-time predictive analysis for your Indian MSME. Your risk score is
                        optimized for the current fiscal quarter.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <MetricCard
                        title="Cash Runway"
                        icon="trending_down"
                        iconColor={runwayDays > 30 ? "text-emerald-400" : "text-red-400"}
                        iconBg={runwayDays > 30 ? "bg-emerald-500/10" : "bg-red-500/10"}
                        value={metrics ? `${runwayDays} Days` : "—"}
                        subLabel="Based on avg daily burn"
                        subColor={runwayDays > 30 ? "text-emerald-400" : "text-red-400"}
                        progressVal={`${Math.min(runwayDays, 100)}%`}
                        progressGradient={runwayDays > 30 ? "from-emerald-500 to-emerald-400" : "from-orange-500 to-red-500"}
                        bgTrack="bg-slate-200 dark:bg-slate-700"
                    />
                    <MetricCard
                        title="Risk Score"
                        icon="shield"
                        iconColor={riskScore < 20 ? "text-emerald-400" : "text-orange-400"}
                        iconBg={riskScore < 20 ? "bg-emerald-500/10" : "bg-orange-500/10"}
                        value={metrics ? `${riskScore <= 20 ? "Low" : riskScore <= 50 ? "Medium" : "High"} (${riskScore}/100)` : "—"}
                        subLabel="Based on overdue invoices"
                        subColor={riskScore < 20 ? "text-emerald-400" : "text-orange-400"}
                        progressVal={`${riskScore}%`}
                        progressGradient={riskScore < 20 ? "from-emerald-500 to-emerald-400" : "from-orange-500 to-red-500"}
                        bgTrack="bg-slate-200 dark:bg-slate-700"
                    />
                    <MetricCard
                        title="Net Margin"
                        icon="show_chart"
                        iconColor={netMargin > 10 ? "text-blue-400" : "text-text-secondary"}
                        iconBg={netMargin > 10 ? "bg-blue-500/10" : "bg-slate-500/10"}
                        value={metrics ? `${netMargin}%` : "—"}
                        subLabel="Profitability margin"
                        subColor="text-text-secondary dark:text-slate-400"
                        progressVal={`${Math.min(Math.max(netMargin, 0), 100)}%`}
                        progressGradient="from-primary to-blue-400"
                        bgTrack="bg-slate-200 dark:bg-slate-700"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
                    {/* Cash Flow Chart */}
                    <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 flex flex-col shadow-sm">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-text-primary dark:text-white font-semibold text-lg">Cash Flow Projection</h3>
                                <p className="text-text-secondary dark:text-slate-400 text-sm">Next 3 Months Forecast</p>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-bold text-text-primary dark:text-white">₹{metrics ? fmt(cashFlowProj) : "—"}</div>
                                <div className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">projected 3m inflow</div>
                            </div>
                        </div>
                        <div className="flex-1 flex flex-col justify-end gap-2 min-h-[180px]">
                            <div className="relative h-32 w-full">
                                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 100 40" style={{ filter: "drop-shadow(0px 8px 12px rgba(0,0,0,0.05))" }}>
                                    <defs>
                                        <linearGradient id="chartGradient" x1="0" x2="0" y1="0" y2="1">
                                            <stop offset="0%" stopColor={chartLines.stroke} stopOpacity="0.3"></stop>
                                            <stop offset="100%" stopColor={chartLines.stroke} stopOpacity="0"></stop>
                                        </linearGradient>
                                    </defs>
                                    <path d={chartLines.fill} fill="url(#chartGradient)"></path>
                                    <path d={chartLines.path} fill="none" stroke={chartLines.stroke} strokeLinecap="round" strokeWidth="2"></path>
                                </svg>
                            </div>
                            <div className="flex justify-between text-xs text-text-secondary dark:text-slate-400 font-medium pt-2 border-t border-border-light dark:border-border-dark mt-2">
                                {dateLabels.map((date, idx) => <span key={idx}>{date}</span>)}
                            </div>
                        </div>
                    </div>

                    {/* Margin Breakdown */}
                    <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-6 flex flex-col shadow-sm">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-text-primary dark:text-white font-semibold text-lg">Margin Breakdown</h3>
                                <p className="text-text-secondary dark:text-slate-400 text-sm">Where your money goes</p>
                            </div>
                            <button className="text-primary hover:text-text-primary dark:hover:text-white transition-colors">
                                <span className="material-symbols-outlined text-[20px]">more_horiz</span>
                            </button>
                        </div>
                        <div className="flex-1 flex flex-col justify-center gap-5">
                            <MarginBar label="COGS" val="45%" color="bg-indigo-500" />
                            <MarginBar label="Marketing" val="25%" color="bg-purple-500" />
                            <MarginBar label="Operations" val="18%" color="bg-pink-500" />
                            <MarginBar label="Tax" val="12%" color="bg-orange-500" />
                        </div>
                    </div>
                </div>

                {/* Regional Section */}
                <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark p-0 overflow-hidden relative min-h-[200px] flex flex-col md:flex-row shadow-sm">
                    <div className="w-full md:w-1/2 bg-slate-50 dark:bg-slate-800/50 p-6 flex flex-col justify-center gap-2 z-10">
                        <h3 className="text-text-primary dark:text-white font-bold text-lg">Pan-India Operations</h3>
                        <p className="text-text-secondary dark:text-slate-400 text-sm">Revenue distribution across your top 3 active states.</p>
                        <div className="mt-2 flex flex-col gap-2 border-t border-border-light dark:border-border-dark pt-3">
                            <div className="flex justify-between text-sm"><span className="text-text-secondary dark:text-slate-400">Maharashtra</span><span className="text-text-primary dark:text-white font-medium">42%</span></div>
                            <div className="flex justify-between text-sm"><span className="text-text-secondary dark:text-slate-400">Karnataka</span><span className="text-text-primary dark:text-white font-medium">31%</span></div>
                            <div className="flex justify-between text-sm"><span className="text-text-secondary dark:text-slate-400">Delhi NCR</span><span className="text-text-primary dark:text-white font-medium">15%</span></div>
                        </div>
                    </div>
                    <div className="absolute inset-0 md:static md:w-1/2 h-full opacity-10 dark:opacity-50 pointer-events-none">
                        <div className="w-full h-full bg-slate-200 dark:bg-slate-700"></div>
                    </div>
                </div>
            </div>

            {/* Right Column: AI Chat Interface */}
            <div className="flex flex-col h-[calc(100vh-140px)] min-h-[600px] bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden shadow-2xl shadow-blue-500/5 dark:shadow-black/20">
                {/* Chat Header */}
                <div className="p-5 border-b border-border-light dark:border-border-dark bg-slate-50 dark:bg-slate-800/30 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="size-10 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary/30">AI</div>
                            <div className="absolute -bottom-0.5 -right-0.5 size-3 bg-emerald-500 rounded-full border-2 border-surface-light dark:border-surface-dark"></div>
                        </div>
                        <div>
                            <h3 className="font-bold text-text-primary dark:text-white text-base">CFO Assistant</h3>
                            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                                <span className="inline-block size-1.5 bg-emerald-500 dark:bg-emerald-400 rounded-full animate-pulse"></span>
                                {isLoading ? "Thinking..." : "Online & Analyzing"}
                            </p>
                        </div>
                    </div>
                    <button className="text-text-secondary hover:text-text-primary dark:hover:text-white transition-colors">
                        <span className="material-symbols-outlined text-[20px]">more_vert</span>
                    </button>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-5 space-y-6">
                    {messages.map((msg, i) =>
                        msg.role === "assistant" ? (
                            <div key={i} className="flex gap-4 max-w-[90%]">
                                <div className="size-8 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex-shrink-0 flex items-center justify-center text-xs text-white font-bold mt-1">AI</div>
                                <div className="space-y-2">
                                    <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl rounded-tl-none border border-border-light dark:border-border-dark text-sm text-text-primary dark:text-slate-200 leading-relaxed shadow-sm whitespace-pre-wrap">
                                        {msg.content}
                                    </div>
                                    {i === 0 && (
                                        <div className="flex flex-wrap gap-2 pt-1">
                                            <SuggestionChip label="How can I reduce tax?" onClick={() => sendMessage("How can I reduce tax?")} />
                                            <SuggestionChip label="What's my GST liability?" onClick={() => sendMessage("What's my GST liability?")} />
                                            <SuggestionChip label="Forecast next month" onClick={() => sendMessage("Forecast next month's cash flow")} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div key={i} className="flex flex-row-reverse gap-4 max-w-[90%] ml-auto">
                                <div className="size-8 rounded-full bg-slate-200 dark:bg-slate-700 flex-shrink-0 overflow-hidden mt-1 border border-border-light dark:border-border-dark flex items-center justify-center font-bold text-xs text-slate-500">ME</div>
                                <div className="bg-primary text-white p-4 rounded-2xl rounded-tr-none text-sm leading-relaxed shadow-lg shadow-primary/20">
                                    {msg.content}
                                </div>
                            </div>
                        )
                    )}
                    {isLoading && (
                        <div className="flex gap-4 max-w-[90%]">
                            <div className="size-8 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex-shrink-0 flex items-center justify-center text-xs text-white font-bold mt-1">AI</div>
                            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl rounded-tl-none border border-border-light dark:border-border-dark shadow-sm">
                                <div className="flex gap-1.5">
                                    <div className="size-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                                    <div className="size-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                                    <div className="size-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Chat Input */}
                <div className="p-4 bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark">
                    <form
                        onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                        className="relative flex items-end gap-2 bg-slate-50 dark:bg-slate-800/50 border border-border-light dark:border-border-dark rounded-xl p-2 focus-within:ring-1 focus-within:ring-primary focus-within:border-primary transition-all shadow-inner"
                    >
                        <button type="button" className="p-2 text-text-secondary hover:text-text-primary dark:hover:text-white transition-colors rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 self-end">
                            <span className="material-symbols-outlined text-[20px]">add_circle</span>
                        </button>
                        <textarea
                            className="w-full bg-transparent border-none text-text-primary dark:text-white placeholder-text-secondary dark:placeholder-slate-400 text-sm focus:ring-0 py-3 max-h-32 resize-none outline-none"
                            placeholder="Ask your AI CFO anything..."
                            rows={1}
                            value={chatMessage}
                            onChange={(e) => setChatMessage(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    sendMessage();
                                }
                            }}
                        ></textarea>
                        <div className="flex items-center gap-1 self-end pb-1 pr-1">
                            <button type="button" className="p-2 text-text-secondary hover:text-text-primary dark:hover:text-white transition-colors rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700">
                                <span className="material-symbols-outlined text-[20px]">mic</span>
                            </button>
                            <button type="submit" disabled={!chatMessage.trim() || isLoading} className="p-2 bg-primary hover:bg-blue-600 text-white rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
                                <span className="material-symbols-outlined text-[20px]">send</span>
                            </button>
                        </div>
                    </form>
                    <div className="text-center mt-2">
                        <p className="text-[10px] text-text-secondary dark:text-slate-500">AI predictions may vary. Verify with your chartered accountant.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ title, icon, iconColor, iconBg, value, subLabel, subColor, progressVal, progressGradient, bgTrack }: any) {
    return (
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 border border-border-light dark:border-border-dark flex flex-col justify-between hover:border-primary/50 transition-colors group shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <span className="text-text-secondary dark:text-slate-400 text-sm font-medium">{title}</span>
                <div className={`${iconBg} ${iconColor} p-1.5 rounded-lg`}>
                    <span className="material-symbols-outlined text-[20px]">{icon}</span>
                </div>
            </div>
            <div>
                <div className="text-2xl font-bold text-text-primary dark:text-white mb-1 group-hover:text-primary transition-colors">{value}</div>
                <div className={`text-xs ${subColor} font-medium flex items-center gap-1`}>{subLabel}</div>
            </div>
            <div className={`w-full ${bgTrack} h-1.5 rounded-full mt-4 overflow-hidden`}>
                <div className={`bg-gradient-to-r ${progressGradient} h-1.5 rounded-full`} style={{ width: progressVal }}></div>
            </div>
        </div>
    );
}

function MarginBar({ label, val, color }: any) {
    return (
        <div className="flex items-center gap-3">
            <div className="w-24 text-sm text-text-secondary dark:text-slate-400 font-medium whitespace-nowrap overflow-hidden text-ellipsis px-1">{label}</div>
            <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full`} style={{ width: val }}></div>
            </div>
            <div className="w-12 text-right text-sm font-bold text-text-primary dark:text-white pr-1">{val}</div>
        </div>
    );
}

function SuggestionChip({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <button onClick={onClick} className="text-xs bg-surface-light dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-border-light dark:border-border-dark text-primary dark:text-primary hover:text-text-primary dark:hover:text-white px-3 py-1.5 rounded-full transition-colors shadow-sm">
            {label}
        </button>
    );
}
