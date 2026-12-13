-- AlterTable
ALTER TABLE "players" ADD COLUMN     "agreementYears" INTEGER,
ADD COLUMN     "agreementYearsPaid" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "nextYearDueAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "players_nextYearDueAt_idx" ON "players"("nextYearDueAt");
