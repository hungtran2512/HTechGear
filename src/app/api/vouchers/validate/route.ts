import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { handleApiError } from "@/lib/api-helpers";

const validateVoucherSchema = z.object({
  code: z.string().trim().min(1, "Voucher code is required"),
  subtotal: z.number().min(0, "Subtotal must be non-negative"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, subtotal } = validateVoucherSchema.parse(body);

    const voucher = await prisma.voucher.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!voucher || !voucher.isActive) {
      return NextResponse.json(
        { valid: false, error: "Voucher code is invalid or inactive" },
        { status: 404 }
      );
    }

    if (voucher.expiresAt && voucher.expiresAt.getTime() < Date.now()) {
      return NextResponse.json(
        { valid: false, error: "Voucher has expired" },
        { status: 400 }
      );
    }

    if (voucher.usedCount >= voucher.usageLimit) {
      return NextResponse.json(
        { valid: false, error: "Voucher usage limit has been reached" },
        { status: 400 }
      );
    }

    if (subtotal < voucher.minOrderValue) {
      return NextResponse.json(
        {
          valid: false,
          error: `Minimum order value is ${voucher.minOrderValue.toLocaleString("vi-VN")} VND`,
          minOrderValue: voucher.minOrderValue,
        },
        { status: 400 }
      );
    }

    let discountAmount = 0;
    if (voucher.type === "PERCENT") {
      discountAmount = Math.round((subtotal * voucher.value) / 100);
      if (voucher.maxDiscount && discountAmount > voucher.maxDiscount) {
        discountAmount = voucher.maxDiscount;
      }
    } else {
      discountAmount = voucher.value;
    }

    discountAmount = Math.min(discountAmount, subtotal);

    return NextResponse.json({
      valid: true,
      voucher: {
        id: voucher.id,
        code: voucher.code,
        type: voucher.type,
        value: voucher.value,
        minOrderValue: voucher.minOrderValue,
        maxDiscount: voucher.maxDiscount,
      },
      discountAmount,
    });
  } catch (error) {
    return handleApiError(error, "POST /api/vouchers/validate");
  }
}
