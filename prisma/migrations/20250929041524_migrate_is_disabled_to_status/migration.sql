/*
  Migration to replace isDisabled boolean with status enum
  This migration preserves existing data by mapping:
  - isDisabled = false -> status = 'ACTIVE' 
  - isDisabled = true -> status = 'SUSPENDED'
*/

-- CreateEnum
CREATE TYPE "public"."UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'INACTIVE');

-- Add the new status column with default value
ALTER TABLE "public"."User" ADD COLUMN "status" "public"."UserStatus" NOT NULL DEFAULT 'ACTIVE';

-- Migrate existing data: set status to 'SUSPENDED' where isDisabled = true
UPDATE "public"."User" SET "status" = 'SUSPENDED' WHERE "isDisabled" = true;

-- Now drop the old isDisabled column
ALTER TABLE "public"."User" DROP COLUMN "isDisabled";
