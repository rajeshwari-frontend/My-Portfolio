CREATE TABLE "RateLimit" (
  "key" TEXT PRIMARY KEY,
  "hits" INTEGER NOT NULL,
  "expires" TIMESTAMPTZ(3) NOT NULL
);
CREATE INDEX "RateLimit_expires_idx" ON "RateLimit"("expires");