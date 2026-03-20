import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { getMobileUser } from "@/lib/mobile/auth";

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
        const { companyId } = body;

        if (!companyId) {
            return NextResponse.json({ message: "Company ID is required" }, { status: 400 });
        }

        // Verify the user actually belongs to this company
        const user = await prisma.user.findUnique({
            where: { email: userEmail },
            include: { companyRoles: true }
        });
        const hasAccess = user?.companyRoles.some((role: any) => role.companyId === companyId);

        if (!hasAccess) {
            return NextResponse.json({ message: "Unauthorized for this company" }, { status: 403 });
        }

        // Set the active company cookie
        (await cookies()).set("activeCompanyId", companyId, {
            path: "/",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 30 * 24 * 60 * 60 // 30 days
        });

        return NextResponse.json({ message: "Company switched successfully" });
    } catch (error) {
        console.error("Switch company error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
