import Link from "next/link";
import React from "react";
import ContactForm from "@/components/ContactForm";
import ScrollReveal from "@/components/ScrollReveal";
import ParticleGrid from "@/components/ParticleGrid";
import AnimatedCounter from "@/components/AnimatedCounter";
import GlowCard from "@/components/GlowCard";
import TextShimmer from "@/components/TextShimmer";

/* ─── tiny helper components ─── */
const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-4 py-2 text-xs font-semibold text-blue-400 ring-1 ring-inset ring-blue-500/25 backdrop-blur-sm animate-pulse-glow">
    {children}
  </span>
);

const StatCard = ({ value, label, prefix, suffix }: { value: number; label: string; prefix?: string; suffix?: string }) => (
  <div className="group flex flex-col items-center gap-1 rounded-2xl bg-white/[0.03] px-6 py-8 ring-1 ring-white/5 backdrop-blur-sm neon-border-hover transition-all duration-500 hover:bg-white/[0.06]">
    <span className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl neon-blue">
      <AnimatedCounter end={value} prefix={prefix} suffix={suffix} />
    </span>
    <span className="text-sm text-slate-400">{label}</span>
  </div>
);

const FeatureCard = ({ icon, title, desc, gradient }: { icon: string; title: string; desc: string; gradient: string }) => (
  <GlowCard className="ring-1 ring-border-light dark:ring-border-dark bg-surface-light dark:bg-surface-dark">
    <div className="group card-hover relative flex flex-col gap-4 rounded-2xl p-6 neon-border-hover transition-all duration-500">
      <div className={`flex size-12 items-center justify-center rounded-xl ${gradient} shadow-lg shadow-${gradient.includes('blue') ? 'blue' : gradient.includes('purple') ? 'purple' : gradient.includes('emerald') ? 'emerald' : gradient.includes('orange') ? 'orange' : gradient.includes('rose') ? 'rose' : 'indigo'}-500/20 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3`}>
        <span className="material-symbols-outlined text-white text-[22px]">{icon}</span>
      </div>
      <h3 className="text-lg font-bold text-text-primary dark:text-white">{title}</h3>
      <p className="text-sm leading-relaxed text-text-secondary dark:text-slate-400">{desc}</p>
    </div>
  </GlowCard>
);

const StepCard = ({ num, title, desc }: { num: string; title: string; desc: string }) => (
  <div className="flex flex-col items-center text-center gap-4 group">
    <div className="flex size-14 items-center justify-center rounded-full bg-primary text-white text-xl font-bold shadow-lg shadow-primary/30 animate-pulse-glow transition-transform duration-500 group-hover:scale-110">{num}</div>
    <h3 className="text-lg font-bold text-text-primary dark:text-white">{title}</h3>
    <p className="max-w-xs text-sm text-text-secondary dark:text-slate-400">{desc}</p>
  </div>
);

const TestimonialCard = ({ quote, name, role, stars }: { quote: string; name: string; role: string; stars: number }) => (
  <div className="card-hover flex flex-col gap-4 rounded-2xl bg-surface-light dark:bg-surface-dark p-6 shadow-sm ring-1 ring-border-light dark:ring-border-dark neon-border-hover transition-all duration-500">
    <div className="flex gap-0.5">{Array.from({ length: stars }).map((_, i) => <span key={i} className="material-symbols-outlined text-amber-400 text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>)}</div>
    <p className="text-sm leading-relaxed text-text-secondary dark:text-slate-300 italic">&ldquo;{quote}&rdquo;</p>
    <div className="mt-auto flex items-center gap-3">
      <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-sm">{name[0]}</div>
      <div>
        <p className="text-sm font-semibold text-text-primary dark:text-white">{name}</p>
        <p className="text-xs text-text-secondary dark:text-slate-500">{role}</p>
      </div>
    </div>
  </div>
);

const FAQItem = ({ q, a }: { q: string; a: string }) => (
  <details className="group rounded-xl bg-surface-light dark:bg-surface-dark ring-1 ring-border-light dark:ring-border-dark overflow-hidden">
    <summary className="flex cursor-pointer items-center justify-between gap-4 px-6 py-4 text-sm font-semibold text-text-primary dark:text-white [&::-webkit-details-marker]:hidden list-none">
      {q}
      <span className="material-symbols-outlined text-text-secondary dark:text-slate-500 transition-transform group-open:rotate-180 text-[20px] shrink-0">expand_more</span>
    </summary>
    <div className="px-6 pb-4 text-sm leading-relaxed text-text-secondary dark:text-slate-400">{a}</div>
  </details>
);

/* ─── Main Landing Page ─── */
export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark text-text-primary dark:text-white selection:bg-primary/20 selection:text-primary transition-colors">

      {/* ═══════════════ 1. NAVBAR ═══════════════ */}
      <header className="sticky top-0 z-50 w-full border-b border-border-light dark:border-white/5 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="CAsigma Logo" className="size-10 scale-[1.15] overflow-hidden object-cover shrink-0 bg-white rounded shadow-sm shadow-primary/30" />
            <h2 className="text-xl font-bold tracking-tight">CAsigma</h2>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            {["Features", "Pricing", "Contact"].map(l => (
              <a key={l} href={`#${l.toLowerCase()}`} className="text-sm font-medium text-text-secondary dark:text-slate-400 hover:text-primary transition-colors">{l}</a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden sm:inline-flex h-9 items-center justify-center rounded-lg px-4 text-sm font-medium text-text-secondary dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Login</Link>
            <Link href="/signup" className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-white shadow hover:bg-primary-hover transition-colors">Sign Up Free</Link>
          </div>
        </div>
      </header>

      <main className="flex-grow">

        {/* ═══════════════ 2. HERO ═══════════════ */}
        <section className="relative overflow-hidden bg-[#050510] aurora-bg min-h-screen flex items-center pt-16">
          <ParticleGrid />

          {/* Decorative orbs (kept but enhanced) */}
          <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-blue-500/15 blur-[120px] animate-float"></div>
          <div className="absolute bottom-[-20%] right-[-10%] h-[500px] w-[500px] rounded-full bg-purple-500/15 blur-[120px] animate-float-delayed"></div>
          <div className="absolute top-[40%] left-[50%] h-[300px] w-[300px] rounded-full bg-cyan-500/10 blur-[100px] animate-float-slow"></div>

          {/* Floating particles */}
          <div className="absolute top-20 left-[15%] size-2 rounded-full bg-blue-400/50 animate-particle shadow-[0_0_10px_rgba(96,165,250,0.8)]"></div>
          <div className="absolute top-40 right-[20%] size-1.5 rounded-full bg-purple-400/50 animate-particle shadow-[0_0_10px_rgba(192,132,252,0.8)]" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-32 left-[30%] size-1 rounded-full bg-cyan-400/50 animate-particle shadow-[0_0_10px_rgba(34,211,238,0.8)]" style={{ animationDelay: '4s' }}></div>
          <div className="absolute top-60 right-[35%] size-2.5 rounded-full bg-indigo-400/40 animate-particle shadow-[0_0_10px_rgba(129,140,248,0.8)]" style={{ animationDelay: '1s' }}></div>

          <div className="relative z-10 mx-auto max-w-7xl px-4 pt-20 pb-24 sm:px-6 lg:px-8 lg:pt-28 lg:pb-32">
            <div className="flex flex-col items-center text-center gap-8 w-full">
              <div className="hero-animate-1">
                <Badge><span className="text-white font-bold mr-1">NEW</span> <TextShimmer>AI GST Filing 🚀</TextShimmer></Badge>
              </div>

              <h1 className="hero-animate-2 max-w-5xl text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl !leading-[1.15]">
                Run Your Entire Business From <br className="hidden sm:block" /><span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent animate-gradient-text neon-blue typing-cursor">One AI Dashboard</span>
              </h1>

              <p className="hero-animate-3 max-w-2xl text-lg text-slate-300 sm:text-xl leading-relaxed">
                The all-in-one accounting, compliance, and growth platform for Indian MSMEs. Automate GST, invoicing, and cash flow — <span className="text-blue-300 font-semibold">powered by AI.</span>
              </p>

              <div className="hero-animate-4 flex flex-col gap-5 sm:flex-row mt-4">
                <Link href="/signup" className="group relative inline-flex h-14 min-w-[200px] items-center justify-center rounded-xl bg-primary px-8 text-base font-bold text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all hover:bg-blue-500 hover:scale-[1.02] animate-glow-ring overflow-hidden">
                  <span className="relative z-10 flex items-center">
                    Start Free Trial <span className="material-symbols-outlined ml-2 text-[20px] transition-transform group-hover:translate-x-1">arrow_forward</span>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite]"></div>
                </Link>
                <button className="inline-flex h-14 min-w-[200px] items-center justify-center rounded-xl bg-white/5 px-8 text-base font-semibold text-white backdrop-blur-md ring-1 ring-white/20 transition-all hover:bg-white/10 hover:ring-white/40 shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                  <span className="material-symbols-outlined mr-2 text-[22px] text-blue-400">play_circle</span>
                  Watch Demo
                </button>
              </div>

              {/* Floating Dashboard Mockup */}
              <div className="hero-animate-5 mt-16 w-full max-w-6xl perspective-container">
                <div className="shimmer-effect rounded-2xl border border-blue-500/30 bg-[#0f1729]/80 p-2 sm:p-3 backdrop-blur-xl shadow-[0_0_50px_rgba(59,130,246,0.2)] animate-mockup-float neon-border">
                  <div className="relative rounded-xl bg-[#0f1729] overflow-hidden grid-scan">
                    {/* Window chrome */}
                    <div className="flex items-center justify-between px-5 py-3 bg-[#0b1120] border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-[#ff5f57]"></div>
                        <div className="h-3 w-3 rounded-full bg-[#febc2e]"></div>
                        <div className="h-3 w-3 rounded-full bg-[#28c840]"></div>
                      </div>
                      <div className="flex items-center gap-2 bg-slate-800/80 rounded-lg px-4 py-1.5 text-xs text-slate-500">
                        <span className="material-symbols-outlined text-sm">lock</span>
                        app.casigma.in/dashboard
                      </div>
                      <div className="flex items-center gap-4 text-slate-500">
                        <span className="material-symbols-outlined text-lg">notifications</span>
                        <div className="size-7 rounded-full bg-primary/40 flex items-center justify-center text-[10px] text-blue-200 font-bold">VS</div>
                      </div>
                    </div>
                    <div className="flex">
                      {/* Mini sidebar */}
                      <div className="hidden sm:flex flex-col w-52 bg-[#0b1120] border-r border-white/5 p-4 gap-1 shrink-0">
                        <div className="flex items-center gap-2.5 px-3 py-2.5 mb-4">
                          <img src="/logo.png" alt="CAsigma Logo" className="size-8 scale-[1.15] overflow-hidden object-cover bg-white rounded" />
                          <span className="text-sm font-bold text-white">CAsigma</span>
                        </div>
                        {[
                          { n: "Dashboard", ic: "grid_view", active: true },
                          { n: "Invoices", ic: "receipt_long", active: false },
                          { n: "Expenses", ic: "account_balance_wallet", active: false },
                          { n: "Reports", ic: "bar_chart", active: false },
                          { n: "Compliance", ic: "verified", active: false },
                          { n: "AI CFO", ic: "psychology", active: false },
                        ].map(s => (
                          <div key={s.n} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm ${s.active ? 'bg-primary/15 text-blue-300 font-medium' : 'text-slate-500 hover:text-slate-400'}`}>
                            <span className="material-symbols-outlined text-lg">{s.ic}</span>{s.n}
                          </div>
                        ))}
                      </div>
                      {/* Main content */}
                      <div className="flex-1 p-5 sm:p-6 space-y-5">
                        {/* Header row */}
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-base font-semibold text-white">Dashboard</p>
                            <p className="text-xs text-slate-500">FY 2025-26 • Mar 2026</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 bg-slate-800/60 rounded-lg px-3 py-1.5 text-xs text-slate-400 ring-1 ring-white/5">
                              <span className="material-symbols-outlined text-sm">search</span>
                              Search...
                            </div>
                            <div className="bg-primary/20 text-blue-300 rounded-lg px-3 py-1.5 text-xs font-medium">+ New Invoice</div>
                          </div>
                        </div>
                        {/* KPI cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { label: "Total Revenue", val: "₹12,40,000", trend: "+18.2%", up: true, color: "text-emerald-400", spark: [20, 35, 28, 45, 38, 52, 48, 60, 55, 72, 68, 82] },
                            { label: "Expenses", val: "₹4,85,000", trend: "+6.5%", up: true, color: "text-orange-400", spark: [15, 18, 22, 20, 25, 28, 24, 30, 27, 32, 35, 33] },
                            { label: "Net Profit", val: "₹7,55,000", trend: "+24.1%", up: true, color: "text-blue-400", spark: [10, 20, 15, 30, 25, 35, 32, 42, 38, 50, 45, 58] },
                            { label: "GST Liability", val: "₹1,23,400", trend: "Due Apr 20", up: false, color: "text-purple-400", spark: [8, 12, 10, 15, 14, 18, 16, 20, 19, 22, 21, 24] },
                          ].map((c) => (
                            <div key={c.label} className="rounded-xl bg-slate-800/50 p-4 ring-1 ring-white/5">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[11px] uppercase tracking-wider text-slate-500">{c.label}</span>
                                <span className={`text-[11px] font-medium ${c.up ? 'text-emerald-400' : 'text-amber-400'}`}>{c.trend}</span>
                              </div>
                              <p className={`text-lg sm:text-xl font-bold ${c.color} mb-2`}>{c.val}</p>
                              {/* Mini sparkline */}
                              <svg viewBox="0 0 100 24" className="w-full h-6" preserveAspectRatio="none">
                                <polyline fill="none" stroke="currentColor" strokeWidth="1.5" className={c.color} opacity="0.6"
                                  points={c.spark.map((v, i) => `${(i / 11) * 100},${24 - (v / 82) * 22}`).join(' ')} />
                              </svg>
                            </div>
                          ))}
                        </div>
                        {/* Chart + Recent */}
                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                          {/* Bar chart */}
                          <div className="sm:col-span-3 rounded-xl bg-slate-800/40 ring-1 ring-white/5 p-4">
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-sm font-medium text-slate-300">Revenue vs Expenses</span>
                              <div className="flex items-center gap-4 text-[11px] text-slate-500">
                                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-400 inline-block"></span>Revenue</span>
                                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-rose-400 inline-block"></span>Expenses</span>
                              </div>
                            </div>
                            <div className="flex items-end gap-1 h-36 sm:h-44">
                              {[
                                { r: 30, e: 12 }, { r: 45, e: 18 }, { r: 38, e: 15 }, { r: 55, e: 22 }, { r: 48, e: 20 }, { r: 62, e: 25 },
                                { r: 58, e: 23 }, { r: 72, e: 28 }, { r: 65, e: 26 }, { r: 80, e: 32 }, { r: 75, e: 30 }, { r: 88, e: 35 }
                              ].map((d, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-[1px]">
                                  <div className="w-full flex gap-[1px]">
                                    <div className="flex-1 rounded-t-sm bg-gradient-to-t from-emerald-600 to-emerald-400" style={{ height: `${(d.r / 88) * 100}%`, minHeight: `${(d.r / 88) * 100}%` }}></div>
                                    <div className="flex-1 rounded-t-sm bg-gradient-to-t from-rose-600/80 to-rose-400/80" style={{ height: `${(d.e / 88) * 100}%`, minHeight: `${(d.e / 88) * 100}%` }}></div>
                                  </div>
                                  <span className="text-[10px] text-slate-600">{['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          {/* Recent invoices */}
                          <div className="sm:col-span-2 rounded-xl bg-slate-800/40 ring-1 ring-white/5 p-4">
                            <span className="text-sm font-medium text-slate-300 mb-3 block">Recent Invoices</span>
                            <div className="space-y-3">
                              {[
                                { id: "INV-0124", client: "TechNova Pvt Ltd", amt: "₹1,18,000", st: "Paid", sc: "text-emerald-400 bg-emerald-500/10" },
                                { id: "INV-0123", client: "FreshBasket India", amt: "₹45,600", st: "Pending", sc: "text-amber-400 bg-amber-500/10" },
                                { id: "INV-0122", client: "CloudSync Labs", amt: "₹78,200", st: "Paid", sc: "text-emerald-400 bg-emerald-500/10" },
                                { id: "INV-0121", client: "Sharma & Assoc.", amt: "₹32,500", st: "Overdue", sc: "text-red-400 bg-red-500/10" },
                              ].map(inv => (
                                <div key={inv.id} className="flex items-center justify-between py-1.5 border-b border-white/[0.04] last:border-0">
                                  <div>
                                    <p className="text-xs font-medium text-slate-300">{inv.client}</p>
                                    <p className="text-[10px] text-slate-600">{inv.id}</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-xs font-semibold text-slate-300">{inv.amt}</p>
                                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${inv.sc}`}>{inv.st}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs uppercase tracking-[0.2em] text-slate-500 mt-4">Trusted by 5,000+ Indian Businesses</p>
            </div>
          </div>
        </section>

        {/* ═══════════════ 3. LOGO CLOUD ═══════════════ */}
        <section className="border-b border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex overflow-hidden relative w-full">
              <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-surface-light dark:from-surface-dark to-transparent z-10"></div>
              <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-surface-light dark:from-surface-dark to-transparent z-10"></div>
              <div className="flex gap-16 animate-marquee whitespace-nowrap min-w-full items-center pl-16">
                {[...["Tally", "Razorpay", "GSTN Portal", "Zoho Books", "WhatsApp Business", "UPI"], ...["Tally", "Razorpay", "GSTN Portal", "Zoho Books", "WhatsApp Business", "UPI"]].map((name, i) => (
                  <span key={i} className="text-sm font-semibold text-text-secondary/50 dark:text-slate-600 tracking-wider uppercase transition-colors hover:text-blue-500 cursor-default">{name}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════ 4. STATS ═══════════════ */}
        <section className="relative overflow-hidden bg-slate-900 py-16 sm:py-20">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:60px_60px]"></div>
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal animation="stagger">
              <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
                <StatCard value={5000} suffix="+" label="Active Businesses" />
                <StatCard value={500} prefix="₹" suffix="Cr+" label="Invoices Processed" />
                <StatCard value={99} suffix=".9%" label="Uptime Guaranteed" />
                <StatCard value={2} prefix="<" suffix="s" label="Invoice Generation" />
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ═══════════════ 5. FEATURES ═══════════════ */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 sm:py-28">
          <ScrollReveal animation="left">
            <div className="mb-14 max-w-2xl">
              <Badge>Core Features</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Everything you need to grow
              </h2>
              <p className="mt-4 text-lg text-text-secondary dark:text-slate-400">
                Replace fragmented tools with a single operating system designed for modern Indian businesses.
              </p>
            </div>
          </ScrollReveal>
          <ScrollReveal animation="stagger">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <FeatureCard icon="receipt_long" title="Smart Invoicing" desc="Create GST-compliant invoices in seconds. Send via WhatsApp or Email instantly with automated reminders." gradient="bg-gradient-to-br from-blue-600 to-cyan-500" />
              <FeatureCard icon="psychology" title="AI CFO Insights" desc="Get real-time cash flow predictions, automated expense categorization, and financial health scores powered by AI." gradient="bg-gradient-to-br from-purple-600 to-pink-500" />
              <FeatureCard icon="fact_check" title="GST Compliance" desc="Direct filing with GST portal, automated reconciliation of GSTR-1 & 3B, and pre-filing error checks." gradient="bg-gradient-to-br from-emerald-600 to-teal-500" />
              <FeatureCard icon="account_balance_wallet" title="Expense Tracking" desc="Scan receipts with AI, auto-categorize expenses, and track spending trends with beautiful reports." gradient="bg-gradient-to-br from-orange-500 to-amber-500" />
              <FeatureCard icon="group" title="Multi-User Teams" desc="Invite your CA, accountant, or partners with role-based access. Collaborate in real-time with audit trails." gradient="bg-gradient-to-br from-rose-600 to-red-500" />
              <FeatureCard icon="bar_chart" title="Financial Reports" desc="P&L statements, balance sheets, and cash flow reports — all generated automatically with one click." gradient="bg-gradient-to-br from-indigo-600 to-blue-500" />
            </div>
          </ScrollReveal>
        </section>

        {/* ═══════════════ 6. HOW IT WORKS ═══════════════ */}
        <section className="bg-slate-50 dark:bg-[#0b1120] border-y border-border-light dark:border-border-dark py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="mb-14 text-center">
                <Badge>Simple Setup</Badge>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Get started in 3 easy steps
                </h2>
                <p className="mt-4 text-lg text-text-secondary dark:text-slate-400">
                  From sign-up to scaling — we&apos;ve made it effortless.
                </p>
              </div>
            </ScrollReveal>
            <ScrollReveal animation="stagger">
              <div className="relative grid gap-10 sm:grid-cols-3 sm:gap-8">
                {/* Connector line (desktop only) */}
                <div className="absolute top-7 left-[calc(16.67%+28px)] right-[calc(16.67%+28px)] hidden sm:block h-[2px] bg-gradient-to-r from-primary/30 via-primary/60 to-primary/30" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent, transparent 8px, var(--color-primary, #3b82f6) 8px, var(--color-primary, #3b82f6) 16px)' }}></div>
                <StepCard num="1" title="Sign Up & Connect" desc="Create your free account in 60 seconds. Import data from Tally, Excel, or start fresh." />
                <StepCard num="2" title="Automate Your Books" desc="AI categorizes expenses, generates invoices, and keeps your GST filings ready — all hands-free." />
                <StepCard num="3" title="Scale with Confidence" desc="Get real-time insights, financial reports, and compliance alerts to grow your business faster." />
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* ═══════════════ 7. DASHBOARD PREVIEW ═══════════════ */}
        <section className="relative overflow-hidden mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 sm:py-28">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[800px] w-[800px] rounded-full bg-blue-500/5 blur-[150px] pointer-events-none animate-pulse-glow"></div>
          <ScrollReveal>
            <div className="text-center mb-14 relative z-10">
              <Badge>Product Preview</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                A dashboard that works <span className="text-blue-500 neon-blue">as hard as you do</span>
              </h2>
              <p className="mt-4 text-lg text-text-secondary dark:text-slate-400 max-w-2xl mx-auto">
                Clean, intuitive, and packed with intelligence. Every metric you need, right where you need it.
              </p>
            </div>
          </ScrollReveal>
          {/* Large mockup */}
          <ScrollReveal animation="scale">
            <div className="perspective-container block">
              <div className="shimmer-effect rounded-2xl p-[2px] bg-gradient-to-br from-primary/40 via-purple-500/20 to-cyan-400/30 shadow-[0_0_80px_rgba(59,130,246,0.15)] neon-border relative z-10 transform transition-transform duration-700 hover:scale-[1.02]">
                <div className="rounded-[14px] bg-[#0f1729] overflow-hidden grid-scan relative">
                  {/* Window chrome */}
                  <div className="flex items-center justify-between px-5 py-3 bg-[#0b1120] border-b border-white/5">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-[#ff5f57]"></div>
                      <div className="h-3 w-3 rounded-full bg-[#febc2e]"></div>
                      <div className="h-3 w-3 rounded-full bg-[#28c840]"></div>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800/80 rounded-lg px-4 py-1.5 text-xs text-slate-500">
                      <span className="material-symbols-outlined text-sm">lock</span>
                      app.casigma.in/reports
                    </div>
                    <div className="flex items-center gap-4 text-slate-500">
                      <span className="material-symbols-outlined text-lg">dark_mode</span>
                      <span className="material-symbols-outlined text-lg">notifications</span>
                      <div className="size-7 rounded-full bg-primary/40 flex items-center justify-center text-[10px] text-blue-200 font-bold">VS</div>
                    </div>
                  </div>
                  <div className="flex">
                    {/* Sidebar */}
                    <div className="hidden sm:flex flex-col w-56 bg-[#0b1120] border-r border-white/5 p-4 gap-1 shrink-0">
                      <div className="flex items-center gap-2.5 px-3 py-2.5 mb-4">
                        <img src="/logo.png" alt="CAsigma Logo" className="size-8 scale-[1.15] overflow-hidden object-cover bg-white rounded" />
                        <span className="text-sm font-bold text-white">CAsigma</span>
                        <span className="text-[10px] bg-primary/20 text-blue-300 rounded px-1.5 py-0.5 ml-auto">Pro</span>
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-slate-600 px-3 mb-1 mt-1">Main</div>
                      {[
                        { n: "Dashboard", ic: "grid_view", a: false },
                        { n: "Invoices", ic: "receipt_long", a: false, badge: "3" },
                        { n: "Expenses", ic: "account_balance_wallet", a: false },
                        { n: "Reports", ic: "bar_chart", a: true },
                        { n: "Compliance", ic: "verified", a: false },
                      ].map(s => (
                        <div key={s.n} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm ${s.a ? 'bg-primary/15 text-blue-300 font-medium' : 'text-slate-500'}`}>
                          <span className="material-symbols-outlined text-lg">{s.ic}</span>
                          {s.n}
                          {s.badge && <span className="ml-auto text-[10px] bg-primary/20 text-blue-300 rounded-full px-2 py-0.5">{s.badge}</span>}
                        </div>
                      ))}
                      <div className="text-[10px] uppercase tracking-wider text-slate-600 px-3 mb-1 mt-4">AI</div>
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-500">
                        <span className="material-symbols-outlined text-lg">psychology</span>
                        AI CFO
                        <span className="ml-auto size-2 rounded-full bg-emerald-400 animate-pulse"></span>
                      </div>
                      <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-500">
                        <span className="material-symbols-outlined text-lg">settings</span>
                        Settings
                      </div>
                    </div>
                    {/* Main content - Reports page */}
                    <div className="flex-1 p-5 sm:p-6 space-y-5">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-base font-semibold text-white">Financial Reports</p>
                          <p className="text-xs text-slate-500">Real-time view of your business health</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5 bg-slate-800/60 rounded-lg px-3 py-1.5 text-xs text-slate-400 ring-1 ring-white/5">
                            <span className="material-symbols-outlined text-sm">calendar_today</span>
                            Apr 2025 – Mar 2026
                          </div>
                          <div className="bg-primary/20 text-blue-300 rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1.5">
                            <span className="material-symbols-outlined text-sm">download</span>
                            Export
                          </div>
                        </div>
                      </div>
                      {/* KPI row */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          { label: "Total Revenue", val: "₹12.4L", trend: "+18.2%", up: true, color: "text-emerald-400", spark: [20, 32, 28, 45, 38, 52, 48, 60, 55, 72, 68, 82] },
                          { label: "Total Expenses", val: "₹4.85L", trend: "+6.5%", up: true, color: "text-orange-400", spark: [15, 18, 22, 20, 25, 28, 24, 30, 27, 32, 35, 33] },
                          { label: "Net Profit", val: "₹7.55L", trend: "+24.1%", up: true, color: "text-blue-400", spark: [10, 20, 15, 30, 25, 35, 32, 42, 38, 50, 45, 58] },
                          { label: "GST Liability", val: "₹1.23L", trend: "Next: Apr 20", up: false, color: "text-purple-400", spark: [8, 12, 10, 15, 14, 18, 16, 20, 19, 22, 21, 24] },
                        ].map((c) => (
                          <div key={c.label} className="rounded-xl bg-slate-800/50 p-4 ring-1 ring-white/5">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[11px] uppercase tracking-wider text-slate-500">{c.label}</span>
                            </div>
                            <div className="flex items-end justify-between">
                              <p className={`text-xl font-bold ${c.color}`}>{c.val}</p>
                              <span className={`text-[11px] font-medium ${c.up ? 'text-emerald-400' : 'text-amber-400'}`}>{c.trend}</span>
                            </div>
                            <svg viewBox="0 0 100 20" className="w-full h-5 mt-2" preserveAspectRatio="none">
                              <defs>
                                <linearGradient id={`g-${c.label.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
                                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                                </linearGradient>
                              </defs>
                              <polygon fill={`url(#g-${c.label.replace(/\s/g, '')})`} className={c.color}
                                points={`0,20 ${c.spark.map((v, i) => `${(i / 11) * 100},${20 - (v / 82) * 18}`).join(' ')} 100,20`} />
                              <polyline fill="none" stroke="currentColor" strokeWidth="1.2" className={c.color}
                                points={c.spark.map((v, i) => `${(i / 11) * 100},${20 - (v / 82) * 18}`).join(' ')} />
                            </svg>
                          </div>
                        ))}
                      </div>
                      {/* Chart + P&L sidebar */}
                      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                        {/* Revenue vs Expenses chart */}
                        <div className="sm:col-span-3 rounded-xl bg-slate-800/40 ring-1 ring-white/5 p-4">
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-semibold text-white">Revenue vs Expenses (FY 25-26)</span>
                            <div className="flex items-center gap-4 text-[11px] text-slate-500">
                              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-emerald-400 inline-block"></span>Revenue</span>
                              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-rose-400 inline-block"></span>Expenses</span>
                            </div>
                          </div>
                          {/* Y axis + bars */}
                          <div className="flex gap-2">
                            <div className="flex flex-col justify-between text-[10px] text-slate-600 h-44 pr-1 shrink-0">
                              <span>₹1.5L</span><span>₹1L</span><span>₹50k</span><span>₹0</span>
                            </div>
                            <div className="flex-1 flex items-end gap-1 h-44 border-l border-b border-white/5 pl-2 pb-2">
                              {[
                                { r: 40, e: 16 }, { r: 55, e: 22 }, { r: 48, e: 19 }, { r: 68, e: 27 }, { r: 58, e: 23 }, { r: 75, e: 30 },
                                { r: 70, e: 28 }, { r: 85, e: 34 }, { r: 78, e: 31 }, { r: 92, e: 37 }, { r: 88, e: 35 }, { r: 98, e: 39 }
                              ].map((d, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-[2px]">
                                  <div className="w-full flex gap-[1px]" style={{ height: `${(d.r / 98) * 100}%` }}>
                                    <div className="flex-1 rounded-t-[2px] bg-gradient-to-t from-emerald-600 to-emerald-400" style={{ height: '100%' }}></div>
                                    <div className="flex-1 rounded-t-[2px] bg-gradient-to-t from-rose-600/80 to-rose-400/80" style={{ height: `${(d.e / d.r) * 100}%` }}></div>
                                  </div>
                                  <span className="text-[10px] text-slate-600">{['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'][i]}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        {/* P&L Summary */}
                        <div className="sm:col-span-2 rounded-xl bg-slate-800/40 ring-1 ring-white/5 p-4">
                          <span className="text-sm font-semibold text-white mb-4 block">P&L Summary</span>
                          <div className="space-y-3.5">
                            {[
                              { label: "Revenue", amt: "₹12,40,000", pct: "100%", barW: "100", color: "bg-emerald-500" },
                              { label: "COGS", amt: "₹2,80,000", pct: "22.6%", barW: "22.6", color: "bg-orange-500" },
                              { label: "Gross Profit", amt: "₹9,60,000", pct: "77.4%", barW: "77.4", color: "bg-blue-500" },
                              { label: "Operating Exp.", amt: "₹2,05,000", pct: "16.5%", barW: "16.5", color: "bg-rose-500" },
                              { label: "Net Profit", amt: "₹7,55,000", pct: "60.9%", barW: "60.9", color: "bg-cyan-500" },
                            ].map(row => (
                              <div key={row.label} className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs text-slate-400">{row.label}</span>
                                  <div className="flex items-center gap-3">
                                    <span className="text-[11px] text-slate-500">{row.pct}</span>
                                    <span className="text-xs font-medium text-slate-300">{row.amt}</span>
                                  </div>
                                </div>
                                <div className="h-1.5 rounded-full bg-slate-700/50">
                                  <div className={`h-full rounded-full ${row.color}/70`} style={{ width: `${row.barW}%` }}></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        {/* ═══════════════ 8. TESTIMONIALS ═══════════════ */}
        <section className="bg-slate-50 dark:bg-[#0b1120] border-y border-border-light dark:border-border-dark py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-14 text-center">
              <Badge>Customer Stories</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Loved by businesses across India
              </h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <TestimonialCard
                quote="CAsigma replaced Tally, Excel, and 3 other tools for us. Our GST filing time dropped from 2 days to 15 minutes."
                name="Priya Sharma"
                role="CA, Sharma & Associates"
                stars={5}
              />
              <TestimonialCard
                quote="The AI expense categorization is scarily accurate. What used to take my team hours now happens automatically."
                name="Rajesh Kumar"
                role="Founder, TechNova Solutions"
                stars={5}
              />
              <TestimonialCard
                quote="Best investment for our D2C brand. The real-time P&L view helped us cut unnecessary expenses by 30%."
                name="Ananya Reddy"
                role="COO, FreshBasket India"
                stars={5}
              />
            </div>
          </div>
        </section>

        {/* ═══════════════ 9. PRICING ═══════════════ */}
        <section id="pricing" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 sm:py-28">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <Badge>Pricing</Badge>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Start Your Free Trial
            </h2>
            <p className="mt-4 text-lg text-text-secondary dark:text-slate-400">
              Choose the plan that fits your business stage. No hidden fees, cancel anytime.
            </p>
          </div>
          <ScrollReveal animation="stagger" className="grid gap-8 lg:grid-cols-3">
            {/* Free */}
            <GlowCard className="flex flex-col rounded-2xl bg-surface-light dark:bg-surface-dark p-8 shadow-sm ring-1 ring-border-light dark:ring-border-dark h-full">
              <h3 className="text-xl font-bold">Free</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-primary">Free Trial</span>
              </div>
              <p className="mt-2 text-sm text-text-secondary dark:text-slate-500">Perfect for getting started</p>
              <Link href="/signup" className="mt-6 block w-full rounded-lg bg-slate-100 dark:bg-slate-800 py-2.5 text-center text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-transparent dark:border-slate-700">Get Started</Link>
              <ul className="mt-8 space-y-4 text-sm text-text-secondary dark:text-slate-300">
                {["Basic Invoicing", "GSTR-1 Reports", "Mobile App Access", "5 Customers"].map(f => (
                  <li key={f} className="flex gap-3"><span className="material-symbols-outlined text-primary dark:text-blue-400 text-[20px]">check_circle</span>{f}</li>
                ))}
              </ul>
            </GlowCard>
            {/* Pro */}
            <GlowCard className="relative flex flex-col rounded-2xl bg-surface-light dark:bg-surface-dark p-8 shadow-[0_0_40px_rgba(59,130,246,0.15)] ring-2 ring-primary neon-border transform transition-transform hover:scale-105 h-full">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-pulse-glow">Most Popular</div>
              <h3 className="text-xl font-bold">Pro</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-primary">Free Trial</span>
              </div>
              <p className="mt-2 text-sm text-text-secondary dark:text-slate-500">For growing businesses</p>
              <Link href="/signup" className="mt-6 block w-full rounded-lg bg-primary py-2.5 text-center text-sm font-semibold text-white shadow-sm hover:bg-primary-hover transition-colors">Start Trial</Link>
              <ul className="mt-8 space-y-4 text-sm dark:text-white">
                {["Unlimited Invoicing", "Auto-Reconciliation", "AI Cash Flow Forecasts", "Priority Support", "Unlimited Customers"].map(f => (
                  <li key={f} className="flex gap-3"><span className="material-symbols-outlined text-primary dark:text-blue-400 text-[20px]">check_circle</span>{f}</li>
                ))}
              </ul>
            </GlowCard>
            {/* Growth */}
            <GlowCard className="flex flex-col rounded-2xl bg-surface-light dark:bg-surface-dark p-8 shadow-sm ring-1 ring-border-light dark:ring-border-dark h-full">
              <h3 className="text-xl font-bold">Growth</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight text-primary">Free Trial</span>
              </div>
              <p className="mt-2 text-sm text-text-secondary dark:text-slate-500">For scaling operations</p>
              <button className="mt-6 w-full rounded-lg bg-slate-100 dark:bg-slate-800 py-2.5 text-center text-sm font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors border border-transparent dark:border-slate-700">Contact Sales</button>
              <ul className="mt-8 space-y-4 text-sm text-text-secondary dark:text-slate-300">
                {["Multi-user Access", "API Access", "Dedicated Account Manager", "Custom Reports", "White-label Invoices"].map(f => (
                  <li key={f} className="flex gap-3"><span className="material-symbols-outlined text-primary dark:text-blue-400 text-[20px]">check_circle</span>{f}</li>
                ))}
              </ul>
            </GlowCard>
          </ScrollReveal>
        </section>

        {/* ═══════════════ 10. FAQ ═══════════════ */}
        <section id="faq" className="bg-slate-50 dark:bg-[#0b1120] border-y border-border-light dark:border-border-dark py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-14 text-center">
              <Badge>FAQ</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Frequently asked questions
              </h2>
            </div>
            <div className="space-y-3">
              <FAQItem q="Is my financial data secure?" a="Absolutely. We use bank-grade AES-256 encryption, host on AWS India (Mumbai region), and are SOC 2 compliant. Your data never leaves India." />
              <FAQItem q="Can I import data from Tally or Excel?" a="Yes! CAsigma supports one-click imports from Tally ERP 9/Prime, Excel spreadsheets, Zoho Books, and QuickBooks. Migration takes under 5 minutes." />
              <FAQItem q="How does the AI categorization work?" a="Our AI model is trained on millions of Indian business transactions. It automatically categorizes expenses, detects anomalies, and suggests cost-saving opportunities." />
              <FAQItem q="Is the Free plan really free?" a="Yes, forever. No credit card required. The Free plan includes basic invoicing, GSTR-1 reports, and mobile app access for up to 5 customers." />
              <FAQItem q="Can my CA access the platform?" a="Yes! You can invite your CA, accountant, or team members with role-based permissions (Admin, Accountant, Viewer). They get their own login with a full audit trail." />
              <FAQItem q="Do you file GST returns directly?" a="Yes. CAsigma connects directly with the GSTN portal to file GSTR-1, GSTR-3B, and annual returns. We also do pre-filing error checks to avoid notices." />
            </div>
          </div>
        </section>


        {/* ═══════════════ 10c. CONTACT ═══════════════ */}
        <section id="contact" className="bg-slate-50 dark:bg-[#0b1120] border-y border-border-light dark:border-border-dark py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center mb-14">
              <Badge>Get in Touch</Badge>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                We&apos;d love to hear from you
              </h2>
              <p className="mt-4 text-lg text-text-secondary dark:text-slate-400">
                Whether you have a question, need a demo, or want to explore partnership opportunities — reach out anytime.
              </p>
            </div>
            <div className="grid gap-8 lg:grid-cols-5">
              {/* Contact Form */}
              <GlowCard className="lg:col-span-3 rounded-2xl bg-surface-light dark:bg-surface-dark p-6 sm:p-8 shadow-sm ring-1 ring-border-light dark:ring-border-dark h-full">
                <ContactForm />
              </GlowCard>
              {/* Contact Info */}
              <div className="lg:col-span-2 space-y-6">
                {[
                  {
                    icon: "mail",
                    title: "Email Us",
                    detail: "acadrio.query@gmail.com",
                    sub: "We typically respond within 24 hours",
                    href: "mailto:acadrio.query@gmail.com",
                  },
                  {
                    icon: "call",
                    title: "Call Us",
                    detail: "+91 98765 43210",
                    sub: "Mon – Fri, 9 AM to 6 PM IST",
                    href: "tel:+919876543210",
                  },
                  {
                    icon: "location_on",
                    title: "Visit Us",
                    detail: "CAsigma HQ",
                    sub: "Hyderabad, Telangana, India",
                    href: "#",
                  },
                ].map((c) => (
                  <a
                    key={c.title}
                    href={c.href}
                    className="flex items-start gap-4 rounded-2xl bg-surface-light dark:bg-surface-dark p-5 shadow-sm ring-1 ring-border-light dark:ring-border-dark transition-all hover:shadow-md hover:-translate-y-0.5"
                  >
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <span className="material-symbols-outlined text-[22px]">{c.icon}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-text-primary dark:text-white">{c.title}</p>
                      <p className="text-sm font-medium text-primary">{c.detail}</p>
                      <p className="text-xs text-text-secondary dark:text-slate-500 mt-0.5">{c.sub}</p>
                    </div>
                  </a>
                ))}
                {/* Map placeholder */}
                <div className="rounded-2xl overflow-hidden ring-1 ring-border-light dark:ring-border-dark h-48 bg-slate-100 dark:bg-slate-800/50 flex items-center justify-center">
                  <div className="text-center text-text-secondary dark:text-slate-500">
                    <span className="material-symbols-outlined text-4xl mb-2 block opacity-40">map</span>
                    <p className="text-xs">Hyderabad, Telangana</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════ 11. CTA BANNER ═══════════════ */}
        <section className="relative overflow-hidden bg-gradient-to-r from-primary via-blue-600 to-indigo-600 py-20 px-4 sm:px-6 lg:px-8">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          <div className="relative mx-auto max-w-4xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ready to simplify your business?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
              Join 5,000+ Indian businesses scaling faster with CAsigma. Start free — no credit card required.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/signup" className="inline-flex items-center justify-center rounded-xl bg-white px-8 py-3.5 text-base font-bold text-primary shadow-lg transition-all hover:scale-105 hover:bg-blue-50">
                Get Started for Free
              </Link>
              <Link href="/login" className="inline-flex items-center justify-center rounded-xl bg-white/10 px-8 py-3.5 text-base font-semibold text-white ring-1 ring-white/20 transition-all hover:bg-white/20">
                Login to Dashboard
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ═══════════════ 12. FOOTER ═══════════════ */}
      <footer className="border-t border-border-light dark:border-border-dark bg-surface-light dark:bg-background-dark pt-12 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4 lg:grid-cols-5">
            <div className="col-span-2 lg:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex size-6 items-center justify-center rounded bg-primary text-white">
                  <span className="material-symbols-outlined text-[16px]">dataset</span>
                </div>
                <span className="text-lg font-bold">CAsigma</span>
              </div>
              <p className="max-w-xs text-sm text-text-secondary dark:text-slate-400">
                Building the financial operating system for the next generation of Indian businesses.
              </p>
              <div className="mt-6 flex gap-3">
                {["X (Twitter)", "LinkedIn", "YouTube"].map(s => (
                  <span key={s} className="flex size-8 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-text-secondary dark:text-slate-500 text-xs font-bold hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer">{s[0]}</span>
                ))}
              </div>
            </div>
            {[
              {
                title: "Product", links: [
                  { name: "Invoicing", href: "/invoices" },
                  { name: "Expenses", href: "/expenses" },
                  { name: "GST Filing", href: "/compliance" },
                  { name: "Reports", href: "/reports" },
                  { name: "AI CFO", href: "/ai-cfo" },
                ]
              },
              {
                title: "Company", links: [
                  { name: "Features", href: "#features" },
                  { name: "Pricing", href: "#pricing" },
                  { name: "About Us", href: "#" },
                ]
              },
              {
                title: "Support", links: [
                  { name: "Contact", href: "#contact" },
                  { name: "Email Us", href: "mailto:acadrio.query@gmail.com" },
                  { name: "FAQ", href: "#faq" },
                ]
              },
            ].map(col => (
              <div key={col.title}>
                <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">{col.title}</h3>
                <ul className="space-y-3 text-sm text-text-secondary dark:text-slate-400">
                  {col.links.map(l => <li key={l.name}><a className="hover:text-primary dark:hover:text-blue-400 transition-colors" href={l.href}>{l.name}</a></li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-12 border-t border-border-light dark:border-border-dark pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-text-secondary dark:text-slate-500">
              © {new Date().getFullYear()} CAsigma India Pvt Ltd. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-text-secondary dark:text-slate-500">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div >
  );
}
