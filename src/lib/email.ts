import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const EMAIL_FROM = process.env.EMAIL_FROM || "FavLeisure Travel <hello@favleisuretravel.com>";
const NOTIFY_EMAIL = process.env.INQUIRY_NOTIFY_EMAIL || "";

export async function sendInquiryEmails(payload: {
  type: "plan_trip" | "book_tour" | "newsletter";
  name?: string | null;
  email: string;
  phone?: string | null;
  travel_dates?: string | null;
  group_size?: number | null;
  budget?: string | null;
  message?: string | null;
}) {
  if (!resend) {
    console.info("[Email fallback] RESEND_API_KEY not set. Inquiry logged:", {
      type: payload.type,
      email: payload.email,
      name: payload.name,
    });
    return;
  }

  try {
    if (payload.type === "newsletter") {
      if (NOTIFY_EMAIL) {
        await resend.emails.send({
          from: EMAIL_FROM,
          to: NOTIFY_EMAIL,
          subject: `New newsletter subscriber: ${payload.email}`,
          text: `New subscriber: ${payload.email}`,
        });
      }
      return;
    }

    if (NOTIFY_EMAIL) {
      await resend.emails.send({
        from: EMAIL_FROM,
        to: NOTIFY_EMAIL,
        subject: `New ${payload.type === "book_tour" ? "tour booking" : "trip"} inquiry from ${payload.name || payload.email}`,
        text: [
          `Name: ${payload.name || "N/A"}`,
          `Email: ${payload.email}`,
          `Phone: ${payload.phone || "N/A"}`,
          `Travel dates: ${payload.travel_dates || "Flexible"}`,
          `Group size: ${payload.group_size ?? "N/A"}`,
          `Budget: ${payload.budget || "N/A"}`,
          `Message:\n${payload.message || "None"}`,
        ].join("\n"),
      });
    }

    await resend.emails.send({
      from: EMAIL_FROM,
      to: payload.email,
      subject: "We received your FavLeisure Travel trip inquiry",
      text: `Hi ${payload.name || "there"},\n\nWe got your message and will reply within one working day with ideas, timings, and an honest price.\n\nWarmly,\nThe FavLeisure Travel Team`,
    });
  } catch (err) {
    console.error("[Email error]", err);
  }
}
