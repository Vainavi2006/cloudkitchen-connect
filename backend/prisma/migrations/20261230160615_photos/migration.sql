-- CreateTable
CREATE TABLE "Photo" (
    "id" TEXT NOT NULL,
    "kitchenId" TEXT NOT NULL,
    "menuId" TEXT,
    "mime" TEXT NOT NULL,
    "bytes" BYTEA NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Photo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Photo_kitchenId_idx" ON "Photo"("kitchenId");

-- AddForeignKey
ALTER TABLE "Photo" ADD CONSTRAINT "Photo_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "Kitchen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Photo" ADD CONSTRAINT "Photo_menuId_fkey" FOREIGN KEY ("menuId") REFERENCES "MenuItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
