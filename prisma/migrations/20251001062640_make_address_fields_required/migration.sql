/*
  Warnings:

  - Made the column `billingAddress` on table `CRMIntake` required. This step will fail if there are existing NULL values in that column.
  - Made the column `shippingAddress` on table `CRMIntake` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "public"."CRMIntake" ALTER COLUMN "billingAddress" SET NOT NULL,
ALTER COLUMN "shippingAddress" SET NOT NULL;
