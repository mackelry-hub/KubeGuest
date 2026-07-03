CREATE TABLE "Message" (
    "id" TEXT NOT NULL,
    "author" VARCHAR(80) NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Message_createdAt_idx" ON "Message"("createdAt");
