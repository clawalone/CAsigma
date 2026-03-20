import { NextResponse } from "next/server";
import { getCurrentUserWithCompany } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getMobileUser } from "@/lib/mobile/auth";

export async function POST(req: Request) {
    let companyId: string | null = null;
    let companyName: string = "Your Company";
    const ctx = await getCurrentUserWithCompany();

    if (ctx) {
        companyId = ctx.companyId;
        companyName = ctx.companyName;
    } else {
        const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
        if (mobileUser) {
            const companyMembership = await prisma.userCompanyRole.findFirst({
                where: { userId: mobileUser.id },
                orderBy: { role: 'asc' },
                include: { company: true },
            });
            if (companyMembership && companyMembership.company) {
                companyId = companyMembership.companyId;
                companyName = companyMembership.company.name;
            }
        }
    }

    if (!companyId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { messages } = await req.json();
    if (!messages || !Array.isArray(messages)) {
        return NextResponse.json({ message: "Messages required" }, { status: 400 });
    }

    // Gather financial context
    const [invoiceAgg, expenseAgg, recentTxns] = await Promise.all([
        prisma.invoice.aggregate({
            where: { companyId: companyId },
            _sum: { total: true, gstAmount: true },
            _count: true,
        }),
        prisma.expense.aggregate({
            where: { companyId: companyId },
            _sum: { amount: true, gstAmount: true },
            _count: true,
        }),
        prisma.transaction.findMany({
            where: { companyId: companyId },
            orderBy: { date: "desc" },
            take: 10,
        }),
    ]);

    const totalRevenue = invoiceAgg._sum.total || 0;
    const totalExpenses = expenseAgg._sum.amount || 0;
    const netProfit = totalRevenue - totalExpenses;
    const gstCollected = invoiceAgg._sum.gstAmount || 0;
    const gstPaid = expenseAgg._sum.gstAmount || 0;

    const systemPrompt = `You are an expert AI CFO assistant for "${companyName}", an Indian MSME.
You help with financial analysis, tax planning (GST, TDS), cash flow management, and business strategy.
Answer in a concise, actionable manner. Use Indian Rupee (₹) formatting.

Current Financial Snapshot:
- Total Revenue: ₹${totalRevenue.toLocaleString("en-IN")}
- Total Expenses: ₹${totalExpenses.toLocaleString("en-IN")}
- Net Profit: ₹${netProfit.toLocaleString("en-IN")}
- GST Collected: ₹${gstCollected.toLocaleString("en-IN")}
- GST Paid (Input Credit): ₹${gstPaid.toLocaleString("en-IN")}
- GST Liability: ₹${(gstCollected - gstPaid).toLocaleString("en-IN")}
- Total Invoices: ${invoiceAgg._count}
- Total Expense Records: ${expenseAgg._count}

Recent Transactions:
${recentTxns.map((t: { type: string; amount: number; description: string | null; date: Date }) => `- ${t.type}: ₹${t.amount.toLocaleString("en-IN")} — ${t.description || "N/A"} (${t.date.toLocaleDateString("en-IN")})`).join("\n")}

When the user asks financial questions, reference actual data above. If asked about projections, give reasonable estimates. Keep responses under 200 words.`;

    try {
        // Try Gemini first, then Groq as fallback
        const geminiKey = process.env.GEMINI_API_KEY;
        const groqKey = process.env.GROQ_API_KEY;

        if (geminiKey && geminiKey !== "your-gemini-api-key-here") {
            const result = await tryGemini(geminiKey, systemPrompt, messages);
            if (result) return NextResponse.json({ reply: result });
        }

        if (groqKey) {
            const result = await tryGroq(groqKey, systemPrompt, messages);
            if (result) return NextResponse.json({ reply: result });
        }

        return NextResponse.json({
            reply: "No AI API key configured. Please add GEMINI_API_KEY or GROQ_API_KEY to your .env file.\n\n• Groq (free): Get a key at https://console.groq.com/keys\n• Gemini (free): Get a key at https://aistudio.google.com/apikey",
        });
    } catch (error) {
        console.error("AI CFO error:", error);
        return NextResponse.json(
            { reply: "Something went wrong. Please try again." },
            { status: 200 }
        );
    }
}

async function tryGemini(apiKey: string, systemPrompt: string, messages: { role: string; content: string }[]): Promise<string | null> {
    try {
        const geminiContents = [
            { role: "user", parts: [{ text: systemPrompt + "\n\nNow respond to the conversation:" }] },
            { role: "model", parts: [{ text: "Understood. I'm your AI CFO assistant. How can I help?" }] },
            ...messages.slice(-10).map((m) => ({
                role: m.role === "user" ? "user" : "model",
                parts: [{ text: m.content }],
            })),
        ];

        const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contents: geminiContents, generationConfig: { maxOutputTokens: 500, temperature: 0.7 } }),
            }
        );

        if (!res.ok) {
            console.error("Gemini error:", res.status);
            return null;
        }

        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch {
        return null;
    }
}

async function tryGroq(apiKey: string, systemPrompt: string, messages: { role: string; content: string }[]): Promise<string | null> {
    try {
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [
                    { role: "system", content: systemPrompt },
                    ...messages.slice(-10),
                ],
                max_tokens: 500,
                temperature: 0.7,
            }),
        });

        if (!res.ok) {
            console.error("Groq error:", res.status);
            return null;
        }

        const data = await res.json();
        return data.choices?.[0]?.message?.content || null;
    } catch {
        return null;
    }
}
