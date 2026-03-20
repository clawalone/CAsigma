import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { getMobileUser } from "@/lib/mobile/auth";
import { revalidateTag } from "next/cache";

export const dynamic = "force-dynamic";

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

        const company = await prisma.company.findUnique({
            where: { id: companyId }
        });

        const users = await prisma.userCompanyRole.findMany({
            where: { companyId: companyId },
            include: { user: true }
        });

        const members = users.map((u: any) => ({
            id: u.user.id,
            name: u.user.name,
            email: u.user.email,
            role: u.role
        }));

        const pendingInvites = await prisma.teamInvite.findMany({
            where: { companyId: companyId, status: "PENDING" }
        });

        return NextResponse.json({ company, members, currentUserRole: userRole, pendingInvites });
    } catch (error) {
        console.error("Settings GET error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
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
        if (userRole !== "ADMIN" && userRole !== "OWNER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const body = await req.json();
        const { name, gstNumber, bankName, bankAccountNo, bankIfsc } = body;

        const updated = await prisma.company.update({
            where: { id: companyId },
            data: {
                name: name || undefined,
                gstNumber: gstNumber !== undefined ? gstNumber : undefined,
                bankName: bankName !== undefined ? bankName : undefined,
                bankAccountNo: bankAccountNo !== undefined ? bankAccountNo : undefined,
                bankIfsc: bankIfsc !== undefined ? bankIfsc : undefined,
            }
        });

        // @ts-ignore
        revalidateTag(`company-data-${companyId}`);

        return NextResponse.json(updated);
    } catch (error) {
        console.error("Settings PUT error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
