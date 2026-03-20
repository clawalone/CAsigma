import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { getMobileUser } from "@/lib/mobile/auth";

export const dynamic = "force-dynamic";

// GET /api/dashboard — Aggregate KPIs for dashboard
export async function GET(req: Request) {
    try {
        let companyId: string | null = null;
        let userId: string | null = null;

        const ctx = await getCurrentUserWithCompany();

        if (ctx) {
            companyId = ctx.companyId;
            userId = ctx.userId;
        } else {
            // Fallback for Mobile App JWT Header
            const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
            if (mobileUser) {
                // If the mobile user exists, automatically fetch their primary company
                const companyMembership = await prisma.userCompanyRole.findFirst({
                    where: { userId: mobileUser.id },
                    orderBy: { role: 'asc' }, // Prefer OWNER over MEMBER if multiple
                });

                if (companyMembership) {
                    companyId = companyMembership.companyId;
                    userId = mobileUser.id;
                }
            }
        }

        if (!companyId || !userId) {
            return NextResponse.json({ message: "Unauthorized: No company context found" }, { status: 401 });
        }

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
            // Total invoiced amount
            prisma.invoice.aggregate({
                where: { companyId },
                _sum: { total: true, gstAmount: true },
            }),
            // Total paid
            prisma.invoice.aggregate({
                where: { companyId, status: "PAID" },
                _sum: { total: true },
            }),
            // Total expenses
            prisma.expense.aggregate({
                where: { companyId },
                _sum: { amount: true, gstAmount: true },
            }),
            // Recent transactions
            prisma.transaction.findMany({
                where: { companyId },
                orderBy: { date: "desc" },
                take: 5,
            }),
            // Invoice count
            prisma.invoice.count({ where: { companyId } }),
            // Overdue invoices
            prisma.invoice.count({
                where: { companyId, status: "OVERDUE" },
            }),
            // Top customers by invoice total
            prisma.invoice.groupBy({
                by: ["customerId"],
                where: { companyId },
                _sum: { total: true },
                _count: true,
                orderBy: { _sum: { total: "desc" } },
                take: 5,
            }),
            // Get all invoices from last 6 months for chart
            prisma.invoice.findMany({
                where: {
                    companyId,
                    issueDate: { gte: months[0] }
                },
                select: { issueDate: true, total: true }
            }),
            // Get all expenses from last 6 months for chart
            prisma.expense.findMany({
                where: {
                    companyId,
                    date: { gte: months[0] }
                },
                select: { date: true, amount: true }
            })
        ]);

        // Resolve customer names for top customers
        const customerIds = topCustomers.map((c: any) => c.customerId);
        const customers = await prisma.customer.findMany({
            where: { id: { in: customerIds } },
            select: { id: true, name: true },
        });
        const customerMap = Object.fromEntries(customers.map((c: any) => [c.id, c.name]));

        const totalRevenue = invoiceAgg._sum.total || 0;
        const totalPaid = paidInvoiceAgg._sum.total || 0;
        const totalOutstanding = totalRevenue - totalPaid;
        const totalExpenses = expenseAgg._sum.amount || 0;
        const gstLiability = (invoiceAgg._sum.gstAmount || 0) - (expenseAgg._sum.gstAmount || 0);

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

        return NextResponse.json({
            kpis: {
                totalRevenue,
                totalPaid,
                totalOutstanding,
                totalExpenses,
                gstLiability,
                invoiceCount,
                overdueInvoices,
                netProfit: totalRevenue - totalExpenses,
            },
            recentTransactions,
            monthlyData,
            topCustomers: topCustomers.map((tc: any) => ({
                customerId: tc.customerId,
                customerName: customerMap[tc.customerId] || "Unknown",
                totalAmount: tc._sum.total || 0,
                invoiceCount: tc._count,
            })),
        });
    } catch (error) {
        console.error("Dashboard error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
