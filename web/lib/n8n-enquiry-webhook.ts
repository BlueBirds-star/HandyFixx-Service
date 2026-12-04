export type EnquiryWebhookStatus = "submitted" | "failed" | "not_configured";

type EnquiryWebhookPayload = {
  code: string;
  fullName: string;
  email: string;
  address: string;
  phone: string;
  service: "Plumbing" | "Electrical";
  jobDescription: string;
  isEmergency: boolean;
  smsConsent: boolean;
};

export async function notifyEnquiryWebhook(payload: EnquiryWebhookPayload): Promise<EnquiryWebhookStatus> {
  const configuredUrl = process.env.N8N_ENQUIRY_WEBHOOK_URL?.trim();
  if (!configuredUrl) return "not_configured";

  let endpoint: URL;
  try {
    endpoint = new URL(configuredUrl);
    if (
      endpoint.protocol !== "https:" ||
      endpoint.hostname !== "akpusemma.app.n8n.cloud" ||
      !/^\/webhook\/[\w-]+\/?$/.test(endpoint.pathname) ||
      endpoint.username || endpoint.password
    ) return "not_configured";
  } catch {
    return "not_configured";
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "enquiry.created",
        idempotencyKey: payload.code,
        ...payload,
        trackingPath: `/track/${payload.code}`,
        submittedAt: new Date().toISOString(),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    return response.ok ? "submitted" : "failed";
  } catch {
    return "failed";
  }
}
