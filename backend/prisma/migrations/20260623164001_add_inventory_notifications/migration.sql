-- CreateTable
CREATE TABLE "InventoryItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sku" TEXT NOT NULL,
    "product" TEXT NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "warehouse" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'In Stock',
    "value" REAL NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'In-App',
    "time" TEXT NOT NULL,
    "unread" BOOLEAN NOT NULL DEFAULT true
);

-- CreateIndex
CREATE UNIQUE INDEX "InventoryItem_sku_key" ON "InventoryItem"("sku");
