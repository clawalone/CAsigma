import { NextResponse } from "next/server";
import { getCurrentUserWithCompany } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getMobileUser } from "@/lib/mobile/auth";

export async function GET(req: Request) {
    let companyId: string | null = null;
    const ctx = await getCurrentUserWithCompany();

    if (ctx) {
        companyId = ctx.companyId;
    } else {
        const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
        if (mobileUser) {
            const companyMembership = await prisma.userCompanyRole.findFirst({
                where: { userId: mobileUser.id },
                orderBy: { role: 'asc' },
            });
            if (companyMembership) {
                companyId = companyMembership.companyId;
            }
        }
    }

    if (!companyId) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const [invoiceAgg, paidAgg, expenseAgg, expenseByCategory] = await Promise.all([
        prisma.invoice.aggregate({
            where: { companyId },
            _sum: { total: true, gstAmount: true, subtotal: true },
        }),
        prisma.invoice.aggregate({
            where: { companyId, status: "PAID" },
            _sum: { total: true },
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
    ]);

    const totalRevenue = invoiceAgg._sum.total || 0;
    const totalSubtotal = invoiceAgg._sum.subtotal || 0;
    const totalGstCollected = invoiceAgg._sum.gstAmount || 0;
    const totalExpenses = expenseAgg._sum.amount || 0;
    const totalGstPaid = expenseAgg._sum.gstAmount || 0;
    const netProfit = totalRevenue - totalExpenses;

    return NextResponse.json({
        revenue: totalRevenue,
        subtotal: totalSubtotal,
        expenses: totalExpenses,
        netProfit,
        gstCollected: totalGstCollected,
        gstPaid: totalGstPaid,
        gstLiability: totalGstCollected - totalGstPaid,
        expenseBreakdown: expenseByCategory.map((e: any) => ({
            category: e.category,
            amount: e._sum.amount || 0,
            gst: e._sum.gstAmount || 0,
            count: e._count,
        })),
    });
}
