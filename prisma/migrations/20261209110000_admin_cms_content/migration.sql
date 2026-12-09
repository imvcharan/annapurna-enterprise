CREATE TYPE "StoryStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "StoryType" AS ENUM ('NEWS', 'IMPACT_STORY', 'CASE_STUDY');

CREATE TABLE "StoryPost" (
  "id" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "excerpt" VARCHAR(500) NOT NULL,
  "body" TEXT NOT NULL,
  "type" "StoryType" NOT NULL DEFAULT 'NEWS',
  "category" TEXT,
  "tags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "imagePath" TEXT,
  "imageAlt" TEXT,
  "seoTitle" TEXT,
  "seoDescription" TEXT,
  "status" "StoryStatus" NOT NULL DEFAULT 'DRAFT',
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "StoryPost_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Partner" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "logoPath" TEXT NOT NULL,
  "websiteUrl" TEXT,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "isVisible" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Partner_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "StoryPost_slug_key" ON "StoryPost"("slug");
CREATE INDEX "StoryPost_status_publishedAt_idx" ON "StoryPost"("status", "publishedAt");
CREATE INDEX "StoryPost_type_status_publishedAt_idx" ON "StoryPost"("type", "status", "publishedAt");
CREATE INDEX "Partner_isVisible_sortOrder_idx" ON "Partner"("isVisible", "sortOrder");

INSERT INTO "Partner" ("id", "name", "logoPath", "sortOrder", "isVisible", "updatedAt") VALUES
  ('partner-habitat-humanity', 'Habitat for Humanity', '/images/partners/cropped/1.webp', 0, true, CURRENT_TIMESTAMP),
  ('partner-aahwahan-foundation', 'Aahwahan Foundation', '/images/partners/cropped/2.webp', 1, true, CURRENT_TIMESTAMP),
  ('partner-feeding-india', 'Feeding India', '/images/partners/feeding-india.webp', 2, true, CURRENT_TIMESTAMP),
  ('partner-united-way-india', 'United Way India', '/images/partners/united-way-india.webp', 3, true, CURRENT_TIMESTAMP),
  ('partner-americares-india', 'Americares India', '/images/partners/americares-india.webp', 4, true, CURRENT_TIMESTAMP),
  ('partner-indo-global-social-service-society', 'Indo-Global Social Service Society', '/images/partners/cropped/7.webp', 5, true, CURRENT_TIMESTAMP),
  ('partner-doctors-without-borders', 'Doctors Without Borders (Médecins Sans Frontières)', '/images/partners/doctors-without-borders.webp', 6, true, CURRENT_TIMESTAMP),
  ('partner-sevalaya', 'Sevalaya', '/images/partners/cropped/9.webp', 7, true, CURRENT_TIMESTAMP),
  ('partner-adra-india', 'ADRA INDIA', '/images/partners/cropped/adra-india.webp', 8, true, CURRENT_TIMESTAMP),
  ('partner-united-way-bengaluru', 'United Way Bengaluru', '/images/partners/cropped/united-way-bengaluru.webp', 9, true, CURRENT_TIMESTAMP),
  ('partner-rise-against-hunger-india', 'Rise Against Hunger India', '/images/partners/cropped/rise-against-hunger-india.webp', 10, true, CURRENT_TIMESTAMP),
  ('partner-sarada-education-society', 'SARADA Education Society', '/images/partners/cropped/sarada-education-society.webp', 11, true, CURRENT_TIMESTAMP),
  ('partner-harmony-house', 'Harmony House', '/images/partners/cropped/harmony-house.webp', 12, true, CURRENT_TIMESTAMP),
  ('partner-swami-vivekananda-medical-mission', 'Swami Vivekananda Medical Mission', '/images/partners/cropped/swami-vivekananda-medical-mission.jpeg', 13, true, CURRENT_TIMESTAMP),
  ('partner-iom', 'IOM', '/images/partners/cropped/iom.jpeg', 14, true, CURRENT_TIMESTAMP),
  ('partner-operation-agape', 'Operation Agape', '/images/partners/cropped/operation-agape.jpeg', 15, true, CURRENT_TIMESTAMP),
  ('partner-goonj', 'Goonj', '/images/partners/cropped/goonj.jpeg', 16, true, CURRENT_TIMESTAMP),
  ('partner-goodera', 'Goodera', '/images/partners/cropped/goodera.jpeg', 17, true, CURRENT_TIMESTAMP);
