import { NextResponse } from "next/server";
import { getCurrentUserWithCompany } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
    const ctx = await getCurrentUserWithCompany();
    if (!ctx) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const format = url.searchParams.get("format") || "csv";

    const companyId = ctx.companyId;

    const [invoices, expenses] = await Promise.all([
        prisma.invoice.findMany({
            where: { companyId },
            include: { customer: { select: { name: true } } },
            orderBy: { createdAt: "desc" },
        }),
        prisma.expense.findMany({
            where: { companyId },
            orderBy: { createdAt: "desc" },
        }),
    ]);

    if (format === "invoices") {
        // Export invoices as CSV
        const header = "Invoice Number,Customer,Date,Subtotal,GST Amount,Total,Status\n";
        const rows = invoices.map((inv: any) =>
            `${inv.invoiceNumber},"${inv.customer?.name || ""}",${inv.issueDate.toISOString().split("T")[0]},${inv.subtotal},${inv.gstAmount},${inv.total},${inv.status}`
        ).join("\n");

        return new Response(header + rows, {
            headers: {
                "Content-Type": "text/csv",
                "Content-Disposition": `attachment; filename="invoices_${new Date().toISOString().split("T")[0]}.csv"`,
            },
        });
    }

    // Default: P&L summary CSV
    const totalRevenue = invoices.reduce((s: number, i: any) => s + i.total, 0);
    const totalGstCollected = invoices.reduce((s: number, i: any) => s + i.gstAmount, 0);
    const totalExpenses = expenses.reduce((s: number, e: any) => s + e.amount, 0);
    const totalGstPaid = expenses.reduce((s: number, e: any) => s + e.gstAmount, 0);

    // Group expenses by category
    const expByCategory: Record<string, { amount: number; gst: number; count: number }> = {};
    for (const e of expenses) {
        if (!expByCategory[e.category]) expByCategory[e.category] = { amount: 0, gst: 0, count: 0 };
        expByCategory[e.category].amount += e.amount;
        expByCategory[e.category].gst += e.gstAmount;
        expByCategory[e.category].count++;
    }

    let csv = `Profit & Loss Report - ${ctx.companyName}\n`;
    csv += `Generated: ${new Date().toLocaleDateString("en-IN")}\n\n`;
    csv += "Category,Amount,GST,Records,% of Revenue\n";
    csv += `Invoice Revenue,${totalRevenue},${totalGstCollected},${invoices.length},100%\n\n`;
    csv += "Expense Category,Amount,GST,Records,% of Revenue\n";

    for (const [cat, data] of Object.entries(expByCategory)) {
        const pct = totalRevenue > 0 ? ((data.amount / totalRevenue) * 100).toFixed(1) : "0";
        csv += `"${cat}",${data.amount},${data.gst},${data.count},${pct}%\n`;
    }

    csv += `\nTotal Expenses,${totalExpenses},${totalGstPaid},,${totalRevenue > 0 ? ((totalExpenses / totalRevenue) * 100).toFixed(1) : "0"}%\n`;
    csv += `Net Profit,${totalRevenue - totalExpenses},${totalGstCollected - totalGstPaid},,${totalRevenue > 0 ? (((totalRevenue - totalExpenses) / totalRevenue) * 100).toFixed(1) : "0"}%\n`;

    return new Response(csv, {
        headers: {
            "Content-Type": "text/csv",
            "Content-Disposition": `attachment; filename="pnl_report_${new Date().toISOString().split("T")[0]}.csv"`,
        },
    });
}
