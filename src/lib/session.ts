import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { prisma } from "./prisma";
import { cookies } from "next/headers";

/**
 * Returns the current authenticated user and their primary company.
 * All API routes should use this for multi-tenant data isolation.
 */
export async function getCurrentUserWithCompany() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            companyRoles: {
                include: { company: true },
                orderBy: { role: "asc" }, // ADMIN first
            },
        },
    });

    if (!user || user.companyRoles.length === 0) {
        return null;
    }

    // Determine the active company
    const cookieStore = await cookies();
    const activeCompanyId = cookieStore.get("activeCompanyId")?.value;

    let activeRole = user.companyRoles[0]; // Default to first

    if (activeCompanyId) {
        const found = user.companyRoles.find((r: any) => r.companyId === activeCompanyId);
        if (found) {
            activeRole = found;
        }
    }

    return {
        userId: user.id,
        userName: user.name,
        email: user.email,
        companyId: activeRole.companyId,
        companyName: activeRole.company.name,
        role: activeRole.role,
        allRoles: user.companyRoles // Useful for company switcher dropdown
    };
}
