ALTER TABLE "User" ADD COLUMN "googleSub" TEXT;
CREATE UNIQUE INDEX "User_googleSub_key" ON "User"("googleSub");
CREATE TABLE "GoogleOAuthAttempt" (
  "stateHash" TEXT NOT NULL,
  "nonceHash" TEXT NOT NULL,
  "verifier" TEXT NOT NULL,
  "linkUserId" TEXT,
  "linkSessionHash" TEXT,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "GoogleOAuthAttempt_pkey" PRIMARY KEY ("stateHash")
);
CREATE INDEX "GoogleOAuthAttempt_expiresAt_idx" ON "GoogleOAuthAttempt"("expiresAt");
