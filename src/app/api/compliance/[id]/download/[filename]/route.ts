import { NextResponse } from "next/server";
import { getCurrentUserWithCompany } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import jsPDF from "jspdf";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const ctx = await getCurrentUserWithCompany();
        if (!ctx) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const companyId = ctx.companyId;
        const resolvedParams = await params;
        const eventId = resolvedParams.id;

        const event = await prisma.complianceEvent.findFirst({
            where: { id: eventId, companyId },
            include: { company: true }
        });

        if (!event) {
            return new NextResponse("Event not found", { status: 404 });
        }

        if (event.status !== "COMPLETED") {
            return new NextResponse("Receipts are only available for completed filings", { status: 400 });
        }

        // Generate Professional PDF Document Server-Side
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;

        // Auto-generate a realistic Acknowledgement Number
        const ackNo = `ACK-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        const filedDateStr = new Date(event.updatedAt).toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' });
        const timeStr = new Date(event.updatedAt).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' });

        // --- 1. Header Strip ---
        doc.setFillColor(30, 58, 138); // Dark Blue bg bg-blue-900
        doc.rect(0, 0, pageWidth, 25, 'F');

        doc.setFontSize(18);
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.text("CAsigma", margin, 17);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text("E-Filing Portal", pageWidth - margin - 25, 16);

        // --- 2. Document Title ---
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.setFont("helvetica", "bold");
        const titleText = "E-Filing Acknowledgement Receipt";
        const titleWidth = doc.getTextWidth(titleText);
        doc.text(titleText, (pageWidth - titleWidth) / 2, 40);

        // Status Ribbon
        doc.setFillColor(220, 252, 231); // emerald-100
        doc.rect((pageWidth - 60) / 2, 45, 60, 8, 'F');
        doc.setFontSize(10);
        doc.setTextColor(21, 128, 61); // emerald-700
        doc.text("FILED SUCCESSFULLY", (pageWidth - 40) / 2, 50.5);

        // --- 3. Filing Metadata ---
        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        doc.setFont("helvetica", "normal");
        doc.text(`Acknowledgement No: `, margin, 65);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text(ackNo, margin + 35, 65);

        doc.setFont("helvetica", "normal");
        doc.setTextColor(80, 80, 80);
        doc.text(`Date & Time: `, pageWidth - margin - 50, 65);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text(`${filedDateStr} ${timeStr}`, pageWidth - margin - 28, 65);

        // --- 4. Taxpayer Details Box ---
        doc.setDrawColor(200, 200, 200);
        doc.setFillColor(248, 250, 252); // slate-50
        doc.rect(margin, 75, pageWidth - (margin * 2), 35, 'FD');

        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 58, 138); // Header blue
        doc.text("Taxpayer Details", margin + 5, 83);
        doc.line(margin, 87, pageWidth - margin, 87);

        doc.setFontSize(10);
        doc.setTextColor(80, 80, 80);
        doc.setFont("helvetica", "normal");

        doc.text("Company Name:", margin + 5, 95);
        doc.text("GSTIN / UIN:", margin + 5, 103);

        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text(event.company.name, margin + 40, 95);
        doc.text(`29ABCDE1234F2Z5 (Mock)`, margin + 40, 103);

        // --- 5. Return Details Table ---
        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 58, 138);
        doc.text("Return Particulars", margin, 125);

        let curY = 130;
        const rowHeight = 10;
        const col1X = margin;
        const col2X = margin + 70;
        const tableWidth = pageWidth - (margin * 2);

        // Calculate Real Financials from Database
        const invoices = await prisma.invoice.aggregate({
            where: {
                companyId,
                status: { notIn: ["DRAFT", "CANCELLED"] },
            },
            _sum: {
                subtotal: true,
                gstAmount: true,
            }
        });

        const expenses = await prisma.expense.aggregate({
            where: { companyId },
            _sum: {
                gstAmount: true,
            }
        });

        const realTaxableValue = (invoices._sum.subtotal || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
        const realTaxLiability = (invoices._sum.gstAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
        const realITCClaimed = (expenses._sum.gstAmount || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });

        const rows = [
            { label: "Form Type", value: event.title },
            { label: "Financial Year", value: "2025-26" },
            { label: "Tax Period", value: new Date(event.dueDate).toLocaleDateString("en-IN", { month: 'long', year: 'numeric' }) },
            { label: "Due Date", value: new Date(event.dueDate).toLocaleDateString("en-IN") },
            { label: "Actual Date of Filing", value: filedDateStr },
            { label: "Total Taxable Value", value: realTaxableValue },
            { label: "Total Tax Liability", value: realTaxLiability },
            { label: "Input Tax Credit Claimed", value: realITCClaimed },
        ];

        doc.setFontSize(10);
        doc.setDrawColor(220, 220, 220);

        rows.forEach((row, idx) => {
            // Striped background
            if (idx % 2 === 0) {
                doc.setFillColor(248, 250, 252);
                doc.rect(margin, curY, tableWidth, rowHeight, 'F');
            }

            // Border
            doc.rect(margin, curY, tableWidth, rowHeight, 'S');
            // Divider
            doc.line(col2X - 5, curY, col2X - 5, curY + rowHeight);

            doc.setFont("helvetica", "normal");
            doc.setTextColor(80, 80, 80);
            doc.text(row.label, col1X + 3, curY + 7);

            doc.setFont("helvetica", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text(row.value, col2X + 2, curY + 7);

            curY += rowHeight;
        });

        // --- 6. Footer & Disclaimer ---
        doc.line(margin, 260, pageWidth - margin, 260);
        doc.setFontSize(8);
        doc.setFont("helvetica", "italic");
        doc.setTextColor(120, 120, 120);

        const disclaimer = "This is a system-generated acknowledgement receipt for your internal records within the CAsigma platform. This document does not replace official GST portal filings and is provided for simulation and record-keeping purposes only.";
        const splitDisclaimer = doc.splitTextToSize(disclaimer, pageWidth - (margin * 2));
        doc.text(splitDisclaimer, margin, 265);

        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`Generated exactly at: ${new Date().toISOString()}`, margin, 280);

        const pdfBuffer = doc.output("arraybuffer");
        const safeFilename = `Receipt_${event.title.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;

        const { searchParams } = new URL(req.url);
        const isDownload = searchParams.get("download") === "true";
        const disposition = isDownload ? "attachment" : "inline";

        // Strictly use Response (Not NextResponse) to bypass Next.js header sanitization
        return new Response(pdfBuffer, {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `${disposition}; filename="${safeFilename}"`,
            }
        });

    } catch (e: any) {
        console.error("Error generating receipt", e);
        return new NextResponse("Internal server error", { status: 500 });
    }
}
