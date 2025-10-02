-- CreateTable
CREATE TABLE "public"."SupportRequestComment" (
    "id" TEXT NOT NULL,
    "supportRequestId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupportRequestComment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SupportRequestComment_supportRequestId_idx" ON "public"."SupportRequestComment"("supportRequestId");

-- CreateIndex
CREATE INDEX "SupportRequestComment_authorId_idx" ON "public"."SupportRequestComment"("authorId");

-- CreateIndex
CREATE INDEX "SupportRequestComment_createdAt_idx" ON "public"."SupportRequestComment"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."SupportRequestComment" ADD CONSTRAINT "SupportRequestComment_supportRequestId_fkey" FOREIGN KEY ("supportRequestId") REFERENCES "public"."SupportRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."SupportRequestComment" ADD CONSTRAINT "SupportRequestComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
