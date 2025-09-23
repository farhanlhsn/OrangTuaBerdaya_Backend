/*
  Warnings:

  - A unique constraint covering the columns `[userId]` on the table `CompanyProfile` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId]` on the table `PreferensiKerja` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `jobId` to the `Application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Application` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `CompanyProfile` table without a default value. This is not possible if the table is not empty.
  - Added the required column `companyId` to the `JobListing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `JobListing` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `PreferensiKerja` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Application" ADD COLUMN     "jobId" INTEGER NOT NULL,
ADD COLUMN     "userId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "CompanyProfile" ADD COLUMN     "dokumenPendukung" TEXT[],
ADD COLUMN     "userId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "JobListing" ADD COLUMN     "companyId" INTEGER NOT NULL,
ADD COLUMN     "userId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Message" ALTER COLUMN "attachment" DROP NOT NULL;

-- AlterTable
ALTER TABLE "PreferensiKerja" ADD COLUMN     "userId" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "idx_app_user_id" ON "Application"("userId");

-- CreateIndex
CREATE INDEX "idx_app_job_id" ON "Application"("jobId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyProfile_userId_key" ON "CompanyProfile"("userId");

-- CreateIndex
CREATE INDEX "idx_job_company_id" ON "JobListing"("companyId");

-- CreateIndex
CREATE INDEX "idx_job_user_id" ON "JobListing"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PreferensiKerja_userId_key" ON "PreferensiKerja"("userId");

-- CreateIndex
CREATE INDEX "idx_pref_user_id" ON "PreferensiKerja"("userId");

-- AddForeignKey
ALTER TABLE "PreferensiKerja" ADD CONSTRAINT "PreferensiKerja_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanyProfile" ADD CONSTRAINT "CompanyProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobListing" ADD CONSTRAINT "JobListing_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "CompanyProfile"("companyId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobListing" ADD CONSTRAINT "JobListing_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Application" ADD CONSTRAINT "Application_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "JobListing"("jobId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "Users"("userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "Users"("userId") ON DELETE CASCADE ON UPDATE CASCADE;
