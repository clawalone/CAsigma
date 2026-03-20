import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { sign } from "jsonwebtoken";

// Using a fallback secret for development if NEXTAUTH_SECRET is somehow missing
const JWT_SECRET = process.env.NEXTAUTH_SECRET || "CAsigma-Super-Secret-Key";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email and password are required" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return NextResponse.json(
                { error: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Generate a JWT Token explicitly for the mobile app
        const token = sign(
            {
                id: user.id,
                email: user.email,
                name: user.name,
            },
            JWT_SECRET,
            { expiresIn: "30d" } // 30 days token expiry
        );

        return NextResponse.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
            }
        });

    } catch (error) {
        console.error("Mobile Login Error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
