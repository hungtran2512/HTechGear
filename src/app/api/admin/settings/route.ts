import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { getPaymentGatewayStatuses } from "@/lib/payment";
import { getShippingProviderMode } from "@/lib/shipping";
import { getEmailMode } from "@/lib/email";
import { safeJsonParse } from "@/lib/format";
import { getClientIp, handleApiError } from "@/lib/api-helpers";

const updateSettingsSchema = z.object({
  settings: z.record(z.unknown()),
});

export async function GET() {
  try {
    await requireAdmin();
    const rows = await prisma.siteSetting.findMany({ orderBy: { key: "asc" } });
    const settings: Record<string, unknown> = {};
    for (const row of rows) {
      settings[row.key] = safeJsonParse(row.valueJson, row.valueJson);
    }

    return NextResponse.json({
      settings,
      integrations: {
        payments: getPaymentGatewayStatuses(),
        shipping: [
          { provider: "GHN", mode: getShippingProviderMode("GHN") },
          { provider: "GHTK", mode: getShippingProviderMode("GHTK") },
          { provider: "VIETTEL_POST", mode: getShippingProviderMode("VIETTEL_POST") },
        ],
        email: getEmailMode(),
      },
    });
  } catch (error) {
    return handleApiError(error, "GET /api/admin/settings");
  }
}

export async function PUT(req: NextRequest) {
  try {
    const actor = await requireAdmin();
    const body = await req.json();
    const { settings } = updateSettingsSchema.parse(body);

    const entries = Object.entries(settings);
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.siteSetting.upsert({
          where: { key },
          update: { valueJson: JSON.stringify(value) },
          create: { key, valueJson: JSON.stringify(value) },
        })
      )
    );

    await logAudit({
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.role,
      action: "ADMIN_SETTINGS_UPDATED",
      entityType: "SiteSetting",
      details: { keys: entries.map(([k]) => k) },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, updatedKeys: entries.map(([k]) => k) });
  } catch (error) {
    return handleApiError(error, "PUT /api/admin/settings");
  }
}

export const PATCH = PUT;
