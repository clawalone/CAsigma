import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { redirect } from "next/navigation";
import ComplianceClient from "./ComplianceClient";

import { unstable_cache } from "next/cache";

function generateStandardDeadlines(now: Date, companyId: string) {
    const year = now.getFullYear();
    const month = now.getMonth();
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;

    return [
        {
            companyId,
            title: "GSTR-1 (Monthly Sales)",
            description: "Outward supplies return filed by registered taxpayers",
            dueDate: new Date(nextYear, nextMonth, 11),
            status: "PENDING" as any,
        },
        {
            companyId,
            title: "GSTR-3B (Summary Return)",
            description: "Monthly self-assessed return for tax payment",
            dueDate: new Date(nextYear, nextMonth, 20),
            status: "PENDING" as any,
        },
        {
            companyId,
            title: "TDS Payment",
            description: "Tax Deducted at Source for non-salary payments",
            dueDate: new Date(year, month, 7),
            status: "PENDING" as any,
        },
        {
            companyId,
            title: "PF/ESI Contribution",
            description: "Employee Provident Fund and ESI monthly contribution",
            dueDate: new Date(year, month, 15),
            status: "PENDING" as any,
        },
    ];
}

async function getComplianceDataFromDb(companyId: string) {
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Fetch DB compliance events
    let dbEvents = await prisma.complianceEvent.findMany({
        where: { companyId },
        orderBy: { dueDate: 'asc' },
    });

    // 2. Auto-seed if missing
    const hasCurrentMonthGSTR1 = dbEvents.some(
        (e: any) => e.title.includes("GSTR-1") && e.dueDate > currentMonthStart
    );

    if (!hasCurrentMonthGSTR1) {
        const newEvents = generateStandardDeadlines(now, companyId);
        await prisma.complianceEvent.createMany({
            data: newEvents,
            skipDuplicates: true
        });
        dbEvents = await prisma.complianceEvent.findMany({
            where: { companyId },
            orderBy: { dueDate: 'asc' },
        });
    }

    // 3. Update 'OVERDUE' statuses
    const updatePromises: any[] = [];
    dbEvents.forEach((e: any) => {
        if (e.status === "PENDING" && new Date(e.dueDate) < now) {
            updatePromises.push(
                prisma.complianceEvent.update({
                    where: { id: e.id },
                    data: { status: "OVERDUE" }
                })
            );
            e.status = "OVERDUE";
        }
    });
    if (updatePromises.length > 0) await Promise.all(updatePromises);

    // Get real GST data
    const [invoiceAgg, expenseAgg] = await Promise.all([
        prisma.invoice.aggregate({
            where: { companyId, issueDate: { gte: currentMonthStart } },
            _sum: { total: true, gstAmount: true },
            _count: true,
        }),
        prisma.expense.aggregate({
            where: { companyId, date: { gte: currentMonthStart } },
            _sum: { amount: true, gstAmount: true },
            _count: true,
        }),
    ]);

    const gstCollected = invoiceAgg._sum.gstAmount || 0;
    const gstPaid = expenseAgg._sum.gstAmount || 0;
    const gstLiability = gstCollected - gstPaid;

    const deadlines = dbEvents
        .filter((e: any) => !(e.status === "COMPLETED" && (now.getTime() - new Date(e.dueDate).getTime()) > 30 * 24 * 60 * 60 * 1000))
        .map((e: any) => {
            const dueDate = new Date(e.dueDate);
            const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

            let computedUiStatus: "overdue" | "urgent" | "upcoming" | "filed" = "upcoming";
            if (e.status === "COMPLETED") {
                computedUiStatus = "filed";
            } else if (daysUntil < 0) {
                computedUiStatus = "overdue";
            } else if (daysUntil <= 5) {
                computedUiStatus = "urgent";
            }

            return {
                id: e.id,
                name: e.title,
                description: e.description || "",
                dueDate: e.dueDate.toISOString(),
                type: e.title.includes("GSTR") ? "GST" : e.title.includes("TDS") ? "TDS" : "PF",
                daysUntil,
                status: computedUiStatus,
            };
        });

    const overdueCount = deadlines.filter((d: any) => d.status === "overdue").length;
    const complianceScore = Math.max(0, 100 - (overdueCount * 25));

    return {
        gstCollected,
        gstPaid,
        gstLiability: gstLiability > 0 ? gstLiability : 0,
        totalInvoices: invoiceAgg._count,
        totalExpenses: expenseAgg._count,
        deadlines,
        complianceScore,
    };
}

const getCachedComplianceData = (companyId: string) =>
    unstable_cache(
        async () => getComplianceDataFromDb(companyId),
        [`compliance-data-${companyId}`],
        { tags: [`company-data-${companyId}`], revalidate: 3600 }
    )();

export default async function CompliancePage() {
    const ctx = await getCurrentUserWithCompany();
    if (!ctx) redirect("/login");

    const data = await getCachedComplianceData(ctx.companyId);

    return <ComplianceClient initialData={data as any} currentUserRole={ctx.role} />;
}
