-- AlterTable
ALTER TABLE "players" ADD COLUMN     "agreementAnnualCents" INTEGER;

-- Anyone who signed up before this column existed did so at these prices.
UPDATE "players" SET "agreementAnnualCents" = CASE "agreementYears" WHEN 4 THEN 60000 ELSE 65000 END WHERE "agreementYears" IS NOT NULL;
