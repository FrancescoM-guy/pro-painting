import { createClient } from "npm:@supabase/supabase-js@2.119.2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.25.76";

const quoteSchema = z.object({
  requestId: z.string().uuid(),
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Enter a valid email address").max(255, "Email must be less than 255 characters"),
  phone: z.string().trim().regex(/^[0-9+().\-\s]{7,30}$/, "Enter a valid phone number"),
  message: z.string().trim().min(1, "Project details are required").max(2000, "Project details must be less than 2000 characters"),
  website: z.string().max(200).optional().default(""),
  sourcePage: z.string().trim().max(200).optional().default("/"),
});

type QuoteRecord = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  source_page: string;
  owner_notified: boolean;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const escapeHtml = (value: string) =>
  value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };
    return entities[character];
  });

function emailContent(record: QuoteRecord) {
  const text = [
    "New quote request",
    "",
    `Name: ${record.name}`,
    `Email: ${record.email}`,
    `Phone: ${record.phone}`,
    `Source page: ${record.source_page}`,
    `Submitted: ${record.created_at}`,
    "",
    "Project details:",
    record.message,
  ].join("\n");

  const rows = [
    ["Name", record.name],
    ["Email", record.email],
    ["Phone", record.phone],
    ["Source page", record.source_page],
    ["Submitted", record.created_at],
    ["Project details", record.message],
  ];

  const html = `
    <h2>New quote request</h2>
    <p>A customer submitted the quote form on the Acclaimed Painting website.</p>
    <table cellpadding="8" cellspacing="0" border="0" style="border-collapse:collapse">
      ${rows.map(([label, value]) => `
        <tr>
          <th align="left" valign="top" style="border-bottom:1px solid #ddd">${escapeHtml(label)}</th>
          <td valign="top" style="border-bottom:1px solid #ddd;white-space:pre-wrap">${escapeHtml(value)}</td>
        </tr>`).join("")}
    </table>
  `;

  return { text, html };
}

async function sendOwnerNotification(record: QuoteRecord, resendApiKey: string) {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Acclaimed Painting <estimates@acclaimed-painting.com>",
        to: ["a2acclaimedpainting85@gmail.com"],
        reply_to: record.email,
        subject: `New quote request from ${record.name}`,
        ...emailContent(record),
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Resend request failed [${response.status}]: ${errorBody}`);
      return { ok: false, status: response.status };
    }

    return { ok: true, status: response.status };
  } catch (error) {
    console.error("Resend request failed:", error instanceof Error ? error.message : "Unknown error");
    return { ok: false, status: 0 };
  }
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return json({ success: false, saved: false, error: "Method not allowed" }, 405);
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!resendApiKey || !supabaseUrl || !serviceRoleKey) {
    console.error("Quote submission is missing required server configuration");
    return json({ success: false, saved: false, error: "Quote submission is temporarily unavailable. Please try again or call us." }, 500);
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return json({ success: false, saved: false, error: "Please check your details and try again." }, 400);
  }

  const parsed = quoteSchema.safeParse(payload);
  if (!parsed.success) {
    return json({
      success: false,
      saved: false,
      error: "Please check your details and try again.",
      fields: parsed.error.flatten().fieldErrors,
    }, 400);
  }

  const input = parsed.data;

  // A hidden field that real visitors never complete. Silently accept bot submissions
  // without saving or emailing them so bots learn nothing about the filter.
  if (input.website) {
    return json({ success: true });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    let record: QuoteRecord | null = null;
    const existing = await supabase
      .from("quote_requests")
      .select("id,created_at,name,email,phone,message,source_page,owner_notified")
      .eq("id", input.requestId)
      .maybeSingle();

    if (existing.error) throw existing.error;
    record = existing.data as QuoteRecord | null;

    if (!record) {
      const inserted = await supabase
        .from("quote_requests")
        .insert({
          id: input.requestId,
          name: input.name,
          email: input.email,
          phone: input.phone,
          message: input.message,
          source_page: input.sourcePage || "/",
        })
        .select("id,created_at,name,email,phone,message,source_page,owner_notified")
        .single();

      if (inserted.error) {
        if (inserted.error.code !== "23505") throw inserted.error;
        const duplicate = await supabase
          .from("quote_requests")
          .select("id,created_at,name,email,phone,message,source_page,owner_notified")
          .eq("id", input.requestId)
          .single();
        if (duplicate.error) throw duplicate.error;
        record = duplicate.data as QuoteRecord;
      } else {
        record = inserted.data as QuoteRecord;
      }
    } else if (!record.owner_notified) {
      // If a visitor edits their details after an email failure, retrying updates
      // the same saved request instead of creating a duplicate.
      const updated = await supabase
        .from("quote_requests")
        .update({
          name: input.name,
          email: input.email,
          phone: input.phone,
          message: input.message,
          source_page: input.sourcePage || "/",
        })
        .eq("id", input.requestId)
        .select("id,created_at,name,email,phone,message,source_page,owner_notified")
        .single();
      if (updated.error) throw updated.error;
      record = updated.data as QuoteRecord;
    }

    if (!record) throw new Error("Quote request could not be saved");

    if (record.owner_notified) {
      return json({ success: true, duplicate: true });
    }

    const notification = await sendOwnerNotification(record, resendApiKey);
    if (!notification.ok) {
      await supabase
        .from("quote_requests")
        .update({
          owner_notified: false,
          notification_reason: notification.status
            ? `Resend delivery failed with status ${notification.status}`
            : "Resend delivery failed because the email service could not be reached",
        })
        .eq("id", record.id);

      return json({
        success: false,
        saved: true,
        error: "Your request was saved, but the email notification could not be sent. Please try again.",
      }, 502);
    }

    const notified = await supabase
      .from("quote_requests")
      .update({ owner_notified: true, notification_reason: null })
      .eq("id", record.id);

    if (notified.error) throw notified.error;

    return json({ success: true });
  } catch (error) {
    console.error("Quote submission failed:", error instanceof Error ? error.message : "Unknown error");
    return json({
      success: false,
      saved: false,
      error: "We could not submit your request. Please try again or call us.",
    }, 500);
  }
});
