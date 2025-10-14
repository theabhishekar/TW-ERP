-- CreateTable
CREATE TABLE "OrderUpdate" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "orderType" TEXT NOT NULL,
    "driveLink" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrderUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OrderUpdate_orderId_idx" ON "OrderUpdate"("orderId");
CREATE INDEX "OrderUpdate_orderType_idx" ON "OrderUpdate"("orderType");
CREATE INDEX "OrderUpdate_userId_idx" ON "OrderUpdate"("userId");