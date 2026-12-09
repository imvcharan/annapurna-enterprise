import "server-only";
import nodemailer from "nodemailer";

type SmtpEmailInput = {
  to: string | string[];
  bcc?: string[];
  subject: string;
  text: string;
  replyTo?: string;
};

export async function sendSmtpEmail({
  to,
  bcc,
  subject,
  text,
  replyTo,
}: SmtpEmailInput): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  const portValue = process.env.SMTP_PORT?.trim();
  const secureValue = process.env.SMTP_SECURE?.trim().toLowerCase();
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  const missingConfig = [
    !host && "SMTP_HOST",
    !portValue && "SMTP_PORT",
    !secureValue && "SMTP_SECURE",
    !user && "SMTP_USER",
    !password && "SMTP_PASSWORD",
    !from && "CONTACT_FROM_EMAIL",
  ].filter((value): value is string => Boolean(value));

  if (missingConfig.length > 0) {
    throw new Error(`Missing email configuration: ${missingConfig.join(", ")}.`);
  }

  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid port number.");
  }
  if (secureValue !== "true" && secureValue !== "false") {
    throw new Error('SMTP_SECURE must be either "true" or "false".');
  }

  const secure = secureValue === "true";
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass: password },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });

  await transporter.sendMail({
    from,
    to,
    ...(bcc && bcc.length > 0 ? { bcc } : {}),
    ...(replyTo ? { replyTo } : {}),
    subject: subject.replace(/[\r\n]+/g, " "),
    text,
  });
}
