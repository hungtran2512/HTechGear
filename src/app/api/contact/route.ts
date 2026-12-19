import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logAudit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().trim().max(25).optional(),
  subject: z.string().trim().min(2, "Subject is required").max(150),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = contactSchema.parse(body);

    const supportEmail = process.env.SUPPORT_EMAIL || "support@htechgear.vn";
    const emailResult = await sendEmail({
      to: supportEmail,
      subject: `[Contact] ${data.subject} - ${data.name}`,
      html: `<p><strong>From:</strong> ${data.name} (${data.email}${data.phone ? `, ${data.phone}` : ""})</p><p>${data.message}</p>`,
      text: `From: ${data.name} (${data.email}) - ${data.message}`,
    });

    await logAudit({
      actorEmail: data.email,
      actorRole: "GUEST",
      action: "CONTACT_INQUIRY",
      entityType: "Contact",
      details: {
        name: data.name,
        phone: data.phone || null,
        subject: data.subject,
        message: data.message,
        emailMode: emailResult.mode,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for contacting HTechGear. We will respond shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "POST /api/contact");
  }
}
