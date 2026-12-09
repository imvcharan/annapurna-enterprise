import "server-only";
import { CONTACT_EMAIL } from "@/lib/contact-email";
import { prisma } from "@/lib/prisma";
import { sendSmtpEmail } from "@/lib/smtp-email";

type NewInquiry = {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
};

export async function sendNewInquiryAdminNotification(
  inquiry: NewInquiry,
): Promise<void> {
  const admins = await prisma.adminUser.findMany({
    where: {
      isActive: true,
      role: { in: ["SUPERADMIN", "ADMIN"] },
      NOT: { email: CONTACT_EMAIL },
    },
    select: { email: true },
  });
  const recipients = [
    ...new Set(admins.map((admin) => admin.email.toLowerCase())),
  ];
  if (recipients.length === 0) {
    return;
  }

  await sendSmtpEmail({
    to: recipients[0],
    bcc: recipients.slice(1),
    subject: `New website inquiry: ${inquiry.subject}`,
    text: [
      "A new website inquiry was received.",
      "",
      `Name: ${inquiry.name}`,
      `Email: ${inquiry.email}`,
      `Phone: ${inquiry.phone || "Not provided"}`,
      `Subject: ${inquiry.subject}`,
      "",
      "Message:",
      inquiry.message,
      "",
      "Sign in to the website admin dashboard to review and update its status.",
    ].join("\n"),
  });
}
