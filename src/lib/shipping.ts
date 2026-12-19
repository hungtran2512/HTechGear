import crypto from "crypto";

export type ShippingProvider = "GHN" | "GHTK" | "VIETTEL_POST";
export type ShippingMode = "SANDBOX" | "LIVE";

export interface ShippingQuoteInput {
  province: string;
  district: string;
  ward?: string;
  weightGrams?: number;
  subtotal: number;
}

export interface ShippingQuote {
  provider: ShippingProvider;
  providerName: string;
  mode: ShippingMode;
  fee: number;
  freeShippingApplied: boolean;
  estimatedDays: string;
  estimatedDelivery: string;
  serviceName: string;
}

export interface CreateShipmentInput {
  orderCode: string;
  provider: ShippingProvider;
  recipientName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  street: string;
  weightGrams?: number;
  codAmount: number;
  subtotal: number;
  note?: string;
}

export interface CreateShipmentResult {
  provider: ShippingProvider;
  mode: ShippingMode;
  trackingCode: string;
  fee: number;
  status: string;
  estimatedDelivery: Date;
  rawPayload: Record<string, unknown>;
}

const FREE_SHIPPING_THRESHOLD = 2_000_000; // 2,000,000 VND

const MAJOR_HUBS = [
  "ho chi minh",
  "hcm",
  "tp.hcm",
  "ha noi",
  "hanoi",
  "da nang",
  "danang",
];

function normalizeLocation(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function isMajorHub(province: string): boolean {
  const norm = normalizeLocation(province);
  return MAJOR_HUBS.some((h) => norm.includes(h));
}

function isRealCredential(val?: string): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return !/^(sandbox|your_|test_|demo_|placeholder|changeme)/i.test(trimmed);
}

export function getShippingProviderMode(provider: ShippingProvider): ShippingMode {
  // Respect explicit global SANDBOX override in .env
  if (process.env.SHIPPING_MODE?.trim().toUpperCase() === "SANDBOX") {
    return "SANDBOX";
  }

  switch (provider) {
    case "GHN":
      return isRealCredential(process.env.GHN_API_TOKEN) &&
        isRealCredential(process.env.GHN_SHOP_ID)
        ? "LIVE"
        : "SANDBOX";
    case "GHTK":
      return isRealCredential(process.env.GHTK_API_TOKEN) ? "LIVE" : "SANDBOX";
    case "VIETTEL_POST":
      return isRealCredential(process.env.VIETTEL_POST_TOKEN) ? "LIVE" : "SANDBOX";
  }
}

function computeSandboxFee(provider: ShippingProvider, input: ShippingQuoteInput): {
  fee: number;
  minDays: number;
  maxDays: number;
  serviceName: string;
  providerName: string;
} {
  const hub = isMajorHub(input.province);
  const weightKg = Math.max(0.5, (input.weightGrams ?? 1000) / 1000);
  const extraKg = Math.max(0, Math.ceil(weightKg - 1));

  if (provider === "GHN") {
    const base = hub ? 25_000 : 38_000;
    return {
      providerName: "Giao Hàng Nhanh (GHN)",
      serviceName: hub ? "GHN Express Nội Thành" : "GHN Tiêu Chuẩn Liên Tỉnh",
      fee: base + extraKg * 6_000,
      minDays: hub ? 1 : 2,
      maxDays: hub ? 2 : 4,
    };
  }

  if (provider === "GHTK") {
    const base = hub ? 22_000 : 35_000;
    return {
      providerName: "Giao Hàng Tiết Kiệm (GHTK)",
      serviceName: hub ? "GHTK Tiết Kiệm" : "GHTK Đường Bộ",
      fee: base + extraKg * 5_000,
      minDays: hub ? 1 : 3,
      maxDays: hub ? 3 : 5,
    };
  }

  const base = hub ? 28_000 : 40_000;
  return {
    providerName: "Viettel Post",
    serviceName: hub ? "VTP Chuyển Phát Nhanh" : "VTP Liên Tỉnh Toàn Quốc",
    fee: base + extraKg * 5_500,
    minDays: hub ? 1 : 2,
    maxDays: hub ? 2 : 4,
  };
}

export async function calculateShippingRates(input: ShippingQuoteInput): Promise<ShippingQuote[]> {
  const providers: ShippingProvider[] = ["GHN", "GHTK", "VIETTEL_POST"];
  const freeShippingApplied = input.subtotal >= FREE_SHIPPING_THRESHOLD;

  const quotes = await Promise.all(
    providers.map(async (provider) => {
      const mode = getShippingProviderMode(provider);
      const calc = computeSandboxFee(provider, input);
      let fee = calc.fee;

      // Live carrier hook (falls back gracefully to deterministic calc if API call fails)
      if (mode === "LIVE" && provider === "GHN" && process.env.GHN_API_URL) {
        try {
          const res = await fetch(`${process.env.GHN_API_URL}/v2/shipping-order/fee`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Token: process.env.GHN_API_TOKEN!,
              ShopId: process.env.GHN_SHOP_ID!,
            },
            body: JSON.stringify({
              weight: input.weightGrams ?? 1000,
              insurance_value: input.subtotal,
            }),
            signal: AbortSignal.timeout(4000),
          });
          if (res.ok) {
            const data = (await res.json()) as { data?: { total?: number } };
            if (typeof data?.data?.total === "number") {
              fee = data.data.total;
            }
          }
        } catch {
          // Graceful fallback to deterministic fee
        }
      }

      const finalFee = freeShippingApplied ? 0 : fee;
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + calc.maxDays);

      return {
        provider,
        providerName: calc.providerName,
        mode,
        fee: finalFee,
        freeShippingApplied,
        estimatedDays: `${calc.minDays}-${calc.maxDays} ngày`,
        estimatedDelivery: estDate.toISOString(),
        serviceName: calc.serviceName,
      };
    })
  );

  return quotes;
}

export async function calculateSingleShippingFee(
  provider: ShippingProvider,
  input: ShippingQuoteInput
): Promise<ShippingQuote> {
  const quotes = await calculateShippingRates(input);
  return quotes.find((q) => q.provider === provider) ?? quotes[0];
}

export async function createShipment(input: CreateShipmentInput): Promise<CreateShipmentResult> {
  const mode = getShippingProviderMode(input.provider);
  const quote = await calculateSingleShippingFee(input.provider, {
    province: input.province,
    district: input.district,
    ward: input.ward,
    weightGrams: input.weightGrams,
    subtotal: input.subtotal,
  });

  const prefix =
    input.provider === "GHN" ? "GHN" : input.provider === "GHTK" ? "GHTK" : "VTP";
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  const trackingCode = `${prefix}${mode === "SANDBOX" ? "SBX" : ""}${rand}`;

  return {
    provider: input.provider,
    mode,
    trackingCode,
    fee: quote.fee,
    status: "READY_TO_PICK",
    estimatedDelivery: new Date(quote.estimatedDelivery),
    rawPayload: {
      mode,
      provider: input.provider,
      orderCode: input.orderCode,
      recipientName: input.recipientName,
      phone: input.phone,
      address: `${input.street}, ${input.ward}, ${input.district}, ${input.province}`,
      codAmount: input.codAmount,
      trackingCode,
      createdAt: new Date().toISOString(),
    },
  };
}

export function mapCarrierStatusToOrderStatus(carrierStatus: string): {
  shippingStatus: string;
  orderStatus?: string;
} {
  const normalized = carrierStatus.toUpperCase();
  switch (normalized) {
    case "READY_TO_PICK":
    case "PICKING":
      return { shippingStatus: normalized, orderStatus: "PACKING" };
    case "PICKED":
    case "STORING":
    case "TRANSPORTING":
    case "DELIVERING":
    case "IN_TRANSIT":
      return { shippingStatus: normalized, orderStatus: "SHIPPING" };
    case "DELIVERED":
    case "COMPLETED":
      return { shippingStatus: "DELIVERED", orderStatus: "DELIVERED" };
    case "CANCEL":
    case "CANCELLED":
    case "RETURNED":
      return { shippingStatus: normalized, orderStatus: "CANCELLED" };
    default:
      return { shippingStatus: normalized };
  }
}

export function getNextSandboxShippingStatus(currentStatus: string): string {
  const flow = [
    "READY_TO_PICK",
    "PICKED",
    "TRANSPORTING",
    "DELIVERING",
    "DELIVERED",
  ];
  const idx = flow.indexOf(currentStatus.toUpperCase());
  if (idx === -1) return "PICKED";
  if (idx >= flow.length - 1) return "DELIVERED";
  return flow[idx + 1];
}
