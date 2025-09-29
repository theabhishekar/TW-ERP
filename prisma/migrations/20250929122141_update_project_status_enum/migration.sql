-- CreateEnum
CREATE TYPE "ProjectStatus_new" AS ENUM ('RFQ_SUBMITTED', 'QUOTE_SUBMITTED', 'PAYMENT_PENDING', 'FABRICATION', 'COMPLETE', 'CLOSED');

-- AlterTable - Change columns to text first
ALTER TABLE "Project" ALTER COLUMN "status" TYPE TEXT;
ALTER TABLE "Order" ALTER COLUMN "status" TYPE TEXT;
ALTER TABLE "StatusTransition" ALTER COLUMN "fromStatus" TYPE TEXT;
ALTER TABLE "StatusTransition" ALTER COLUMN "toStatus" TYPE TEXT;

-- Update existing data to use new enum values
UPDATE "Project" SET status = 
  CASE 
    WHEN status = 'DRAFT' THEN 'RFQ_SUBMITTED'
    WHEN status = 'SUBMITTED' THEN 'RFQ_SUBMITTED'
    WHEN status = 'IN_REVIEW' THEN 'QUOTE_SUBMITTED'
    WHEN status = 'APPROVED' THEN 'PAYMENT_PENDING'
    WHEN status = 'IN_PROGRESS' THEN 'FABRICATION'
    WHEN status = 'COMPLETED' THEN 'COMPLETE'
    WHEN status = 'CANCELLED' THEN 'CLOSED'
    ELSE 'RFQ_SUBMITTED'
  END;

UPDATE "Order" SET status = 
  CASE 
    WHEN status = 'DRAFT' THEN 'RFQ_SUBMITTED'
    WHEN status = 'SUBMITTED' THEN 'RFQ_SUBMITTED'
    WHEN status = 'IN_REVIEW' THEN 'QUOTE_SUBMITTED'
    WHEN status = 'APPROVED' THEN 'PAYMENT_PENDING'
    WHEN status = 'IN_PROGRESS' THEN 'FABRICATION'
    WHEN status = 'COMPLETED' THEN 'COMPLETE'
    WHEN status = 'CANCELLED' THEN 'CLOSED'
    ELSE 'RFQ_SUBMITTED'
  END;

-- Update StatusTransition table
UPDATE "StatusTransition" SET "fromStatus" = 
  CASE 
    WHEN "fromStatus" = 'DRAFT' THEN 'RFQ_SUBMITTED'
    WHEN "fromStatus" = 'SUBMITTED' THEN 'RFQ_SUBMITTED'
    WHEN "fromStatus" = 'IN_REVIEW' THEN 'QUOTE_SUBMITTED'
    WHEN "fromStatus" = 'APPROVED' THEN 'PAYMENT_PENDING'
    WHEN "fromStatus" = 'IN_PROGRESS' THEN 'FABRICATION'
    WHEN "fromStatus" = 'COMPLETED' THEN 'COMPLETE'
    WHEN "fromStatus" = 'CANCELLED' THEN 'CLOSED'
    ELSE "fromStatus"
  END
WHERE "fromStatus" IS NOT NULL;

UPDATE "StatusTransition" SET "toStatus" = 
  CASE 
    WHEN "toStatus" = 'DRAFT' THEN 'RFQ_SUBMITTED'
    WHEN "toStatus" = 'SUBMITTED' THEN 'RFQ_SUBMITTED'
    WHEN "toStatus" = 'IN_REVIEW' THEN 'QUOTE_SUBMITTED'
    WHEN "toStatus" = 'APPROVED' THEN 'PAYMENT_PENDING'
    WHEN "toStatus" = 'IN_PROGRESS' THEN 'FABRICATION'
    WHEN "toStatus" = 'COMPLETED' THEN 'COMPLETE'
    WHEN "toStatus" = 'CANCELLED' THEN 'CLOSED'
    ELSE "toStatus"
  END;

-- Drop defaults first
ALTER TABLE "Project" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "Order" ALTER COLUMN "status" DROP DEFAULT;

-- AlterTable
ALTER TABLE "Project" ALTER COLUMN "status" TYPE "ProjectStatus_new" USING ("status"::text::"ProjectStatus_new");
ALTER TABLE "Order" ALTER COLUMN "status" TYPE "ProjectStatus_new" USING ("status"::text::"ProjectStatus_new");
ALTER TABLE "StatusTransition" ALTER COLUMN "fromStatus" TYPE "ProjectStatus_new" USING ("fromStatus"::text::"ProjectStatus_new");
ALTER TABLE "StatusTransition" ALTER COLUMN "toStatus" TYPE "ProjectStatus_new" USING ("toStatus"::text::"ProjectStatus_new");

-- Set new defaults after type change
ALTER TABLE "Project" ALTER COLUMN "status" SET DEFAULT 'RFQ_SUBMITTED'::"ProjectStatus_new";
ALTER TABLE "Order" ALTER COLUMN "status" SET DEFAULT 'RFQ_SUBMITTED'::"ProjectStatus_new";

-- DropEnum
DROP TYPE "ProjectStatus";

-- RenameEnum
ALTER TYPE "ProjectStatus_new" RENAME TO "ProjectStatus";