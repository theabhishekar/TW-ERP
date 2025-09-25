/*
  Warnings:

  - You are about to drop the column `relatedRecordId` on the `SupportRequest` table. All the data in the column will be lost.
  - You are about to drop the column `relatedRecordSubType` on the `SupportRequest` table. All the data in the column will be lost.
  - You are about to drop the column `relatedRecordTitle` on the `SupportRequest` table. All the data in the column will be lost.
  - You are about to drop the column `relatedRecordType` on the `SupportRequest` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."SupportRequest_relatedRecordId_idx";

-- AlterTable
ALTER TABLE "public"."SupportRequest" DROP COLUMN "relatedRecordId",
DROP COLUMN "relatedRecordSubType",
DROP COLUMN "relatedRecordTitle",
DROP COLUMN "relatedRecordType";

-- AlterTable
ALTER TABLE "public"."User" ADD COLUMN     "isDisabled" BOOLEAN NOT NULL DEFAULT false;
