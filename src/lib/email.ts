export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailSendResult {
  sent: boolean;
  mode: "LIVE" | "SANDBOX";
  provider: string;
  messageId: string;
}

function isRealEmailKey(val?: string): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  return !/^(sandbox|your_|test_|demo_|placeholder|changeme)/i.test(trimmed);
}

export function getEmailMode(): { mode: "LIVE" | "SANDBOX"; provider: string } {
  const forceSandbox = process.env.EMAIL_MODE?.trim().toUpperCase() === "SANDBOX";
  if (!forceSandbox && isRealEmailKey(process.env.RESEND_API_KEY)) {
    return { mode: "LIVE", provider: "RESEND" };
  }
  return { mode: "SANDBOX", provider: "SANDBOX_LOG" };
}

export async function sendEmail(msg: EmailMessage): Promise<EmailSendResult> {
  const from = process.env.EMAIL_FROM || "HTechGear <no-reply@htechgear.vn>";
  const forceSandbox = process.env.EMAIL_MODE?.trim().toUpperCase() === "SANDBOX";

  // Resend API support when RESEND_API_KEY is configured and not in SANDBOX mode
  if (!forceSandbox && isRealEmailKey(process.env.RESEND_API_KEY)) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [msg.to],
          subject: msg.subject,
          html: msg.html,
          text: msg.text,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { id?: string };
        return {
          sent: true,
          mode: "LIVE",
          provider: "RESEND",
          messageId: data.id || `resend_${Date.now()}`,
        };
      }
    } catch (error) {
      console.error("[Email] Resend delivery failed, falling back to log:", error);
    }
  }

  // Sandbox fallback: safe console log without leaking secrets
  const messageId = `sandbox_email_${Date.now()}`;
  console.info(
    `[Email SANDBOX] id=${messageId} to=${msg.to} subject="${msg.subject}"`
  );
  return {
    sent: true,
    mode: "SANDBOX",
    provider: "SANDBOX_LOG",
    messageId,
  };
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderCode: string;
  total: number;
  paymentMethod: string;
}) {
  return sendEmail({
    to: params.to,
    subject: `[HTechGear] Xác nhận đơn hàng ${params.orderCode}`,
    html: `
      <h2>Cảm ơn ${params.customerName} đã đặt hàng tại HTechGear!</h2>
      <p>Mã đơn hàng: <strong>${params.orderCode}</strong></p>
      <p>Tổng thanh toán: <strong>${params.total.toLocaleString("vi-VN")}₫</strong></p>
      <p>Phương thức thanh toán: <strong>${params.paymentMethod}</strong></p>
      <p>Bạn có thể theo dõi đơn hàng bất cứ lúc nào trên website HTechGear.</p>
    `,
    text: `HTechGear - Xác nhận đơn hàng ${params.orderCode}. Tổng: ${params.total} VND. Phương thức: ${params.paymentMethod}.`,
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  fullName: string;
  resetUrl: string;
}) {
  return sendEmail({
    to: params.to,
    subject: "[HTechGear] Yêu cầu đặt lại mật khẩu",
    html: `
      <h2>Xin chào ${params.fullName},</h2>
      <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản HTechGear của bạn.</p>
      <p><a href="${params.resetUrl}">Nhấn vào đây để đặt lại mật khẩu</a> (hiệu lực trong 60 phút).</p>
      <p>Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.</p>
    `,
    text: `Đặt lại mật khẩu HTechGear: ${params.resetUrl} (hiệu lực 60 phút).`,
  });
}
