import { Router } from "express";
import { Resend } from "resend";
import { logger } from "../lib/logger.js";

const router = Router();

function buildEmailHtml(body: Record<string, string>): string {
  const rows: [string, string][] = [
    ["Name", body.name],
    ["Email", body.email],
    ["Organization / Event", body.organization],
    ["Event Date", body.eventDate || "—"],
    ["Location + Format", body.locationFormat || "—"],
    ["Audience", body.audience || "—"],
    ["Engagement Type", body.engagementType || "—"],
    ["Budget Range", body.budgetRange || "—"],
    ["About the Event", body.eventDetails || "—"],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding:10px 16px;font-weight:600;color:#6B6B6B;font-size:13px;
                   text-transform:uppercase;letter-spacing:0.08em;white-space:nowrap;
                   vertical-align:top;border-bottom:1px solid #F0EFEB">${label}</td>
        <td style="padding:10px 16px;color:#1A1A1A;font-size:15px;
                   vertical-align:top;border-bottom:1px solid #F0EFEB">${value}</td>
      </tr>`
    )
    .join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#F5F4F0;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;
              overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
    <div style="background:#1A1A1A;padding:24px 32px">
      <p style="margin:0;font-size:12px;font-weight:600;text-transform:uppercase;
                letter-spacing:0.12em;color:#3DC3FF">Attraction by Video</p>
      <h1 style="margin:6px 0 0;font-size:22px;font-weight:700;color:#fff">
        New Speaking Inquiry
      </h1>
    </div>
    <table style="width:100%;border-collapse:collapse">
      <tbody>${rowsHtml}</tbody>
    </table>
    <div style="padding:20px 32px;background:#FAFAF8;border-top:1px solid #F0EFEB">
      <p style="margin:0;font-size:13px;color:#9B9B9B">
        Reply directly to this email to respond to ${body.name}.
      </p>
    </div>
  </div>
</body>
</html>`;
}

router.post("/public/speaking-inquiry", async (req, res) => {
  const {
    name, email, organization, eventDate,
    locationFormat, audience, engagementType,
    budgetRange, eventDetails,
  } = req.body as Record<string, string>;

  if (!name || !email || !organization) {
    res.status(400).json({ error: "Name, email, and organization are required." });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    logger.error("RESEND_API_KEY not set");
    res.status(500).json({ error: "Email service not configured." });
    return;
  }

  const resend = new Resend(apiKey);
  const body = {
    name, email, organization,
    eventDate: eventDate ?? "",
    locationFormat: locationFormat ?? "",
    audience: audience ?? "",
    engagementType: engagementType ?? "",
    budgetRange: budgetRange ?? "",
    eventDetails: eventDetails ?? "",
  };

  const { error } = await resend.emails.send({
    from: "Attraction by Video <noreply@attractionbyvideo.com>",
    to: "speaking@attractionbyvideo.com",
    replyTo: email,
    subject: `Speaking inquiry — ${organization} (${name})`,
    html: buildEmailHtml(body),
    text: [
      `New speaking inquiry from ${name} <${email}>`,
      `Organization: ${organization}`,
      `Event date: ${eventDate || "—"}`,
      `Location/format: ${locationFormat || "—"}`,
      `Audience: ${audience || "—"}`,
      `Engagement type: ${engagementType || "—"}`,
      `Budget: ${budgetRange || "—"}`,
      `About: ${eventDetails || "—"}`,
    ].join("\n"),
  });

  if (error) {
    logger.error({ error }, "Resend failed to send speaking inquiry email");
    res.status(500).json({ error: "Failed to send email. Please try again." });
    return;
  }

  logger.info({ email, organization }, "Speaking inquiry email sent via Resend");
  res.json({ ok: true });
});

export default router;
