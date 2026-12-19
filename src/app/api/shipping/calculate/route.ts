import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateShippingRates } from "@/lib/shipping";
import { handleApiError } from "@/lib/api-helpers";

const shippingCalcSchema = z.object({
  province: z.string().trim().min(1, "Province is required"),
  district: z.string().trim().min(1, "District is required"),
  ward: z.string().trim().optional(),
  weightGrams: z.number().int().positive().optional(),
  subtotal: z.number().min(0).default(0),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = shippingCalcSchema.parse(body);

    const rates = await calculateShippingRates(data);
    return NextResponse.json({ rates });
  } catch (error) {
    return handleApiError(error, "POST /api/shipping/calculate");
  }
}
