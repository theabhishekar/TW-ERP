-- AlterTable
ALTER TABLE "public"."SupportRequest" ADD COLUMN     "relatedRecordId" TEXT,
ADD COLUMN     "relatedRecordSubType" TEXT,
ADD COLUMN     "relatedRecordTitle" TEXT,
ADD COLUMN     "relatedRecordType" TEXT;

-- CreateIndex
CREATE INDEX "SupportRequest_relatedRecordId_idx" ON "public"."SupportRequest"("relatedRecordId");
