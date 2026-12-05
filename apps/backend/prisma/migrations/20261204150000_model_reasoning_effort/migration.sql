ALTER TABLE "Project"
ADD COLUMN "aiModelEfforts" JSONB NOT NULL DEFAULT '{}'::jsonb;
