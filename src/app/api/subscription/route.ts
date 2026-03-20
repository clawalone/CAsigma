import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { getMobileUser } from "@/lib/mobile/auth";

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

        const subscription = await prisma.subscription.findFirst({
            where: { companyId: companyId }
        });

        return NextResponse.json({
            plan: subscription?.plan || "FREE",
            status: subscription?.status || "ACTIVE"
        });
    } catch (error) {
        console.error("Subscription GET error:", error);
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
        const { plan } = body;

        // Valid plans
        if (!["FREE", "PRO", "GROWTH"].includes(plan)) {
            return NextResponse.json({ message: "Invalid plan type" }, { status: 400 });
        }

        const existing = await prisma.subscription.findFirst({
            where: { companyId: companyId }
        });

        let updated;
        if (existing) {
            updated = await prisma.subscription.update({
                where: { id: existing.id },
                data: { plan }
            });
        } else {
            updated = await prisma.subscription.create({
                data: {
                    companyId: companyId,
                    plan,
                    status: "ACTIVE",
                }
            });
        }

        return NextResponse.json(updated);
    } catch (error) {
        console.error("Subscription PUT error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
