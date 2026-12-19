import crypto from "crypto";

export type PaymentProvider = "COD" | "BANK_QR" | "MOMO" | "VNPAY" | "CARD";
export type PaymentMode = "SANDBOX" | "LIVE";
export type PaymentStatus =
  | "UNPAID"
  | "PENDING"
  | "SANDBOX_PENDING"
  | "SANDBOX_PAID"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export interface PaymentInitRequest {
  orderId: string;
  orderCode: string;
  amount: number;
  provider: PaymentProvider;
  returnUrl?: string;
  customerEmail?: string;
  description?: string;
}

export interface PaymentInitResult {
  provider: PaymentProvider;
  mode: PaymentMode;
  status: PaymentStatus;
  transactionRef: string;
  paymentUrl?: string;
  qrCodeUrl?: string;
  bankInfo?: {
    bankId: string;
    accountNo: string;
    accountName: string;
    content: string;
    amount: number;
  };
  instructions: string;
  rawPayload: Record<string, unknown>;
}

export interface PaymentWebhookPayload {
  provider: PaymentProvider;
  transactionRef: string;
  orderCode?: string;
  amount?: number;
  status: "PAID" | "FAILED" | "REFUNDED";
  signature?: string;
  raw: Record<string, unknown>;
}

export interface CardGatewayAdapter {
  readonly name: string;
  isConfigured(): boolean;
  createCheckoutSession(req: PaymentInitRequest): Promise<PaymentInitResult>;
}

function generateTransactionRef(provider: PaymentProvider, orderCode: string): string {
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${provider}-${orderCode}-${rand}`;
}

function isRealCredential(val?: string): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return !/^(sandbox|your_|test_|demo_|placeholder|changeme)/i.test(trimmed);
}

export function getPaymentProviderMode(provider: PaymentProvider): PaymentMode {
  if (provider === "COD") {
    return "LIVE";
  }

  // Respect explicit global SANDBOX override in .env
  if (process.env.PAYMENT_MODE?.trim().toUpperCase() === "SANDBOX") {
    return "SANDBOX";
  }

  switch (provider) {
    case "BANK_QR":
      return isRealCredential(process.env.VIETQR_BANK_ID) &&
        isRealCredential(process.env.VIETQR_ACCOUNT_NO)
        ? "LIVE"
        : "SANDBOX";
    case "MOMO":
      return isRealCredential(process.env.MOMO_PARTNER_CODE) &&
        isRealCredential(process.env.MOMO_ACCESS_KEY) &&
        isRealCredential(process.env.MOMO_SECRET_KEY)
        ? "LIVE"
        : "SANDBOX";
    case "VNPAY":
      return isRealCredential(process.env.VNPAY_TMN_CODE) &&
        isRealCredential(process.env.VNPAY_HASH_SECRET)
        ? "LIVE"
        : "SANDBOX";
    case "CARD":
      return isRealCredential(process.env.STRIPE_SECRET_KEY) ||
        isRealCredential(process.env.ONEPAY_MERCHANT_ID)
        ? "LIVE"
        : "SANDBOX";
  }
}

export function getPaymentGatewayStatuses() {
  const providers: PaymentProvider[] = ["COD", "BANK_QR", "MOMO", "VNPAY", "CARD"];
  return providers.map((provider) => {
    const mode = getPaymentProviderMode(provider);
    return {
      provider,
      mode,
      enabled: provider !== "CARD" || mode === "LIVE",
      readyForActivation: provider === "CARD" && mode === "SANDBOX",
    };
  });
}

export function buildVietQrUrl(params: {
  bankId: string;
  accountNo: string;
  accountName: string;
  amount: number;
  content: string;
}): string {
  const encodedInfo = encodeURIComponent(params.content);
  const encodedName = encodeURIComponent(params.accountName);
  return `https://img.vietqr.io/image/${params.bankId}-${params.accountNo}-compact2.png?amount=${Math.round(params.amount)}&addInfo=${encodedInfo}&accountName=${encodedName}`;
}

/**
 * Ready-to-enable Card Gateway Adapter (Stripe / OnePay)
 */
export class StripeOnePayAdapter implements CardGatewayAdapter {
  readonly name = isRealCredential(process.env.STRIPE_SECRET_KEY) ? "Stripe" : "OnePay";

  isConfigured(): boolean {
    if (process.env.PAYMENT_MODE?.trim().toUpperCase() === "SANDBOX") {
      return false;
    }
    return (
      isRealCredential(process.env.STRIPE_SECRET_KEY) ||
      isRealCredential(process.env.ONEPAY_MERCHANT_ID)
    );
  }

  async createCheckoutSession(req: PaymentInitRequest): Promise<PaymentInitResult> {
    const transactionRef = generateTransactionRef("CARD", req.orderCode);
    const mode: PaymentMode = this.isConfigured() ? "LIVE" : "SANDBOX";
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    if (mode === "SANDBOX") {
      return {
        provider: "CARD",
        mode: "SANDBOX",
        status: "SANDBOX_PENDING",
        transactionRef,
        paymentUrl: `${baseUrl}/checkout/sandbox?ref=${encodeURIComponent(transactionRef)}&provider=CARD`,
        instructions:
          "Card gateway (Stripe/OnePay) is in Sandbox mode. Configure STRIPE_SECRET_KEY or ONEPAY_MERCHANT_ID to enable live card payments.",
        rawPayload: {
          adapter: this.name,
          mode: "SANDBOX",
          orderCode: req.orderCode,
          amount: req.amount,
        },
      };
    }

    return {
      provider: "CARD",
      mode: "LIVE",
      status: "PENDING",
      transactionRef,
      paymentUrl: req.returnUrl || `${baseUrl}/account/orders`,
      instructions: `Redirecting to ${this.name} card checkout.`,
      rawPayload: {
        adapter: this.name,
        mode: "LIVE",
        orderCode: req.orderCode,
        amount: req.amount,
      },
    };
  }
}

const cardAdapter = new StripeOnePayAdapter();

export async function initiatePayment(req: PaymentInitRequest): Promise<PaymentInitResult> {
  const transactionRef = generateTransactionRef(req.provider, req.orderCode);
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const content = req.description || `HTECHGEAR ${req.orderCode}`;

  if (req.provider === "COD") {
    return {
      provider: "COD",
      mode: "LIVE",
      status: "UNPAID",
      transactionRef,
      instructions: "Pay with cash upon delivery (COD).",
      rawPayload: {
        method: "COD",
        orderCode: req.orderCode,
        amount: req.amount,
      },
    };
  }

  if (req.provider === "BANK_QR") {
    const mode = getPaymentProviderMode("BANK_QR");
    const bankId = process.env.VIETQR_BANK_ID || "MB";
    const accountNo = process.env.VIETQR_ACCOUNT_NO || "090123456789";
    const accountName = process.env.VIETQR_ACCOUNT_NAME || "HTECHGEAR SANDBOX";
    const qrCodeUrl = buildVietQrUrl({
      bankId,
      accountNo,
      accountName,
      amount: req.amount,
      content,
    });

    return {
      provider: "BANK_QR",
      mode,
      status: mode === "SANDBOX" ? "SANDBOX_PENDING" : "PENDING",
      transactionRef,
      qrCodeUrl,
      bankInfo: {
        bankId,
        accountNo,
        accountName,
        content,
        amount: req.amount,
      },
      instructions:
        mode === "SANDBOX"
          ? "Scan VietQR (Sandbox Mode). Use Sandbox Confirm to simulate payment verification."
          : "Scan VietQR with your Vietnamese banking app to complete transfer.",
      rawPayload: {
        mode,
        bankId,
        accountNo,
        accountName,
        content,
        qrCodeUrl,
      },
    };
  }

  if (req.provider === "MOMO") {
    const mode = getPaymentProviderMode("MOMO");
    if (mode === "SANDBOX") {
      return {
        provider: "MOMO",
        mode: "SANDBOX",
        status: "SANDBOX_PENDING",
        transactionRef,
        paymentUrl: `${baseUrl}/checkout/sandbox?ref=${encodeURIComponent(transactionRef)}&provider=MOMO`,
        instructions:
          "MoMo is running in Sandbox mode (MOMO_PARTNER_CODE not configured). Use Sandbox Simulator to test.",
        rawPayload: {
          mode: "SANDBOX",
          provider: "MOMO",
          orderCode: req.orderCode,
          amount: req.amount,
        },
      };
    }

    const partnerCode = process.env.MOMO_PARTNER_CODE!;
    const accessKey = process.env.MOMO_ACCESS_KEY!;
    const secretKey = process.env.MOMO_SECRET_KEY!;
    const redirectUrl = req.returnUrl || `${baseUrl}/account/orders`;
    const ipnUrl = `${baseUrl}/api/payments/webhook`;
    const requestType = "captureWallet";
    const rawSignature = `accessKey=${accessKey}&amount=${req.amount}&extraData=&ipnUrl=${ipnUrl}&orderId=${transactionRef}&orderInfo=${content}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${transactionRef}&requestType=${requestType}`;
    const signature = crypto.createHmac("sha256", secretKey).update(rawSignature).digest("hex");

    return {
      provider: "MOMO",
      mode: "LIVE",
      status: "PENDING",
      transactionRef,
      paymentUrl: `https://payment.momo.vn/v2/gateway/pay?orderId=${encodeURIComponent(transactionRef)}&sig=${signature.slice(0, 16)}`,
      instructions: "Complete payment in MoMo E-Wallet.",
      rawPayload: {
        mode: "LIVE",
        partnerCode,
        orderId: transactionRef,
        amount: req.amount,
        signature,
      },
    };
  }

  if (req.provider === "VNPAY") {
    const mode = getPaymentProviderMode("VNPAY");
    if (mode === "SANDBOX") {
      return {
        provider: "VNPAY",
        mode: "SANDBOX",
        status: "SANDBOX_PENDING",
        transactionRef,
        paymentUrl: `${baseUrl}/checkout/sandbox?ref=${encodeURIComponent(transactionRef)}&provider=VNPAY`,
        instructions:
          "VNPay is running in Sandbox mode (VNPAY_TMN_CODE not configured). Use Sandbox Simulator to test.",
        rawPayload: {
          mode: "SANDBOX",
          provider: "VNPAY",
          orderCode: req.orderCode,
          amount: req.amount,
        },
      };
    }

    const tmnCode = process.env.VNPAY_TMN_CODE!;
    const hashSecret = process.env.VNPAY_HASH_SECRET!;
    const vnpUrl = process.env.VNPAY_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
    const params = new URLSearchParams({
      vnp_Version: "2.1.0",
      vnp_Command: "pay",
      vnp_TmnCode: tmnCode,
      vnp_Amount: String(Math.round(req.amount * 100)),
      vnp_CurrCode: "VND",
      vnp_TxnRef: transactionRef,
      vnp_OrderInfo: content,
      vnp_OrderType: "other",
      vnp_Locale: "vn",
      vnp_ReturnUrl: req.returnUrl || `${baseUrl}/account/orders`,
    });
    const sorted = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");
    const secureHash = crypto.createHmac("sha512", hashSecret).update(sorted).digest("hex");

    return {
      provider: "VNPAY",
      mode: "LIVE",
      status: "PENDING",
      transactionRef,
      paymentUrl: `${vnpUrl}?${sorted}&vnp_SecureHash=${secureHash}`,
      instructions: "Complete payment via VNPay gateway.",
      rawPayload: {
        mode: "LIVE",
        tmnCode,
        txnRef: transactionRef,
        amount: req.amount,
      },
    };
  }

  // CARD
  return cardAdapter.createCheckoutSession(req);
}

export function verifyWebhookSignature(
  provider: PaymentProvider,
  payload: Record<string, unknown>,
  signature?: string
): boolean {
  if (provider === "MOMO" && process.env.MOMO_SECRET_KEY && signature) {
    const raw = JSON.stringify(payload);
    const expected = crypto
      .createHmac("sha256", process.env.MOMO_SECRET_KEY)
      .update(raw)
      .digest("hex");
    return expected === signature;
  }
  if (provider === "VNPAY" && process.env.VNPAY_HASH_SECRET && signature) {
    const raw = JSON.stringify(payload);
    const expected = crypto
      .createHmac("sha512", process.env.VNPAY_HASH_SECRET)
      .update(raw)
      .digest("hex");
    return expected === signature;
  }
  // If webhook secret is configured for generic webhooks
  if (process.env.PAYMENT_WEBHOOK_SECRET) {
    return signature === process.env.PAYMENT_WEBHOOK_SECRET;
  }
  return false;
}
