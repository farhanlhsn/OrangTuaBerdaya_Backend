-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('PencariKerja', 'PemberiKerja', 'Admin');

-- CreateEnum
CREATE TYPE "ProfileStatus" AS ENUM ('DRAFT', 'INCOMPLETE', 'COMPLETE');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'ACTIVE', 'CLOSED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "GajiRange" AS ENUM ('BELOW_3JT', 'RANGE_3JT_5JT', 'RANGE_5JT_10JT', 'RANGE_10JT_20JT', 'ABOVE_20JT', 'NEGOTIABLE');

-- CreateEnum
CREATE TYPE "WorkType" AS ENUM ('FULL_TIME', 'PART_TIME', 'REMOTE', 'HYBRID', 'FLEXIBLE');

-- CreateEnum
CREATE TYPE "ScheduleType" AS ENUM ('FULL_TIME', 'PART_TIME', 'SHIFT', 'FLEXIBLE', 'ON_CALL');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'INTERVIEW_SCHEDULED', 'OFFER_MADE', 'HIRED', 'REJECTED', 'WITHDRAWN');

-- CreateEnum
CREATE TYPE "StatusHistory" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'INTERVIEW_SCHEDULED', 'INTERVIEW_COMPLETED', 'OFFER_MADE', 'OFFER_ACCEPTED', 'OFFER_REJECTED', 'HIRED', 'REJECTED', 'WITHDRAWN');

-- CreateTable
CREATE TABLE "Users" (
    "userId" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "noTelpon" TEXT NOT NULL,
    "tanggalDaftar" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statusVerifikasi" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "role" "UserRole" NOT NULL,
    "ringkasan" TEXT,
    "pengalaman" TEXT,
    "keterampilan" TEXT[],
    "Pendidikan" TEXT,
    "cvFile" TEXT,
    "statusProfil" "ProfileStatus" DEFAULT 'DRAFT',
    "ketersediaan" TEXT,
    "jabatan" TEXT,
    "departemen" TEXT,
    "updatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Users_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "PreferensiKerja" (
    "preferensiId" SERIAL NOT NULL,
    "kategoriPekerjaan" TEXT[],
    "lokasi" TEXT[],
    "tipeKerja" "WorkType" NOT NULL,
    "rentangGaji" "GajiRange" NOT NULL,
    "jadwalFleksible" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "PreferensiKerja_pkey" PRIMARY KEY ("preferensiId")
);

-- CreateTable
CREATE TABLE "CompanyProfile" (
    "companyId" SERIAL NOT NULL,
    "namaPerusahaan" TEXT NOT NULL,
    "alamat" TEXT NOT NULL,
    "logo" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "industri" TEXT NOT NULL,
    "ukuranPerusahaan" TEXT NOT NULL,
    "benefit" TEXT[],
    "website" TEXT,
    "statusVerifikasi" "VerificationStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CompanyProfile_pkey" PRIMARY KEY ("companyId")
);

-- CreateTable
CREATE TABLE "JobListing" (
    "jobId" SERIAL NOT NULL,
    "judulPosisi" TEXT NOT NULL,
    "kategori" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "persyaratan" TEXT[],
    "gaji" "GajiRange" NOT NULL,
    "lokasi" TEXT NOT NULL,
    "tipeKerja" "WorkType" NOT NULL,
    "jadwalKerja" "ScheduleType" NOT NULL,
    "tanggalPosting" TIMESTAMP(3) NOT NULL,
    "deadline" TIMESTAMP(3) NOT NULL,
    "status" "JobStatus" NOT NULL,
    "updatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "JobListing_pkey" PRIMARY KEY ("jobId")
);

-- CreateTable
CREATE TABLE "Application" (
    "applicationId" SERIAL NOT NULL,
    "tanggalLamaran" TIMESTAMP(3) NOT NULL,
    "coverLetter" TEXT NOT NULL,
    "cvPath" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL,
    "notes" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "timeline" "StatusHistory"[],
    "updatedAt" TIMESTAMP(3),
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Application_pkey" PRIMARY KEY ("applicationId")
);

-- CreateTable
CREATE TABLE "Message" (
    "messageId" SERIAL NOT NULL,
    "senderId" INTEGER NOT NULL,
    "receiverId" INTEGER NOT NULL,
    "content" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "isRead" BOOLEAN NOT NULL,
    "attachment" TEXT NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Message_pkey" PRIMARY KEY ("messageId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_key" ON "Users"("email");

-- CreateIndex
CREATE INDEX "idx_user_role" ON "Users"("role");

-- CreateIndex
CREATE INDEX "idx_user_verification" ON "Users"("statusVerifikasi");

-- CreateIndex
CREATE INDEX "idx_seeker_profile_status" ON "Users"("statusProfil");

-- CreateIndex
CREATE INDEX "idx_user_signup_date" ON "Users"("tanggalDaftar");

-- CreateIndex
CREATE INDEX "idx_user_deleted" ON "Users"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Users_email_deletedAt_key" ON "Users"("email", "deletedAt");

-- CreateIndex
CREATE INDEX "idx_pref_work_type" ON "PreferensiKerja"("tipeKerja");

-- CreateIndex
CREATE INDEX "idx_pref_flexible" ON "PreferensiKerja"("jadwalFleksible");

-- CreateIndex
CREATE INDEX "idx_pref_deleted" ON "PreferensiKerja"("deletedAt");

-- CreateIndex
CREATE INDEX "idx_company_industry" ON "CompanyProfile"("industri");

-- CreateIndex
CREATE INDEX "idx_company_verification" ON "CompanyProfile"("statusVerifikasi");

-- CreateIndex
CREATE INDEX "idx_company_size" ON "CompanyProfile"("ukuranPerusahaan");

-- CreateIndex
CREATE INDEX "idx_company_deleted" ON "CompanyProfile"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CompanyProfile_namaPerusahaan_deletedAt_key" ON "CompanyProfile"("namaPerusahaan", "deletedAt");

-- CreateIndex
CREATE INDEX "idx_job_category" ON "JobListing"("kategori");

-- CreateIndex
CREATE INDEX "idx_job_location" ON "JobListing"("lokasi");

-- CreateIndex
CREATE INDEX "idx_job_work_type" ON "JobListing"("tipeKerja");

-- CreateIndex
CREATE INDEX "idx_job_schedule" ON "JobListing"("jadwalKerja");

-- CreateIndex
CREATE INDEX "idx_job_status" ON "JobListing"("status");

-- CreateIndex
CREATE INDEX "idx_job_posted" ON "JobListing"("tanggalPosting");

-- CreateIndex
CREATE INDEX "idx_job_deadline" ON "JobListing"("deadline");

-- CreateIndex
CREATE INDEX "idx_job_deleted" ON "JobListing"("deletedAt");

-- CreateIndex
CREATE INDEX "idx_app_status" ON "Application"("status");

-- CreateIndex
CREATE INDEX "idx_app_rating" ON "Application"("rating");

-- CreateIndex
CREATE INDEX "idx_app_date" ON "Application"("tanggalLamaran");

-- CreateIndex
CREATE INDEX "idx_app_deleted" ON "Application"("deletedAt");

-- CreateIndex
CREATE INDEX "idx_msg_sender" ON "Message"("senderId");

-- CreateIndex
CREATE INDEX "idx_msg_receiver" ON "Message"("receiverId");

-- CreateIndex
CREATE INDEX "idx_msg_timestamp" ON "Message"("timestamp");

-- CreateIndex
CREATE INDEX "idx_msg_read_status" ON "Message"("isRead");

-- CreateIndex
CREATE INDEX "idx_msg_deleted" ON "Message"("deletedAt");
