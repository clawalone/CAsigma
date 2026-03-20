import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { getMobileUser } from "@/lib/mobile/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        let companyId: string | null = null;
        let userRole: string = "VIEWER";
        let userId: string | null = null;
        const ctx = await getCurrentUserWithCompany();

        if (ctx) {
            companyId = ctx.companyId;
            userRole = ctx.role;
            userId = ctx.userId;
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
                    userId = mobileUser.id;
                }
            }
        }

        if (!companyId || !userId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        // Enforce Admin only
        if (userRole !== "ADMIN" && userRole !== "OWNER") {
            return NextResponse.json({ message: "Only Admins can invite members." }, { status: 403 });
        }

        const body = await req.json();
        const { email, role } = body;

        if (!email || !role) {
            return NextResponse.json({ message: "Email and role are required." }, { status: 400 });
        }

        // Check if already in company (if they have an account)
        const user = await prisma.user.findUnique({ where: { email } });
        if (user) {
            const existingRole = await prisma.userCompanyRole.findUnique({
                where: {
                    userId_companyId: {
                        userId: user.id,
                        companyId: companyId
                    }
                }
            });
            if (existingRole) {
                return NextResponse.json({ message: "User is already in this company." }, { status: 400 });
            }
        }

        // Check if invite already exists
        const existingInvite = await prisma.teamInvite.findUnique({
            where: {
                email_companyId: {
                    email,
                    companyId: companyId
                }
            }
        });

        if (existingInvite && existingInvite.status === "PENDING") {
            return NextResponse.json({ message: "An invite is already pending for this email." }, { status: 400 });
        }

        // Create or Update Invite
        const newInvite = await prisma.teamInvite.upsert({
            where: {
                email_companyId: {
                    email,
                    companyId: companyId
                }
            },
            update: {
                role: role,
                status: "PENDING"
            },
            create: {
                email,
                companyId: companyId,
                role: role,
                status: "PENDING"
            }
        });

        return NextResponse.json({ message: "Invite sent successfully", invite: newInvite });

    } catch (error) {
        console.error("Team POST error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        let companyId: string | null = null;
        let userRole: string = "VIEWER";
        let currentUserId: string | null = null;
        const ctx = await getCurrentUserWithCompany();

        if (ctx) {
            companyId = ctx.companyId;
            userRole = ctx.role;
            currentUserId = ctx.userId;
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
                    currentUserId = mobileUser.id;
                }
            }
        }

        if (!companyId || !currentUserId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        if (userRole !== "ADMIN" && userRole !== "OWNER") {
            return NextResponse.json({ message: "Only Admins can modify roles." }, { status: 403 });
        }

        const body = await req.json();
        const { userId, role } = body;

        if (!userId || !role) {
            return NextResponse.json({ message: "User ID and role are required." }, { status: 400 });
        }

        // Prevent admin from demoting themselves if they are the last admin? Simplification: allow it for now.
        if (userId === currentUserId && role !== "ADMIN") {
            // Optional: guard against demoting self
        }

        const updated = await prisma.userCompanyRole.update({
            where: {
                userId_companyId: {
                    userId,
                    companyId: companyId
                }
            },
            data: { role: role }
        });

        return NextResponse.json({ message: "Role updated", updated });

    } catch (error) {
        console.error("Team PUT error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    try {
        let companyId: string | null = null;
        let userRole: string = "VIEWER";
        let currentUserId: string | null = null;
        const ctx = await getCurrentUserWithCompany();

        if (ctx) {
            companyId = ctx.companyId;
            userRole = ctx.role;
            currentUserId = ctx.userId;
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
                    currentUserId = mobileUser.id;
                }
            }
        }

        if (!companyId || !currentUserId) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        if (userRole !== "ADMIN" && userRole !== "OWNER") {
            return NextResponse.json({ message: "Only Admins can remove members." }, { status: 403 });
        }

        const body = await req.json();

        // Handle Revoking an Invite
        const url = new URL(req.url);
        if (url.searchParams.get("type") === "invite") {
            const { inviteId } = body;
            if (!inviteId) return NextResponse.json({ message: "Invite ID is required." }, { status: 400 });

            await prisma.teamInvite.delete({
                where: {
                    id: inviteId,
                    companyId: companyId // Ensure it belongs to this company
                }
            });
            return NextResponse.json({ message: "Invite revoked." });
        }

        // Handle Removing an Active Member
        const { userId } = body;

        if (!userId) {
            return NextResponse.json({ message: "User ID is required." }, { status: 400 });
        }

        if (userId === currentUserId) {
            return NextResponse.json({ message: "You cannot remove yourself." }, { status: 400 });
        }

        await prisma.userCompanyRole.delete({
            where: {
                userId_companyId: {
                    userId,
                    companyId: companyId
                }
            }
        });

        return NextResponse.json({ message: "Member removed" });

    } catch (error) {
        console.error("Team DELETE error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
