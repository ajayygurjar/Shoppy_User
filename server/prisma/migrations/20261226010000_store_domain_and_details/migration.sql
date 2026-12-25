-- AlterTable
ALTER TABLE "Store" ADD COLUMN     "domain" TEXT,
ADD COLUMN     "supportEmail" TEXT,
ADD COLUMN     "tagline" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Store_domain_key" ON "Store"("domain");

