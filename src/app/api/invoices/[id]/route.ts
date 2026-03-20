import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";

export const dynamic = "force-dynamic";

// GET /api/invoices/[id]
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const ctx = await getCurrentUserWithCompany();
        if (!ctx) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const { id } = await params;
        const invoice = await prisma.invoice.findFirst({
            where: { id, companyId: ctx.companyId },
            include: { items: true, customer: true },
        });

        if (!invoice) return NextResponse.json({ message: "Not found" }, { status: 404 });
        return NextResponse.json({ invoice, currentUserRole: ctx.role });
    } catch (error) {
        console.error("Get invoice error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

// PUT /api/invoices/[id] — Update invoice status or details
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const ctx = await getCurrentUserWithCompany();
        if (!ctx) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        if (ctx.role === "VIEWER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const { id } = await params;
        const body = await req.json();
        const { status } = body;

        const invoice = await prisma.invoice.updateMany({
            where: { id, companyId: ctx.companyId },
            data: { status },
        });

        if (invoice.count === 0) return NextResponse.json({ message: "Not found" }, { status: 404 });

        // @ts-ignore
        revalidateTag(`company-data-${ctx.companyId}`);
        return NextResponse.json({ message: "Updated" });
    } catch (error) {
        console.error("Update invoice error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

// DELETE /api/invoices/[id]
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const ctx = await getCurrentUserWithCompany();
        if (!ctx) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        if (ctx.role === "VIEWER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const { id } = await params;
        const deleted = await prisma.invoice.deleteMany({
            where: { id, companyId: ctx.companyId },
        });

        if (deleted.count === 0) return NextResponse.json({ message: "Not found" }, { status: 404 });

        // @ts-ignore
        revalidateTag(`company-data-${ctx.companyId}`);
        return NextResponse.json({ message: "Deleted" });
    } catch (error) {
        console.error("Delete invoice error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
