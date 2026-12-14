ALTER TABLE "MediaAsset"
  ADD COLUMN "deletingAt" TIMESTAMP(3);

ALTER TABLE "Inquiry"
  ADD COLUMN "contactEmailSentAt" TIMESTAMP(3),
  ADD COLUMN "contactEmailSendingAt" TIMESTAMP(3);
