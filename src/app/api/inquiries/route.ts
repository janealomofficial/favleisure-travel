import { NextRequest, NextResponse } from "next/server";
import { inquirySchema } from "@/lib/validators/inquiry";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { sendInquiryEmails } from "@/lib/email";

// Simple per-IP rate limit: max 5 requests per hour
const rateMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateMap.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count += 1;
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a little while before trying again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid form data.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const data = parsed.data;

    // Honeypot check: silently accept to confuse bots without saving
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const supabase = createSupabasePublicClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database is not configured yet. Please set Supabase environment variables." },
        { status: 503 }
      );
    }

    const { error } = await supabase.from("inquiries").insert({
      type: data.type,
      name: data.name || null,
      email: data.email,
      phone: data.phone || null,
      destination_id: data.destination_id || null,
      tour_id: data.tour_id || null,
      travel_dates: data.travel_dates || null,
      group_size:
        typeof data.group_size === "number" && !Number.isNaN(data.group_size)
          ? data.group_size
          : null,
      budget: data.budget || null,
      message: data.message || null,
      status: "new",
    });

    if (error) {
      console.error("[Inquiry insert error]", error);
      return NextResponse.json(
        { error: "Could not save your inquiry. Please try again." },
        { status: 500 }
      );
    }

    await sendInquiryEmails({
      type: data.type,
      name: data.name,
      email: data.email,
      phone: data.phone,
      travel_dates: data.travel_dates,
      group_size: data.group_size,
      budget: data.budget,
      message: data.message,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Inquiry API error]", err);
    return NextResponse.json(
      { error: "Unexpected error. Please try again." },
      { status: 500 }
    );
  }
}
