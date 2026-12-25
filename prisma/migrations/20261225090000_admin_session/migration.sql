ALTER TABLE "User" ADD COLUMN "sessionDigest" TEXT, ADD COLUMN "sessionExpires" TIMESTAMP(3);
CREATE UNIQUE INDEX "User_sessionDigest_key" ON "User"("sessionDigest");