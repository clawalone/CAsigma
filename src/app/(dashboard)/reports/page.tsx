import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { redirect } from "next/navigation";
import ReportsClient from "./ReportsClient";

import { unstable_cache } from "next/cache";

async function getReportDataFromDb(companyId: string) {
    const [invoiceAgg, expenseAgg, expenseByCategory, allInvoices, allExpenses] = await Promise.all([
        prisma.invoice.aggregate({
            where: { companyId },
            _sum: { total: true, gstAmount: true, subtotal: true },
        }),
        prisma.expense.aggregate({
            where: { companyId },
            _sum: { amount: true, gstAmount: true },
        }),
        prisma.expense.groupBy({
            by: ["category"],
            where: { companyId },
            _sum: { amount: true, gstAmount: true },
            _count: true,
            orderBy: { _sum: { amount: "desc" } },
        }),
        prisma.invoice.findMany({
            where: { companyId },
            select: { total: true, issueDate: true },
        }),
        prisma.expense.findMany({
            where: { companyId },
            select: { amount: true, date: true },
        }),
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = monthNames.map(m => ({ month: m, revenue: 0, expenses: 0 }));

    allInvoices.forEach((inv: any) => {
        if (!inv.issueDate) return;
        const monthIndex = new Date(inv.issueDate).getMonth();
        monthlyData[monthIndex].revenue += (inv.total || 0);
    });

    allExpenses.forEach((exp: any) => {
        if (!exp.date) return;
        const monthIndex = new Date(exp.date).getMonth();
        monthlyData[monthIndex].expenses += (exp.amount || 0);
    });

    const totalRevenue = invoiceAgg._sum.total || 0;
    const totalSubtotal = invoiceAgg._sum.subtotal || 0;
    const totalGstCollected = invoiceAgg._sum.gstAmount || 0;
    const totalExpenses = expenseAgg._sum.amount || 0;
    const totalGstPaid = expenseAgg._sum.gstAmount || 0;
    const netProfit = totalRevenue - totalExpenses;

    return {
        revenue: totalRevenue,
        subtotal: totalSubtotal,
        expenses: totalExpenses,
        netProfit,
        gstCollected: totalGstCollected,
        gstPaid: totalGstPaid,
        gstLiability: totalGstCollected - totalGstPaid,
        monthlyData,
        expenseBreakdown: expenseByCategory.map((e: any) => ({
            category: e.category,
            amount: e._sum.amount || 0,
            gst: e._sum.gstAmount || 0,
            count: e._count,
        })),
    };
}

const getCachedReportData = (companyId: string) =>
    unstable_cache(
        async () => getReportDataFromDb(companyId),
        [`reports-v2-${companyId}`],
        { tags: [`company-data-${companyId}`], revalidate: 300 }
    )();

export default async function ReportsPage() {
    const ctx = await getCurrentUserWithCompany();
    if (!ctx) redirect("/login");

    const data = await getCachedReportData(ctx.companyId);

    return <ReportsClient data={data} />;
}
