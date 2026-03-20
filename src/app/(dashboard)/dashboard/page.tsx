import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

import { unstable_cache } from "next/cache";

async function getDashboardDataFromDb(companyId: string) {
    // Generate array of last 6 months start dates
    const months = Array.from({ length: 6 }).map((_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (5 - i));
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return d;
    });

    // Parallel queries for performance
    const [
        invoiceAgg,
        paidInvoiceAgg,
        expenseAgg,
        recentTransactions,
        invoiceCount,
        overdueInvoices,
        topCustomers,
        sixMonthInvoices,
        sixMonthExpenses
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
        prisma.transaction.findMany({
            where: { companyId },
            orderBy: { date: "desc" },
            take: 5,
        }),
        prisma.invoice.count({ where: { companyId } }),
        prisma.invoice.count({
            where: { companyId, status: "OVERDUE" },
        }),
        prisma.invoice.groupBy({
            by: ["customerId"],
            where: { companyId },
            _sum: { total: true },
            _count: true,
            orderBy: { _sum: { total: "desc" } },
            take: 5,
        }),
        prisma.invoice.findMany({
            where: { companyId, issueDate: { gte: months[0] } },
            select: { issueDate: true, total: true }
        }),
        prisma.expense.findMany({
            where: { companyId, date: { gte: months[0] } },
            select: { date: true, amount: true }
        })
    ]);

    // Resolve customer names
    const customerIds = topCustomers.map((c: any) => c.customerId);
    const customers = await prisma.customer.findMany({
        where: { id: { in: customerIds } },
        select: { id: true, name: true },
    });
    const customerMap = Object.fromEntries(customers.map((c: any) => [c.id, c.name]));

    const totalRevenue = invoiceAgg._sum.total || 0;
    const totalPaid = paidInvoiceAgg._sum.total || 0;
    const totalExpenses = expenseAgg._sum.amount || 0;

    // Aggregate 6-month historic data
    const monthlyData = months.map(m => {
        const mStart = new Date(m);
        const mEnd = new Date(mStart);
        mEnd.setMonth(mEnd.getMonth() + 1);

        const mRev = sixMonthInvoices
            .filter((inv: any) => inv.issueDate >= mStart && inv.issueDate < mEnd)
            .reduce((sum: number, inv: any) => sum + (inv.total || 0), 0);

        const mExp = sixMonthExpenses
            .filter((exp: any) => exp.date >= mStart && exp.date < mEnd)
            .reduce((sum: number, exp: any) => sum + (exp.amount || 0), 0);

        return {
            month: mStart.toLocaleDateString("en-US", { month: "short" }),
            revenue: mRev,
            expenses: mExp
        };
    });

    return {
        kpis: {
            totalRevenue,
            totalPaid,
            totalOutstanding: totalRevenue - totalPaid,
            totalExpenses,
            gstLiability: (invoiceAgg._sum.gstAmount || 0) - (expenseAgg._sum.gstAmount || 0),
            invoiceCount,
            overdueInvoices,
            netProfit: totalRevenue - totalExpenses,
        },
        recentTransactions: recentTransactions.map((t: any) => ({
            ...t,
            date: t.date
        })),
        monthlyData,
        topCustomers: topCustomers.map((tc: any) => ({
            customerId: tc.customerId,
            customerName: customerMap[tc.customerId] || "Unknown",
            totalAmount: tc._sum.total || 0,
            invoiceCount: tc._count,
        })),
    };
}

const getCachedDashboardData = (companyId: string) =>
    unstable_cache(
        async () => getDashboardDataFromDb(companyId),
        [`dashboard-data-${companyId}`],
        { tags: [`company-data-${companyId}`], revalidate: 3600 }
    )();

export default async function DashboardPage() {
    const ctx = await getCurrentUserWithCompany();
    if (!ctx) redirect("/login");

    const data = await getCachedDashboardData(ctx.companyId);

    return (
        <DashboardClient
            initialKpis={data.kpis}
            initialTransactions={data.recentTransactions}
            initialTopCustomers={data.topCustomers}
            initialMonthlyData={data.monthlyData}
            currentUserRole={ctx.role}
        />
    );
}
