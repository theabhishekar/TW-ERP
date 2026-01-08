/*
  Warnings:

  - A unique constraint covering the columns `[date,employeeIdentifier]` on the table `DailyStandup` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `employeeIdentifier` to the `DailyStandup` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."DailyStandup_date_userId_key";

-- AlterTable
ALTER TABLE "public"."DailyStandup" ADD COLUMN     "employeeIdentifier" TEXT NOT NULL DEFAULT 'unknown',
ADD COLUMN     "employeeName" TEXT;

-- Update existing records with a default employee identifier (extract from JSON if available)
UPDATE "public"."DailyStandup" SET "employeeIdentifier" = 'user-' || "userId" WHERE "employeeIdentifier" = 'unknown';

-- Remove default constraint after updating existing data
ALTER TABLE "public"."DailyStandup" ALTER COLUMN "employeeIdentifier" DROP DEFAULT;

-- CreateIndex
CREATE INDEX "DailyStandup_employeeIdentifier_idx" ON "public"."DailyStandup"("employeeIdentifier");

-- CreateIndex
CREATE UNIQUE INDEX "DailyStandup_date_employeeIdentifier_key" ON "public"."DailyStandup"("date", "employeeIdentifier");
