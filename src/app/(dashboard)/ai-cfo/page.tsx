import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { redirect } from "next/navigation";
import nextDynamic from "next/dynamic";

const AiCfoClient = nextDynamic(() => import("./AiCfoClient"));

import { unstable_cache } from "next/cache";

async function getAiCfoMetricsFromDb(companyId: string) {
    const [
        invoiceAgg,
        paidInvoiceAgg,
        expenseAgg,
        invoiceCount,
        overdueInvoices,
    ] = await Promise.all([
        prisma.invoice.aggregate({
            where: { companyId },
            _sum: { total: true, gstAmount: true },
        }),
        prisma.invoice.aggregate({
            where: { companyId, status: "PAID" },
            _sum: { total: true },
        }),
        prisma.expense.aggregate({
            where: { companyId },
            _sum: { amount: true, gstAmount: true },
        }),
        prisma.invoice.count({ where: { companyId } }),
        prisma.invoice.count({
            where: { companyId, status: "OVERDUE" },
        }),
    ]);

    const totalRevenue = invoiceAgg._sum.total || 0;
    const totalPaid = paidInvoiceAgg._sum.total || 0;
    const totalExpenses = expenseAgg._sum.amount || 0;

    return {
        totalRevenue,
        totalPaid,
        totalExpenses,
        invoiceCount,
        overdueInvoices,
        netProfit: totalRevenue - totalExpenses,
    };
}

const getCachedAiCfoMetrics = (companyId: string) =>
    unstable_cache(
        async () => getAiCfoMetricsFromDb(companyId),
        [`aicfo-data-${companyId}`],
        { tags: [`company-data-${companyId}`], revalidate: 3600 }
    )();

export default async function AiCfoPage() {
    const ctx = await getCurrentUserWithCompany();
    if (!ctx) redirect("/login");

    const metrics = await getCachedAiCfoMetrics(ctx.companyId);

    return <AiCfoClient initialMetrics={metrics} />;
}
