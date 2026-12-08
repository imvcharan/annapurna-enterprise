import "server-only";

const CONTACT_EMAIL = "annapurnaenterprises1965@gmail.com";

type ContactInquiry = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

export async function sendContactInquiryEmail(
  inquiry: ContactInquiry,
): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const missingConfig = [
    !apiKey && "RESEND_API_KEY",
    !from && "CONTACT_FROM_EMAIL",
  ].filter((value): value is string => Boolean(value));

  if (missingConfig.length > 0) {
    throw new Error(`Missing email configuration: ${missingConfig.join(", ")}.`);
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [CONTACT_EMAIL],
      reply_to: inquiry.email,
      subject: `Website enquiry: ${inquiry.subject.replace(/[\r\n]+/g, " ")}`,
      text: [
        "New website enquiry",
        "",
        `Name: ${inquiry.name}`,
        `Email: ${inquiry.email}`,
        `Phone: ${inquiry.phone || "Not provided"}`,
        `Subject: ${inquiry.subject}`,
        "",
        "Message:",
        inquiry.message,
      ].join("\n"),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Resend returned HTTP ${response.status}.`);
  }
}
