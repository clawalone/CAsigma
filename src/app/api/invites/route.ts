import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { cookies } from "next/headers";
import { getCurrentUserWithCompany } from "@/lib/session";
import { getMobileUser } from "@/lib/mobile/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
    try {
        let userEmail: string | null = null;
        const session = await getServerSession(authOptions);

        if (session?.user?.email) {
            userEmail = session.user.email;
        } else {
            const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
            if (mobileUser) {
                userEmail = mobileUser.email;
            }
        }

        if (!userEmail) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const pendingInvites = await prisma.teamInvite.findMany({
            where: {
                email: userEmail,
                status: "PENDING"
            },
            include: {
                company: {
                    select: { name: true, logoUrl: true }
                }
            },
            orderBy: { createdAt: "desc" }
        });

        let currentUserCtx = await getCurrentUserWithCompany();

        if (!currentUserCtx && userEmail) {
            // Mobile fallback ctx spoofing
            const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
            if (mobileUser) {
                const companyMembership = await prisma.userCompanyRole.findFirst({
                    where: { userId: mobileUser.id },
                    orderBy: { role: 'asc' },
                });
                if (companyMembership) {
                    // @ts-ignore
                    currentUserCtx = {
                        userId: mobileUser.id,
                        userName: mobileUser.name,
                        email: mobileUser.email,
                        companyId: companyMembership.companyId,
                        companyName: "Mobile Company", // Placeholder since we only need companyId for routing
                        role: companyMembership.role,
                        allRoles: []
                    };
                }
            }
        }

        return NextResponse.json({ invites: pendingInvites, currentUser: currentUserCtx });
    } catch (error) {
        console.error("Invites GET error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        let userEmail: string | null = null;
        const session = await getServerSession(authOptions);

        if (session?.user?.email) {
            userEmail = session.user.email;
        } else {
            const mobileUser = await getMobileUser(new Request(req.url, { headers: req.headers }));
            if (mobileUser) {
                userEmail = mobileUser.email;
            }
        }

        if (!userEmail) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await req.json();
        const { inviteId, action } = body; // action: "accept" | "decline"

        if (!inviteId || !action) {
            return NextResponse.json({ message: "Invite ID and action are required." }, { status: 400 });
        }

        const user = await prisma.user.findUnique({
            where: { email: userEmail }
        });

        if (!user) {
            return NextResponse.json({ message: "User not found." }, { status: 404 });
        }

        const invite = await prisma.teamInvite.findUnique({
            where: { id: inviteId }
        });

        if (!invite || invite.email !== userEmail) {
            return NextResponse.json({ message: "Invite not found or unauthorized." }, { status: 404 });
        }

        if (invite.status !== "PENDING") {
            return NextResponse.json({ message: "Invite is no longer pending." }, { status: 400 });
        }

        if (action === "decline") {
            await prisma.teamInvite.update({
                where: { id: inviteId },
                data: { status: "DECLINED" }
            });
            return NextResponse.json({ message: "Invite declined." });
        }

        if (action === "accept") {
            // Check if already in company
            const existingRole = await prisma.userCompanyRole.findUnique({
                where: {
                    userId_companyId: {
                        userId: user.id,
                        companyId: invite.companyId
                    }
                }
            });

            if (!existingRole) {
                await prisma.userCompanyRole.create({
                    data: {
                        userId: user.id,
                        companyId: invite.companyId,
                        role: invite.role
                    }
                });
            }

            // Mark invite accepted
            await prisma.teamInvite.update({
                where: { id: inviteId },
                data: { status: "ACCEPTED" }
            });

            // Set active company cookie to switch them to the new company instantly
            (await cookies()).set("activeCompanyId", invite.companyId, { path: "/" });

            return NextResponse.json({ message: "Invite accepted." });
        }

        return NextResponse.json({ message: "Invalid action." }, { status: 400 });

    } catch (error) {
        console.error("Invites POST error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
