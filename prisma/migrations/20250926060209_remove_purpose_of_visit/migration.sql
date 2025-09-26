/*
  Warnings:

  - You are about to drop the column `otherPurpose` on the `CRMIntake` table. All the data in the column will be lost.
  - You are about to drop the column `purposeOfVisit` on the `CRMIntake` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."CRMIntake" DROP COLUMN "otherPurpose",
DROP COLUMN "purposeOfVisit";

-- DropEnum
DROP TYPE "public"."PurposeOfVisit";
