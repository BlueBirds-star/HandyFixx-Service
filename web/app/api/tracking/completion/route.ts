import { NextResponse } from "next/server";
import { consumeRateLimit, readJsonBody } from "@/lib/security";

const codePattern = /^HF-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{7}$/;

export async function POST(request: Request) {
  const parsed = await readJsonBody(request, 1_024);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") {
    return NextResponse.json({ error: "Please check your response and try again." }, { status: 400 });
  }
  const values = parsed.value as Record<string, unknown>;
  const code = typeof values.code === "string" ? values.code.trim().toUpperCase() : "";
  const action = values.action;
  if (!codePattern.test(code) || (action !== "approve" && action !== "more_work")) {
    return NextResponse.json({ error: "Please check your response and try again." }, { status: 400 });
  }

  const rateLimit = await consumeRateLimit(request.headers, "tracking", 120, 600);
  if (rateLimit === "limited") return NextResponse.json({ error: "Too many updates were sent. Please try again in a few minutes." }, { status: 429 });
  if (rateLimit === "unavailable") return NextResponse.json({ error: "Approval is temporarily unavailable. Please try again shortly." }, { status: 503 });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return NextResponse.json({ error: "Approval is temporarily unavailable. Please contact HandyFix." }, { status: 503 });

  const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
  const base = `${supabaseUrl}/rest/v1/enquiries`;
  const query = new URLSearchParams({ select: "id,status", code: `eq.${code}`, limit: "1" });
  const currentResponse = await fetch(`${base}?${query}`, { headers, cache: "no-store" });
  if (!currentResponse.ok) return NextResponse.json({ error: "Your request could not be checked. Please try again." }, { status: 502 });
  const rows = (await currentResponse.json()) as { id: string; status: string }[];
  const current = rows[0];
  if (!current) return NextResponse.json({ error: "We couldn’t find a request with that tracking code." }, { status: 404 });
  if (current.status !== "approval_pending") return NextResponse.json({ error: "This request is no longer waiting for approval. Refresh the page." }, { status: 409 });

  const nextStatus = action === "approve" ? "completion_approved" : "working";
  const updateQuery = new URLSearchParams({ id: `eq.${current.id}`, status: "eq.approval_pending" });
  const updateResponse = await fetch(`${base}?${updateQuery}`, {
    method: "PATCH",
    headers: { ...headers, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ status: nextStatus }),
    cache: "no-store",
  });
  if (!updateResponse.ok) {
    const detail = await updateResponse.text();
    console.error("Customer completion response failed.", { status: updateResponse.status, nextStatus, detail: detail.slice(0, 400) });
    return NextResponse.json({ error: "Your response could not be saved. Please try again." }, { status: 409 });
  }
  const updatedRows = (await updateResponse.json()) as unknown[];
  if (!updatedRows.length) return NextResponse.json({ error: "The request changed. Refresh the page and try again." }, { status: 409 });
  return NextResponse.json({ ok: true, status: nextStatus });
}
