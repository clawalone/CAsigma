import { NextResponse } from "next/server";
import { getCurrentUserWithCompany } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const ctx = await getCurrentUserWithCompany();
        if (!ctx) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }
        if (ctx.role === "VIEWER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const companyId = ctx.companyId;
        const resolvedParams = await params;
        const eventId = resolvedParams.id;

        // Verify the event belongs to this company
        const event = await prisma.complianceEvent.findFirst({
            where: { id: eventId, companyId }
        });

        if (!event) {
            return NextResponse.json({ message: "Event not found" }, { status: 404 });
        }

        const updatedEvent = await prisma.complianceEvent.update({
            where: { id: eventId },
            data: { status: "COMPLETED" }
        });

        return NextResponse.json({ message: "Marked as filed", event: updatedEvent });
    } catch (e: any) {
        console.error("Error completing compliance event", e);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
