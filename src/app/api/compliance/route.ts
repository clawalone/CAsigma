import { NextResponse } from "next/server";
import { getCurrentUserWithCompany } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { getMobileUser } from "@/lib/mobile/auth";

// Generate standard Indian GST/TDS filing deadlines for a given Date
function generateStandardDeadlines(now: Date, companyId: string) {
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-indexed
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

export async function GET(req: Request) {
    try {
        let companyId: string | null = null;
        let userRole: string = "VIEWER";
        const ctx = await getCurrentUserWithCompany();

        if (ctx) {
            companyId = ctx.companyId;
            userRole = ctx.role;
        } else {
            const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
            if (mobileUser) {
                const companyMembership = await prisma.userCompanyRole.findFirst({
                    where: { userId: mobileUser.id },
                    orderBy: { role: 'asc' },
                });
                if (companyMembership) {
                    companyId = companyMembership.companyId;
                    userRole = companyMembership.role;
                }
            }
        }

        if (!companyId) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const now = new Date();

        // 1. Fetch DB compliance events
        let dbEvents = await prisma.complianceEvent.findMany({
            where: { companyId },
            orderBy: { dueDate: 'asc' },
        });

        // 2. Auto-seed if missing for current month's GSTR-1 (basic check)
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const hasCurrentMonthGSTR1 = dbEvents.some(
            (e: any) => e.title.includes("GSTR-1") && e.dueDate > currentMonthStart
        );

        if (!hasCurrentMonthGSTR1) {
            const newEvents = generateStandardDeadlines(now, companyId);
            await prisma.complianceEvent.createMany({
                data: newEvents,
                skipDuplicates: true
            });
            // Re-fetch
            dbEvents = await prisma.complianceEvent.findMany({
                where: { companyId },
                orderBy: { dueDate: 'asc' },
            });
        }

        // 3. Update 'OVERDUE' statuses recursively if they missed it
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

        // Get real GST data for current financial year
        const [invoiceAgg, expenseAgg, recentInvoices] = await Promise.all([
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
            prisma.invoice.findMany({
                where: { companyId },
                orderBy: { createdAt: "desc" },
                take: 5,
                select: { invoiceNumber: true, total: true, createdAt: true, status: true, customer: { select: { name: true } } },
            }),
        ]);

        const gstCollected = invoiceAgg._sum.gstAmount || 0;
        const gstPaid = expenseAgg._sum.gstAmount || 0;
        const gstLiability = gstCollected - gstPaid;
        const totalInvoices = invoiceAgg._count;
        const totalExpenses = expenseAgg._count;

        // Build deadlines mapping DB fields to UI expected fields
        // Remove older filings that were marked COMPLETED more than 30 days ago to keep list clean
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

        // Calculate a responsive compliance score based on Overdue elements
        const overdueCount = deadlines.filter((d: any) => d.status === "overdue").length;
        const baseScore = 100;
        const complianceScore = Math.max(0, baseScore - (overdueCount * 25)); // Drop 25% per overdue item

        return NextResponse.json({
            gstCollected,
            gstPaid,
            gstLiability: gstLiability > 0 ? gstLiability : 0,
            totalInvoices,
            totalExpenses,
            deadlines,
            recentInvoices,
            complianceScore,
        });
    } catch (e: any) {
        console.error("Compliance error", e);
        return NextResponse.json({ message: "Error fetching compliance data" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        let companyId: string | null = null;
        let userRole: string = "VIEWER";
        const ctx = await getCurrentUserWithCompany();

        if (ctx) {
            companyId = ctx.companyId;
            userRole = ctx.role;
        } else {
            const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
            if (mobileUser) {
                const companyMembership = await prisma.userCompanyRole.findFirst({
                    where: { userId: mobileUser.id },
                    orderBy: { role: 'asc' },
                });
                if (companyMembership) {
                    companyId = companyMembership.companyId;
                    userRole = companyMembership.role;
                }
            }
        }

        if (!companyId) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }
        if (userRole === "VIEWER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const { title, description, dueDate } = await req.json();

        if (!title || !dueDate) {
            return NextResponse.json({ message: "Title and Due Date are required" }, { status: 400 });
        }

        const event = await prisma.complianceEvent.create({
            data: {
                companyId: companyId,
                title,
                description,
                dueDate: new Date(dueDate),
                status: "PENDING",
            },
        });

        return NextResponse.json(event);
    } catch (e: any) {
        console.error("Error creating compliance event", e);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
