/*
  Warnings:

  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "public"."User";

-- CreateTable
CREATE TABLE "public"."Student" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StudentActivity" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "detail" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "studentId" TEXT NOT NULL,

    CONSTRAINT "StudentActivity_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."StudentActivityPhoto" (
    "id" SERIAL NOT NULL,
    "filename" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "activityId" INTEGER NOT NULL,

    CONSTRAINT "StudentActivityPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudentActivity_studentId_idx" ON "public"."StudentActivity"("studentId");

-- CreateIndex
CREATE INDEX "StudentActivity_date_idx" ON "public"."StudentActivity"("date");

-- CreateIndex
CREATE INDEX "StudentActivityPhoto_activityId_idx" ON "public"."StudentActivityPhoto"("activityId");

-- AddForeignKey
ALTER TABLE "public"."StudentActivity" ADD CONSTRAINT "StudentActivity_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "public"."Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StudentActivityPhoto" ADD CONSTRAINT "StudentActivityPhoto_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "public"."StudentActivity"("id") ON DELETE CASCADE ON UPDATE CASCADE;
