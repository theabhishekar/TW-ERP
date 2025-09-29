/*
  Warnings:

  - The values [DRAFT,SUBMITTED,IN_REVIEW,APPROVED,IN_PROGRESS,COMPLETED,CANCELLED] on the enum `ProjectStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "public"."ProjectStatus_new" AS ENUM ('RFQ_SUBMITTED', 'QUOTE_SUBMITTED', 'PAYMENT_PENDING', 'FABRICATION', 'COMPLETE', 'CLOSED');
ALTER TABLE "public"."Order" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."Project" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "public"."Project" ALTER COLUMN "status" TYPE "public"."ProjectStatus_new" USING ("status"::text::"public"."ProjectStatus_new");
ALTER TABLE "public"."StatusTransition" ALTER COLUMN "fromStatus" TYPE "public"."ProjectStatus_new" USING ("fromStatus"::text::"public"."ProjectStatus_new");
ALTER TABLE "public"."StatusTransition" ALTER COLUMN "toStatus" TYPE "public"."ProjectStatus_new" USING ("toStatus"::text::"public"."ProjectStatus_new");
ALTER TABLE "public"."Order" ALTER COLUMN "status" TYPE "public"."ProjectStatus_new" USING ("status"::text::"public"."ProjectStatus_new");
ALTER TYPE "public"."ProjectStatus" RENAME TO "ProjectStatus_old";
ALTER TYPE "public"."ProjectStatus_new" RENAME TO "ProjectStatus";
DROP TYPE "public"."ProjectStatus_old";
ALTER TABLE "public"."Order" ALTER COLUMN "status" SET DEFAULT 'RFQ_SUBMITTED';
ALTER TABLE "public"."Project" ALTER COLUMN "status" SET DEFAULT 'RFQ_SUBMITTED';
COMMIT;

-- AlterTable
ALTER TABLE "public"."Order" ALTER COLUMN "status" SET DEFAULT 'RFQ_SUBMITTED';

-- AlterTable
ALTER TABLE "public"."Project" ALTER COLUMN "status" SET DEFAULT 'RFQ_SUBMITTED';
