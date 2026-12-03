export type CustomerSmsStatus = "submitted" | "failed" | "not_configured" | "not_consented";

type SendCustomerSmsOptions = {
  phone: string;
  consent: boolean;
  message: string;
};

function normalizeNigerianPhone(phone: string): string | null {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0")) digits = `234${digits.slice(1)}`;
  else if (digits.length === 10) digits = `234${digits}`;
  return /^234(?:70|71|80|81|90|91)\d{8}$/.test(digits) ? digits : null;
}

export async function sendCustomerSms({ phone, consent, message }: SendCustomerSmsOptions): Promise<CustomerSmsStatus> {
  if (!consent) return "not_consented";

  const apiKey = process.env.TERMII_API_KEY?.trim();
  const senderId = process.env.TERMII_SENDER_ID?.trim();
  const baseUrl = process.env.TERMII_API_BASE_URL?.trim();
  if (!apiKey || !senderId || !baseUrl) return "not_configured";
  if (senderId.length < 3 || senderId.length > 11) return "not_configured";

  const recipient = normalizeNigerianPhone(phone);
  if (!recipient) return "failed";

  let endpoint: URL;
  try {
    endpoint = new URL("/api/sms/send", baseUrl);
    if (endpoint.protocol !== "https:" || !(endpoint.hostname === "termii.com" || endpoint.hostname.endsWith(".termii.com"))) return "not_configured";
  } catch {
    return "not_configured";
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        to: recipient,
        from: senderId,
        sms: message,
        type: "plain",
        channel: "dnd",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return "failed";
    const result: unknown = await response.json();
    if (!result || typeof result !== "object") return "failed";
    const payload = result as { code?: unknown; message_id?: unknown; message_id_str?: unknown };
    return payload.code === "ok" || typeof payload.message_id === "string" || typeof payload.message_id_str === "string"
      ? "submitted"
      : "failed";
  } catch {
    return "failed";
  }
}

export function customerStatusSms(code: string, status: string): string | null {
  const messages: Record<string, string> = {
    accepted: "HandyFix accepted your request.",
    assigned: "A technician was assigned to your HandyFix request.",
    confirmed: "Your technician accepted the HandyFix job.",
    on_the_way: "Your HandyFix technician is on the way.",
    on_site: "Your HandyFix technician has arrived on site.",
    payment_confirmed: "HandyFix confirmed payment. Work can now begin on your request.",
    working: "Work has started on your HandyFix request.",
    approval_pending: "Your technician marked the work complete. Please review it and approve completion in Track Job Progress.",
    done: "Work on your HandyFix request is complete.",
    declined: "HandyFix cannot take this request.",
    deleted: "Your HandyFix request is being deleted and will not be processed.",
  };
  const update = messages[status];
  return update ? `HandyFix ${code}: ${update}` : null;
}
