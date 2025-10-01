-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN "clientId" TEXT;

-- AlterTable
ALTER TABLE "public"."FiscalYear" ADD COLUMN "currentClientSeq" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "User_clientId_key" ON "public"."User"("clientId");