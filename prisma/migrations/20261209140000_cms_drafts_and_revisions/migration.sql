ALTER TABLE "CmsDocument" ADD COLUMN "draftContent" JSONB;

CREATE TABLE "CmsRevision" (
  "id" TEXT NOT NULL,
  "documentKey" TEXT NOT NULL,
  "content" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "actorId" TEXT,
  CONSTRAINT "CmsRevision_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CmsRevision_documentKey_createdAt_idx"
  ON "CmsRevision"("documentKey", "createdAt");

ALTER TABLE "CmsRevision"
  ADD CONSTRAINT "CmsRevision_documentKey_fkey"
  FOREIGN KEY ("documentKey") REFERENCES "CmsDocument"("key")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CmsRevision"
  ADD CONSTRAINT "CmsRevision_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "AdminUser"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
