import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";

export const dynamic = "force-dynamic";

// GET /api/expenses/[id]
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const ctx = await getCurrentUserWithCompany();
        if (!ctx) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const { id } = await params;
        const expense = await prisma.expense.findFirst({
            where: { id, companyId: ctx.companyId },
        });

        if (!expense) return NextResponse.json({ message: "Not found" }, { status: 404 });
        return NextResponse.json(expense);
    } catch (error) {
        console.error("Get expense error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

// DELETE /api/expenses/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const ctx = await getCurrentUserWithCompany();
        if (!ctx) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        if (ctx.role === "VIEWER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const { id } = await params;

        // Find expense to delete its transaction optionally if needed
        const expense = await prisma.expense.findFirst({
            where: { id, companyId: ctx.companyId }
        });

        if (!expense) return NextResponse.json({ message: "Not found" }, { status: 404 });

        await prisma.expense.delete({
            where: { id }
        });

        // Invalidate Next.js cache
        // @ts-ignore
        revalidateTag(`company-data-${ctx.companyId}`);

        return NextResponse.json({ message: "Deleted" });
    } catch (error) {
        console.error("Delete expense error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
