/*
  Warnings:

  - You are about to drop the column `canUpdate` on the `CRMIntake` table. All the data in the column will be lost.
  - You are about to drop the column `gst` on the `CRMIntake` table. All the data in the column will be lost.
  - You are about to drop the column `currentClientSeq` on the `FiscalYear` table. All the data in the column will be lost.
  - You are about to drop the column `comments` on the `SupportRequest` table. All the data in the column will be lost.
  - You are about to drop the column `clientId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the `ProfileUpdateRequest` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."ProfileUpdateRequest" DROP CONSTRAINT "ProfileUpdateRequest_reviewedById_fkey";

-- DropForeignKey
ALTER TABLE "public"."ProfileUpdateRequest" DROP CONSTRAINT "ProfileUpdateRequest_userId_fkey";

-- DropIndex
DROP INDEX "public"."User_clientId_key";

-- AlterTable
ALTER TABLE "public"."CRMIntake" DROP COLUMN "canUpdate",
DROP COLUMN "gst",
ALTER COLUMN "billingAddress" DROP NOT NULL,
ALTER COLUMN "shippingAddress" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."FiscalYear" DROP COLUMN "currentClientSeq";

-- AlterTable
ALTER TABLE "public"."SupportRequest" DROP COLUMN "comments";

-- AlterTable
ALTER TABLE "public"."User" DROP COLUMN "clientId";

-- DropTable
DROP TABLE "public"."ProfileUpdateRequest";

-- DropEnum
DROP TYPE "public"."ProfileUpdateStatus";
