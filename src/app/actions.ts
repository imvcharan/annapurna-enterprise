"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { FormState } from "@/lib/form-state";

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40),
  subject: z.string().trim().min(2).max(160),
  details: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10).max(5000),
});

export async function submitInquiry(
  quote: boolean,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = inquirySchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    subject: formData.get(quote ? "requirement" : "subject"),
    details: quote ? formData.get("subject") ?? "" : undefined,
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { error: "Please check your details and try again." };
  }

  if (!process.env.DATABASE_URL) {
    return { error: "The inquiry form is not configured yet. Please email us directly." };
  }

  await prisma.inquiry.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      details: parsed.data.details || null,
      message: parsed.data.message,
      type: quote ? "QUOTE" : "GENERAL",
    },
  });

  return {
    success: "Thank you. Your message has been received, and our team will be in touch.",
  };
}
