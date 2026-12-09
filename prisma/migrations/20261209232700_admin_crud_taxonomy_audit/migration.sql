ALTER TABLE "AdminUser"
  ADD COLUMN "invitationSentAt" TIMESTAMP(3),
  ADD COLUMN "invitationAcceptedAt" TIMESTAMP(3);

UPDATE "AdminUser"
SET "invitationSentAt" = (
  SELECT max("createdAt")
  FROM "AdminAccessToken"
  WHERE "AdminAccessToken"."adminUserId" = "AdminUser"."id"
    AND "AdminAccessToken"."purpose" = 'INVITATION'
)
WHERE "invitationSentAt" IS NULL;

UPDATE "AdminUser"
SET "invitationAcceptedAt" = "createdAt"
WHERE "isActive" = true
  AND "invitationAcceptedAt" IS NULL
  AND NOT EXISTS (
    SELECT 1
    FROM "AdminAccessToken"
    WHERE "AdminAccessToken"."adminUserId" = "AdminUser"."id"
      AND "AdminAccessToken"."purpose" = 'INVITATION'
      AND "AdminAccessToken"."usedAt" IS NULL
  );

CREATE TABLE "AdminLoginAttempt" (
  "key" TEXT NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "windowStartedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "lockedUntil" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "AdminLoginAttempt_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "AdminLoginAttempt_lockedUntil_idx"
  ON "AdminLoginAttempt"("lockedUntil");

CREATE TABLE "StoryCategory" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "sortOrder" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "StoryCategory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StoryTag" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "StoryTag_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StoryPostTag" (
  "storyPostId" TEXT NOT NULL,
  "tagId" TEXT NOT NULL,
  CONSTRAINT "StoryPostTag_pkey" PRIMARY KEY ("storyPostId", "tagId")
);

WITH source AS (
  SELECT
    lower(regexp_replace(btrim("category"), '\s+', ' ', 'g')) AS normalized,
    min(regexp_replace(btrim("category"), '\s+', ' ', 'g')) AS name
  FROM "StoryPost"
  WHERE NULLIF(btrim("category"), '') IS NOT NULL
  GROUP BY 1
),
slugged AS (
  SELECT
    normalized,
    name,
    regexp_replace(
      trim(both '-' FROM regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')),
      '-+',
      '-',
      'g'
    ) AS base_slug
  FROM source
),
resolved AS (
  SELECT
    normalized,
    name,
    CASE
      WHEN base_slug = '' THEN 'category-' || substr(md5(normalized), 1, 12)
      WHEN count(*) OVER (PARTITION BY base_slug) > 1
        THEN base_slug || '-' || substr(md5(normalized), 1, 8)
      ELSE base_slug
    END AS slug,
    row_number() OVER (ORDER BY name) - 1 AS sort_order
  FROM slugged
)
INSERT INTO "StoryCategory" ("id", "name", "slug", "sortOrder", "updatedAt")
SELECT
  md5('story-category:' || normalized),
  name,
  slug,
  sort_order,
  CURRENT_TIMESTAMP
FROM resolved;

WITH source AS (
  SELECT
    lower(regexp_replace(btrim(tag), '\s+', ' ', 'g')) AS normalized,
    min(regexp_replace(btrim(tag), '\s+', ' ', 'g')) AS name
  FROM "StoryPost"
  CROSS JOIN LATERAL unnest("tags") AS tags(tag)
  WHERE NULLIF(btrim(tag), '') IS NOT NULL
  GROUP BY 1
),
slugged AS (
  SELECT
    normalized,
    name,
    regexp_replace(
      trim(both '-' FROM regexp_replace(lower(name), '[^a-z0-9]+', '-', 'g')),
      '-+',
      '-',
      'g'
    ) AS base_slug
  FROM source
),
resolved AS (
  SELECT
    normalized,
    name,
    CASE
      WHEN base_slug = '' THEN 'tag-' || substr(md5(normalized), 1, 12)
      WHEN count(*) OVER (PARTITION BY base_slug) > 1
        THEN base_slug || '-' || substr(md5(normalized), 1, 8)
      ELSE base_slug
    END AS slug
  FROM slugged
)
INSERT INTO "StoryTag" ("id", "name", "slug", "updatedAt")
SELECT
  md5('story-tag:' || normalized),
  name,
  slug,
  CURRENT_TIMESTAMP
FROM resolved;

ALTER TABLE "StoryPost" ADD COLUMN "categoryId" TEXT;

UPDATE "StoryPost" AS post
SET "categoryId" = category."id"
FROM "StoryCategory" AS category
WHERE lower(regexp_replace(btrim(post."category"), '\s+', ' ', 'g')) =
  lower(regexp_replace(btrim(category."name"), '\s+', ' ', 'g'));

INSERT INTO "StoryPostTag" ("storyPostId", "tagId")
SELECT DISTINCT post."id", tag."id"
FROM "StoryPost" AS post
CROSS JOIN LATERAL unnest(post."tags") AS tags(value)
JOIN "StoryTag" AS tag
  ON lower(regexp_replace(btrim(tags.value), '\s+', ' ', 'g')) =
     lower(regexp_replace(btrim(tag."name"), '\s+', ' ', 'g'));

ALTER TABLE "StoryPost" DROP COLUMN "category";
ALTER TABLE "StoryPost" DROP COLUMN "tags";

CREATE UNIQUE INDEX "StoryCategory_name_key" ON "StoryCategory"("name");
CREATE UNIQUE INDEX "StoryCategory_slug_key" ON "StoryCategory"("slug");
CREATE INDEX "StoryCategory_sortOrder_name_idx"
  ON "StoryCategory"("sortOrder", "name");
CREATE UNIQUE INDEX "StoryTag_name_key" ON "StoryTag"("name");
CREATE UNIQUE INDEX "StoryTag_slug_key" ON "StoryTag"("slug");
CREATE INDEX "StoryTag_name_idx" ON "StoryTag"("name");
CREATE INDEX "StoryPost_categoryId_status_publishedAt_idx"
  ON "StoryPost"("categoryId", "status", "publishedAt");
CREATE INDEX "StoryPostTag_tagId_storyPostId_idx"
  ON "StoryPostTag"("tagId", "storyPostId");

ALTER TABLE "StoryPost"
  ADD CONSTRAINT "StoryPost_categoryId_fkey"
  FOREIGN KEY ("categoryId") REFERENCES "StoryCategory"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "StoryPostTag"
  ADD CONSTRAINT "StoryPostTag_storyPostId_fkey"
  FOREIGN KEY ("storyPostId") REFERENCES "StoryPost"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StoryPostTag"
  ADD CONSTRAINT "StoryPostTag_tagId_fkey"
  FOREIGN KEY ("tagId") REFERENCES "StoryTag"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "StoryRevision" (
  "id" TEXT NOT NULL,
  "storyId" TEXT,
  "slug" TEXT NOT NULL,
  "snapshot" JSONB NOT NULL,
  "actorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StoryRevision_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StoryRevision_storyId_createdAt_idx"
  ON "StoryRevision"("storyId", "createdAt");
CREATE INDEX "StoryRevision_slug_createdAt_idx"
  ON "StoryRevision"("slug", "createdAt");

ALTER TABLE "StoryRevision"
  ADD CONSTRAINT "StoryRevision_storyId_fkey"
  FOREIGN KEY ("storyId") REFERENCES "StoryPost"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "StoryRevision"
  ADD CONSTRAINT "StoryRevision_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "AdminUser"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "StoryRedirect" (
  "fromSlug" TEXT NOT NULL,
  "toSlug" TEXT NOT NULL,
  "actorId" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StoryRedirect_pkey" PRIMARY KEY ("fromSlug")
);

CREATE INDEX "StoryRedirect_toSlug_idx" ON "StoryRedirect"("toSlug");

ALTER TABLE "StoryRedirect"
  ADD CONSTRAINT "StoryRedirect_actorId_fkey"
  FOREIGN KEY ("actorId") REFERENCES "AdminUser"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
