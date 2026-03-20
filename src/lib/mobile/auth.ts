import { NextResponse } from 'next/server';
import { verify } from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || "CAsigma-Super-Secret-Key";

export async function getMobileUser(req: Request) {
    const authHeader = req.headers.get('Authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null; // Not a mobile authenticated request
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = verify(token, JWT_SECRET) as any;

        // Double-check user still exists in DB
        const user = await prisma.user.findUnique({
            where: { id: decoded.id }
        });

        if (!user) return null;

        return user;
    } catch (e) {
        console.error("JWT Verification Failed", e);
        return null;
    }
}
