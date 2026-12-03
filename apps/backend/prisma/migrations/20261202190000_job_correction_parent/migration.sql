ALTER TABLE "Job" ADD COLUMN "parentJobId" TEXT;

CREATE INDEX "Job_parentJobId_idx" ON "Job"("parentJobId");

ALTER TABLE "Job" ADD CONSTRAINT "Job_parentJobId_fkey" FOREIGN KEY ("parentJobId") REFERENCES "Job"("id") ON DELETE SET NULL ON UPDATE CASCADE;
