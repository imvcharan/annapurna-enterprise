WITH ordered_partners AS (
  SELECT
    "id",
    (ROW_NUMBER() OVER (ORDER BY "sortOrder" ASC, "name" ASC, "id" ASC) - 1)::INTEGER AS "newSortOrder"
  FROM "Partner"
)
UPDATE "Partner" AS partner
SET "sortOrder" = ordered_partners."newSortOrder"
FROM ordered_partners
WHERE partner."id" = ordered_partners."id";

CREATE UNIQUE INDEX "Partner_sortOrder_key" ON "Partner"("sortOrder");
