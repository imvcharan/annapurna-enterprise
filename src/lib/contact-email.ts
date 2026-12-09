import "server-only";
import { sendSmtpEmail } from "@/lib/smtp-email";

export const CONTACT_EMAIL = "annapurnaenterprises1965@gmail.com";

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
  await sendSmtpEmail({
    to: CONTACT_EMAIL,
    replyTo: inquiry.email,
    subject: `Website enquiry: ${inquiry.subject}`,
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
  });
}
