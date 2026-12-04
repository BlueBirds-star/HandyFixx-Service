import { NextResponse } from "next/server";
import { sendCustomerSms } from "@/lib/customer-sms";
import { notifyEnquiryWebhook } from "@/lib/n8n-enquiry-webhook";
import { consumeRateLimit, readJsonBody } from "@/lib/security";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[+0-9() .-]+$/;

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 12_288);
  if (!parsed.ok) {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }
  const body = parsed.value;

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Please check the form and try again." }, { status: 400 });
  }

  const values = body as Record<string, unknown>;
  const fullName = typeof values.fullName === "string" ? values.fullName.trim() : "";
  const email = typeof values.email === "string" ? values.email.trim() : "";
  const address = typeof values.address === "string" ? values.address.trim() : "";
  const phone = typeof values.phone === "string" ? values.phone.trim() : "";
  const jobDescription = typeof values.jobDescription === "string" ? values.jobDescription.trim() : "";
  const service = values.service;
  const isEmergency = values.isEmergency === true;
  const smsConsent = values.smsConsent === true;
  const privacyAcknowledged = values.privacyAcknowledged === true;

  if (!privacyAcknowledged) {
    return NextResponse.json({ error: "Please read and acknowledge the Privacy Notice before sending your request." }, { status: 400 });
  }

  if (
    fullName.length < 1 || fullName.length > 120 ||
    email.length > 254 || !emailPattern.test(email) ||
    address.length < 1 || address.length > 500 ||
    phone.length < 7 || phone.length > 30 || !phonePattern.test(phone) ||
    jobDescription.length < 3 || jobDescription.length > 2000 ||
    (service !== "Plumbing" && service !== "Electrical")
  ) {
    return NextResponse.json({ error: "Please check each field and try again." }, { status: 400 });
  }

  const rateLimit = await consumeRateLimit(request.headers, "enquiry", 5, 3600);
  if (rateLimit === "limited") return NextResponse.json({ error: "Too many requests were sent from this connection. Please try again later." }, { status: 429 });
  if (rateLimit === "unavailable") return NextResponse.json({ error: "Requests are temporarily unavailable. Please call or message HandyFix." }, { status: 503 });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: "Requests are temporarily unavailable. Please call or message HandyFix." }, { status: 503 });
  }

  try {
    const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/rest/v1/rpc/submit_enquiry`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        p_full_name: fullName,
        p_email: email,
        p_address: address,
        p_phone: phone,
        p_service: service,
        p_job_description: jobDescription,
        p_is_emergency: isEmergency,
        p_sms_consent: smsConsent,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ error: "We couldn’t send your request just now. Please try again or contact HandyFix." }, { status: 502 });
    }

    const code: unknown = await response.json();
    if (typeof code !== "string" || !/^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$/.test(code)) {
      return NextResponse.json({ error: "We couldn’t confirm your request. Please try again or contact HandyFix." }, { status: 502 });
    }

    const [smsStatus, adminNotificationStatus] = await Promise.all([
      sendCustomerSms({
        phone,
        consent: smsConsent,
        message: `HandyFix: We received your ${String(service).toLowerCase()} request. Tracking code: ${code}.`,
      }),
      notifyEnquiryWebhook({
        code,
        fullName,
        email,
        address,
        phone,
        service: service as "Plumbing" | "Electrical",
        jobDescription,
        isEmergency,
        smsConsent,
      }),
    ]);
    return NextResponse.json({ code, smsStatus, adminNotificationStatus }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "We couldn’t send your request just now. Please try again or contact HandyFix." }, { status: 502 });
  }
}
