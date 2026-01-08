-- CreateTable
CREATE TABLE "public"."DailyStandup" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "department" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "toDo" JSONB,
    "active" JSONB,
    "blocker" JSONB,
    "done" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyStandup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DailyStandup_userId_idx" ON "public"."DailyStandup"("userId");

-- CreateIndex
CREATE INDEX "DailyStandup_date_idx" ON "public"."DailyStandup"("date");

-- CreateIndex
CREATE INDEX "DailyStandup_department_idx" ON "public"."DailyStandup"("department");

-- CreateIndex
CREATE UNIQUE INDEX "DailyStandup_date_userId_key" ON "public"."DailyStandup"("date", "userId");

-- AddForeignKey
ALTER TABLE "public"."DailyStandup" ADD CONSTRAINT "DailyStandup_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
