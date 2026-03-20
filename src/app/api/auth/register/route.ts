import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, password, companyName } = body;

        if (!email || !password || !companyName) {
            return NextResponse.json(
                { message: "Missing required fields" },
                { status: 400 }
            );
        }

        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: "User already exists" },
                { status: 409 }
            );
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create Company and User in a transaction
        await prisma.$transaction(async (tx: any) => {
            const company = await tx.company.create({
                data: {
                    name: companyName,
                },
            });

            const user = await tx.user.create({
                data: {
                    name,
                    email,
                    passwordHash,
                },
            });

            // Assign user as ADMIN to the newly created company
            await tx.userCompanyRole.create({
                data: {
                    userId: user.id,
                    companyId: company.id,
                    role: "ADMIN",
                },
            });
        });

        return NextResponse.json(
            { message: "User registered successfully" },
            { status: 201 }
        );
    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json(
            { message: "Server error" },
            { status: 500 }
        );
    }
}
