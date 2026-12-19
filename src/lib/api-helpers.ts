import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./auth";

export function getClientIp(req: NextRequest): string | null {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || null;
  }
  return req.headers.get("x-real-ip") || null;
}

export function parsePagination(searchParams: URLSearchParams, defaultLimit = 20, maxLimit = 100) {
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);
  const rawLimit = Number.parseInt(searchParams.get("limit") || String(defaultLimit), 10) || defaultLimit;
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function handleApiError(error: unknown, context?: string) {
  if (error instanceof AuthError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status }
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: error.errors.map((e) => ({
          path: e.path.join("."),
          message: e.message,
        })),
      },
      { status: 400 }
    );
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    const prismaErr = error as { code: string; meta?: Record<string, unknown> };
    if (prismaErr.code === "P2002") {
      return NextResponse.json(
        { error: "A record with this unique value already exists", meta: prismaErr.meta },
        { status: 409 }
      );
    }
    if (prismaErr.code === "P2025") {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404 }
      );
    }
    if (prismaErr.code === "P2003") {
      return NextResponse.json(
        { error: "Cannot perform operation due to related records" },
        { status: 409 }
      );
    }
  }

  console.error(`[API Error]${context ? ` (${context})` : ""}:`, error);
  return NextResponse.json(
    { error: "Internal server error" },
    { status: 500 }
  );
}
