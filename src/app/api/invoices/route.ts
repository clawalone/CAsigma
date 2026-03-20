import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWithCompany } from "@/lib/session";
import { getMobileUser } from "@/lib/mobile/auth";

export const dynamic = "force-dynamic";

// GET /api/invoices — List invoices for current company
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

        if (!companyId) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const status = searchParams.get("status");
        const search = searchParams.get("search");
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = 10;

        const where: any = { companyId: companyId };
        if (status && status !== "all") {
            where.status = status.toUpperCase();
        }
        if (search) {
            where.OR = [
                { invoiceNumber: { contains: search, mode: "insensitive" } },
                { customer: { name: { contains: search, mode: "insensitive" } } },
            ];
        }

        const [invoices, total] = await Promise.all([
            prisma.invoice.findMany({
                where,
                include: { customer: true, items: true },
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * pageSize,
                take: pageSize,
            }),
            prisma.invoice.count({ where }),
        ]);

        return NextResponse.json({ invoices, total, page, pageSize, currentUserRole: userRole });
    } catch (error) {
        console.error("Invoice list error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}

// POST /api/invoices — Create a new invoice
export async function POST(req: Request) {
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
                    orderBy: { role: 'asc' }, // Prefer OWNER over MEMBER if multiple
                });
                if (companyMembership) {
                    companyId = companyMembership.companyId;
                    userRole = companyMembership.role;
                }
            }
        }

        if (!companyId) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }
        if (userRole === "VIEWER") return NextResponse.json({ message: "Forbidden" }, { status: 403 });

        const body = await req.json();
        const { customerId, customerName, customerGst, customerAddress, invoiceNumber, issueDate, dueDate, items } = body;

        if (!invoiceNumber || !items || items.length === 0) {
            return NextResponse.json({ message: "Invoice number and items are required" }, { status: 400 });
        }

        // Create or find customer
        let customer;
        if (customerId) {
            customer = await prisma.customer.findFirst({
                where: { id: customerId, companyId: companyId },
            });
        }
        if (!customer && customerName) {
            customer = await prisma.customer.create({
                data: {
                    companyId: companyId,
                    name: customerName,
                    gstNumber: customerGst || null,
                    address: customerAddress || null,
                },
            });
        }
        if (!customer) {
            return NextResponse.json({ message: "Customer info required" }, { status: 400 });
        }

        // Calculate totals
        let subtotal = 0;
        let gstAmount = 0;
        const processedItems = items.map((item: any) => {
            const amount = item.quantity * item.unitPrice;
            const gst = amount * (item.gstRate / 100);
            subtotal += amount;
            gstAmount += gst;
            return {
                description: item.description,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                amount,
                gstRate: item.gstRate,
            };
        });

        const invoice = await prisma.invoice.create({
            data: {
                companyId: companyId,
                customerId: customer.id,
                invoiceNumber,
                issueDate: issueDate ? new Date(issueDate) : new Date(),
                dueDate: dueDate ? new Date(dueDate) : null,
                subtotal,
                gstAmount,
                total: subtotal + gstAmount,
                status: "DRAFT",
                items: {
                    create: processedItems,
                },
            },
            include: { items: true, customer: true },
        });

        // Also create a transaction record
        await prisma.transaction.create({
            data: {
                companyId: companyId,
                type: "INCOME",
                amount: subtotal + gstAmount,
                description: `Invoice ${invoiceNumber} - ${customer.name}`,
            },
        });

        // Invalidate Next.js cache for dashboard, reports, etc.
        // @ts-ignore
        revalidateTag(`company-data-${companyId}`);

        return NextResponse.json(invoice, { status: 201 });
    } catch (error) {
        console.error("Create invoice error:", error);
        return NextResponse.json({ message: "Server error" }, { status: 500 });
    }
}
