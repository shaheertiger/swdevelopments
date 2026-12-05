// Vercel serverless function: receives the quote form and forwards the lead.
// Configure in Vercel → Project → Settings → Environment Variables:
//   RESEND_API_KEY   – API key from resend.com (email delivery)
//   LEAD_TO_EMAIL    – where leads are emailed (comma-separate for several)
//   LEAD_FROM_EMAIL  – sender on a domain verified in Resend, e.g. "Website <leads@snwdevelopments.com>"
//   LEAD_WEBHOOK_URL – optional: also POST the lead as JSON (Zapier, Make, Google Sheets, CRM…)

const FIELDS = ["name", "phone", "project", "message", "page", "gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term"];
const clean = (v, max = 2000) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const wantsJson = (req.headers.accept || "").includes("application/json");
  const reply = (status, body) => {
    if (wantsJson) return res.status(status).json(body);
    if (body.ok) { res.setHeader("Location", "/thank-you"); return res.status(303).end(); }
    return res.status(status).send("Sorry, something went wrong. Please call (306) 241-0969.");
  };

  let body = req.body || {};
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = Object.fromEntries(new URLSearchParams(body)); } }

  // Honeypot: bots fill the hidden "company" field. Pretend success.
  if (clean(body.company)) return reply(200, { ok: true });

  const lead = {};
  for (const f of FIELDS) lead[f] = clean(body[f], f === "message" ? 2000 : 200);
  if (!lead.name || lead.phone.replace(/\D/g, "").length < 7) {
    return reply(400, { ok: false, error: "Please include your name and a valid phone number." });
  }
  lead.received = new Date().toISOString();

  const { RESEND_API_KEY, LEAD_TO_EMAIL, LEAD_FROM_EMAIL, LEAD_WEBHOOK_URL } = process.env;
  const jobs = [];

  if (RESEND_API_KEY && LEAD_TO_EMAIL) {
    const rows = FIELDS.filter((f) => lead[f]).map((f) => `<tr><td style="padding:4px 12px 4px 0;color:#666">${f}</td><td style="padding:4px 0"><b>${esc(lead[f])}</b></td></tr>`).join("");
    const tel = lead.phone.replace(/[^\d+]/g, "");
    jobs.push(fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: LEAD_FROM_EMAIL || "SW Developments Website <onboarding@resend.dev>",
        to: LEAD_TO_EMAIL.split(",").map((s) => s.trim()).filter(Boolean),
        subject: `New quote request: ${lead.project || "Renovation"} — ${lead.name}`,
        html: `<h2 style="font-family:sans-serif">New website lead</h2><p style="font-family:sans-serif"><a href="tel:${esc(tel)}" style="font-size:18px">Call ${esc(lead.name)}: ${esc(lead.phone)}</a></p><table style="font-family:sans-serif;font-size:14px">${rows}</table>`,
      }),
    }).then((r) => { if (!r.ok) throw new Error(`Resend ${r.status}`); }));
  }

  if (LEAD_WEBHOOK_URL) {
    jobs.push(fetch(LEAD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
    }).then((r) => { if (!r.ok) throw new Error(`Webhook ${r.status}`); }));
  }

  if (!jobs.length) {
    // Nothing configured: keep the lead in the Vercel function logs so it isn't lost.
    console.error("LEAD (no delivery configured):", JSON.stringify(lead));
    return reply(500, { ok: false, error: "Lead delivery is not configured." });
  }

  const results = await Promise.allSettled(jobs);
  if (results.some((r) => r.status === "fulfilled")) return reply(200, { ok: true });

  console.error("LEAD (delivery failed):", JSON.stringify(lead), results.map((r) => r.reason?.message));
  return reply(502, { ok: false, error: "Could not deliver your request." });
}
