-- AlterTable
ALTER TABLE "public"."CRMIntake" ADD COLUMN     "zohoContactId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."OrderUpdate" ADD CONSTRAINT "OrderUpdate_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
