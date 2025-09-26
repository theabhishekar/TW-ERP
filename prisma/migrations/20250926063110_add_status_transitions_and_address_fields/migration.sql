-- CreateTable
CREATE TABLE "public"."StatusTransition" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "fromStatus" "public"."ProjectStatus",
    "toStatus" "public"."ProjectStatus" NOT NULL,
    "changedById" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StatusTransition_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StatusTransition_projectId_idx" ON "public"."StatusTransition"("projectId");

-- CreateIndex
CREATE INDEX "StatusTransition_changedById_idx" ON "public"."StatusTransition"("changedById");

-- AddForeignKey
ALTER TABLE "public"."StatusTransition" ADD CONSTRAINT "StatusTransition_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "public"."Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StatusTransition" ADD CONSTRAINT "StatusTransition_changedById_fkey" FOREIGN KEY ("changedById") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
