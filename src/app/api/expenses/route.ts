import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { getMobileUser } from "@/lib/mobile/auth";

export const dynamic = "force-dynamic";

// GET /api/expenses — List expenses for current company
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

        if (!companyId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const category = searchParams.get("category");
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = 10;

        const where: any = { companyId: companyId };
        if (category && category !== "all") {
            where.category = category;
        }

        const [expenses, total] = await Promise.all([
            prisma.expense.findMany({
                where,
                orderBy: { date: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
            prisma.expense.count({ where }),
        ]);

        // Aggregations
        const aggregates = await prisma.expense.aggregate({
            where: { companyId: companyId },
            _sum: { amount: true, gstAmount: true },
        });

        return NextResponse.json({
            expenses,
            total,
            page,
            pageSize,
            totalAmount: aggregates._sum.amount || 0,
            totalGst: aggregates._sum.gstAmount || 0,
            currentUserRole: userRole,
        });
    } catch (error) {
        console.error("Expense list error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

// POST /api/expenses — Create a new expense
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

        if (!companyId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        if (userRole === "VIEWER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const body = await req.json();
        const { category, description, amount, gstAmount, date, receiptUrl } = body;

        if (!category || !amount) {
            return NextResponse.json({ message: "Category and amount are required" }, { status: 400 });
        }

        const expense = await prisma.expense.create({
            data: {
                companyId: companyId,
                category,
                description: description || null,
                amount: parseFloat(amount),
                gstAmount: gstAmount ? parseFloat(gstAmount) : 0,
                date: date ? new Date(date) : new Date(),
                receiptUrl: receiptUrl || null,
            },
        });

        // Also create a transaction record
        await prisma.transaction.create({
            data: {
                companyId: companyId,
                type: "EXPENSE",
                amount: parseFloat(amount),
                description: `${category}: ${description || "Expense"}`,
            },
        });

        // Invalidate Next.js cache
        // @ts-ignore
        revalidateTag(`company-data-${companyId}`);

        return NextResponse.json(expense, { status: 201 });
    } catch (error) {
        console.error("Create expense error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
