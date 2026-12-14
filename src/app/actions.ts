"use server";

import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { FormState } from "@/lib/form-state";
import { sendContactInquiryEmail } from "@/lib/contact-email";
import { sendNewInquiryAdminNotification } from "@/lib/admin-notifications";

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(5000),
});

type InquiryEmailFields = z.infer<typeof inquirySchema>;
type SavedInquiryFields = Pick<
  InquiryEmailFields,
  "name" | "email" | "subject" | "message"
> & { phone: string | null };
const inquiryEmailClaimTimeoutMs = 10 * 60 * 1000;

function isSameInquirySubmission(
  existing: SavedInquiryFields,
  submitted: InquiryEmailFields,
) {
  return (
    existing.name === submitted.name &&
    existing.email === submitted.email &&
    existing.phone === (submitted.phone || null) &&
    existing.subject === submitted.subject &&
    existing.message === submitted.message
  );
}

function emailFieldsFromSavedInquiry(
  inquiry: SavedInquiryFields,
): InquiryEmailFields {
  return {
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone ?? "",
    subject: inquiry.subject,
    message: inquiry.message,
  };
}

function getEmailErrorDetails(error: unknown): Record<string, string | number> {
  if (!(error instanceof Error)) {
    return { name: "UnknownError" };
  }

  const redact = (value: string) =>
    [process.env.SMTP_PASSWORD, process.env.SMTP_USER, process.env.CONTACT_FROM_EMAIL]
      .filter((secret): secret is string => Boolean(secret))
      .reduce(
        (message, secret) => message.split(secret).join("[redacted]"),
        value,
      );
  const details: Record<string, string | number> = {
    name: error.name,
    message: redact(error.message),
  };

  if ("code" in error && typeof error.code === "string") {
    details.code = redact(error.code);
  }
  if ("command" in error && typeof error.command === "string") {
    details.command = redact(error.command);
  }
  if ("responseCode" in error && typeof error.responseCode === "number") {
    details.responseCode = error.responseCode;
  }
  if ("response" in error && typeof error.response === "string") {
    details.response = redact(error.response);
  }
  if ("errno" in error && typeof error.errno === "string") {
    details.errno = redact(error.errno);
  }
  if ("syscall" in error && typeof error.syscall === "string") {
    details.syscall = redact(error.syscall);
  }

  return details;
}

export async function submitInquiry(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsedSubmissionKey = z.string().uuid().safeParse(
    formData.get("submissionKey"),
  );
  const submissionKey = parsedSubmissionKey.success
    ? parsedSubmissionKey.data
    : randomUUID();
  const parsed = inquirySchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") ?? "",
    subject: formData.get("subject"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    const invalidField = parsed.error.issues[0]?.path[0];
    let error = "Please check your details and try again.";
    switch (invalidField) {
      case "name":
        error = "Please enter a name with at least 2 characters.";
        break;
      case "email":
        error = "Please enter a valid email address.";
        break;
      case "phone":
        error = "Phone number must be 40 characters or fewer.";
        break;
      case "subject":
        error = "Please enter a subject with at least 2 characters.";
        break;
      case "message":
        error = "Please enter a message with at least 10 characters.";
        break;
    }
    return { error, submissionKey };
  }

  let inquirySaved = false;
  let newInquirySaved = false;
  let emailInquiry = parsed.data;
  if (process.env.DATABASE_URL) {
    try {
      const existing = await prisma.inquiry.findUnique({
        where: { submissionKey },
      });
      if (existing) {
        if (!isSameInquirySubmission(existing, parsed.data)) {
          return {
            error:
              "This submission was already saved. Review your details before sending a new inquiry.",
            submissionKey: randomUUID(),
          };
        }
        emailInquiry = emailFieldsFromSavedInquiry(existing);
      } else {
        try {
          await prisma.inquiry.create({
            data: {
              submissionKey,
              name: parsed.data.name,
              email: parsed.data.email,
              phone: parsed.data.phone || null,
              subject: parsed.data.subject,
              details: null,
              message: parsed.data.message,
              type: "GENERAL",
            },
          });
          newInquirySaved = true;
        } catch (error) {
          if (
            !(error instanceof Prisma.PrismaClientKnownRequestError) ||
            error.code !== "P2002"
          ) {
            throw error;
          }
          const concurrentSubmission = await prisma.inquiry.findUnique({
            where: { submissionKey },
          });
          if (!concurrentSubmission) {
            throw error;
          }
          if (!isSameInquirySubmission(concurrentSubmission, parsed.data)) {
            return {
              error:
                "This submission was already saved. Review your details before sending a new inquiry.",
              submissionKey: randomUUID(),
            };
          }
          emailInquiry = emailFieldsFromSavedInquiry(concurrentSubmission);
        }
      }
      inquirySaved = true;
    } catch (error) {
      console.error(
        "Contact inquiry could not be saved.",
        error instanceof Error ? error.name : "Unknown error",
      );
    }
  }

  if (newInquirySaved) {
    try {
      await sendNewInquiryAdminNotification(emailInquiry);
    } catch (error) {
      console.error(
        "Admin inquiry notifications could not be delivered.",
        getEmailErrorDetails(error),
      );
    }
  }

  let contactEmailClaimed = false;
  if (inquirySaved && process.env.DATABASE_URL) {
    try {
      const now = new Date();
      const claim = await prisma.inquiry.updateMany({
        where: {
          submissionKey,
          contactEmailSentAt: null,
          OR: [
            { contactEmailSendingAt: null },
            {
              contactEmailSendingAt: {
                lt: new Date(now.getTime() - inquiryEmailClaimTimeoutMs),
              },
            },
          ],
        },
        data: { contactEmailSendingAt: now },
      });
      if (claim.count === 1) {
        contactEmailClaimed = true;
      } else {
        const current = await prisma.inquiry.findUnique({
          where: { submissionKey },
          select: { contactEmailSentAt: true },
        });
        if (current?.contactEmailSentAt) {
          return {
            success:
              "Thank you. Your message has already been emailed to the Annapurna Enterprises team.",
            submissionKey,
          };
        }
        return {
          error:
            "Your message is saved and its email is already being processed. Please wait before retrying.",
          submissionKey,
        };
      }
    } catch (error) {
      console.error(
        "Contact inquiry email status could not be claimed.",
        error instanceof Error ? error.name : "Unknown error",
      );
      return {
        error:
          "Your message was saved, but its email status could not be checked. Please wait before retrying.",
        submissionKey,
      };
    }
  }

  try {
    await sendContactInquiryEmail(emailInquiry);
  } catch (error) {
    console.error(
      "Contact inquiry email could not be delivered.",
      getEmailErrorDetails(error),
    );
    if (contactEmailClaimed) {
      try {
        await prisma.inquiry.updateMany({
          where: { submissionKey, contactEmailSentAt: null },
          data: { contactEmailSendingAt: null },
        });
      } catch (releaseError) {
        console.error(
          "Contact inquiry email claim could not be released.",
          releaseError instanceof Error ? releaseError.name : "Unknown error",
        );
      }
    }
    return {
      error: inquirySaved
        ? "Your message was saved, but we couldn't email it to our team. Retry safely or email annapurnaenterprises1965@gmail.com directly."
        : "We couldn't email your message to our team. Please try again or email annapurnaenterprises1965@gmail.com directly.",
      submissionKey,
    };
  }

  if (contactEmailClaimed) {
    try {
      await prisma.inquiry.updateMany({
        where: { submissionKey, contactEmailSentAt: null },
        data: {
          contactEmailSentAt: new Date(),
          contactEmailSendingAt: null,
        },
      });
    } catch (error) {
      console.error(
        "Contact inquiry email was delivered, but its status could not be saved.",
        error instanceof Error ? error.name : "Unknown error",
      );
    }
  }

  if (!inquirySaved) {
    console.error("Contact inquiry was emailed but not saved to the database.");
    return {
      success:
        "Your message was emailed to the team, but could not be saved to the inquiry dashboard.",
      submissionKey,
    };
  }

  return {
    success:
      "Thank you. Your message has been emailed to the Annapurna Enterprises team.",
    submissionKey,
  };
}
