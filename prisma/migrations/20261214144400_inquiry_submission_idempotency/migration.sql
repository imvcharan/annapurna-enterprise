ALTER TABLE "Inquiry"
ADD COLUMN "submissionKey" TEXT;

CREATE UNIQUE INDEX "Inquiry_submissionKey_key"
ON "Inquiry"("submissionKey");
