const prisma = require('../utils/prisma');
const { CustomError } = require('../utils/errors');
const { 
  jobListQuerySchema, 
  createJobSchema, 
  updateJobSchema 
} = require('../validators/jobValidator');

class JobService {
  async listJobs(query, req) {
    const params = jobListQuerySchema.parse(query);

    const {
      page, limit, sortBy, sortOrder,
      q, kategori, lokasi, tipeKerja, jadwalKerja, status, gaji, from, to
    } = params;

    const where = { deletedAt: null };

    if (q) {
      where.OR = [
        { judulPosisi: { contains: q, mode: 'insensitive' } },
        { deskripsi:   { contains: q, mode: 'insensitive' } },
      ];
    }
    if (kategori) where.kategori = { equals: kategori };
    if (lokasi?.length) where.lokasi = { in: lokasi }; // lokasi adalah String di model
    if (tipeKerja?.length) where.tipeKerja = { in: tipeKerja }; // enum filter
    if (jadwalKerja?.length) where.jadwalKerja = { in: jadwalKerja };
    if (status?.length) where.status = { in: status };
    if (gaji?.length) where.gaji = { in: gaji };
    if (from || to) {
      // filter di tanggalPosting; sesuaikan jika ingin di deadline
      where.tanggalPosting = {};
      if (from) where.tanggalPosting.gte = from;
      if (to) where.tanggalPosting.lte = to;
    }

    const skip = (page - 1) * limit;
    const orderBy = { [sortBy]: sortOrder };

    const [total, items] = await Promise.all([
      prisma.jobListing.count({ where }),
      prisma.jobListing.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          jobId: true, judulPosisi: true, kategori: true, lokasi: true,
          tipeKerja: true, jadwalKerja: true, gaji: true, status: true,
          tanggalPosting: true, deadline: true, updatedAt: true,
          company: {
            select: {
              companyId: true,
              namaPerusahaan: true,
              logo: true,
              industri: true,
              ukuranPerusahaan: true
            }
          }
        },
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      success: true,
      message: 'Jobs retrieved',
      data: {
        items,
        meta: {
          page, limit, total, totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
          sortBy, sortOrder,
        },
      },
    };
  }

  async getJob(jobId, req) {
    const job = await prisma.jobListing.findUnique({
      where: { 
        jobId: Number(jobId),
        deletedAt: null 
      },
      include: {
        company: {
          select: {
            companyId: true,
            namaPerusahaan: true,
            logo: true,
            alamat: true,
            deskripsi: true,
            industri: true,
            ukuranPerusahaan: true,
            benefit: true,
            website: true
          }
        },
        user: {
          select: {
            userId: true,
            nama: true,
            email: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      }
    });

    if (!job) {
      throw new CustomError('Job not found', 404);
    }

    return { success: true, message: 'Job retrieved successfully', data: { job } };
  }

  async createJob(data, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    // Check if user has PemberiKerja role
    if (req.user.role !== 'PemberiKerja') {
      throw new CustomError('Hanya PemberiKerja yang dapat membuat lowongan kerja', 403);
    }

    // Get user's company profile
    const company = await prisma.companyProfile.findUnique({
      where: { userId }
    });

    if (!company) {
      throw new CustomError('Anda harus memiliki profil perusahaan terlebih dahulu', 400);
    }

    if (company.statusVerifikasi !== 'VERIFIED') {
      throw new CustomError('Profil perusahaan harus terverifikasi untuk membuat lowongan kerja', 400);
    }

    const validatedData = createJobSchema.parse(data);
    
    const job = await prisma.jobListing.create({
      data: {
        ...validatedData,
        companyId: company.companyId,
        userId,
        status: 'DRAFT' // Default to draft
      },
      include: {
        company: {
          select: {
            companyId: true,
            namaPerusahaan: true,
            logo: true
          }
        }
      }
    });

    return {
      success: true,
      message: 'Job listing created successfully',
      data: { job }
    };
  }

  async updateJob(jobId, data, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    // Check if job exists and belongs to user
    const existingJob = await prisma.jobListing.findUnique({
      where: { 
        jobId: Number(jobId),
        deletedAt: null 
      },
      include: {
        company: true
      }
    });

    if (!existingJob) {
      throw new CustomError('Job not found', 404);
    }

    if (existingJob.userId !== userId) {
      throw new CustomError('Anda tidak memiliki akses untuk mengupdate lowongan kerja ini', 403);
    }

    const validatedData = updateJobSchema.parse(data);
    
    const job = await prisma.jobListing.update({
      where: { jobId: Number(jobId) },
      data: validatedData,
      include: {
        company: {
          select: {
            companyId: true,
            namaPerusahaan: true,
            logo: true
          }
        }
      }
    });

    return {
      success: true,
      message: 'Job listing updated successfully',
      data: { job }
    };
  }

  async deleteJob(jobId, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    // Check if job exists and belongs to user
    const existingJob = await prisma.jobListing.findUnique({
      where: { 
        jobId: Number(jobId),
        deletedAt: null 
      }
    });

    if (!existingJob) {
      throw new CustomError('Job not found', 404);
    }

    if (existingJob.userId !== userId) {
      throw new CustomError('Anda tidak memiliki akses untuk menghapus lowongan kerja ini', 403);
    }

    // Soft delete
    await prisma.jobListing.update({
      where: { jobId: Number(jobId) },
      data: { deletedAt: new Date() }
    });

    return {
      success: true,
      message: 'Job listing deleted successfully',
      data: null
    };
  }

  async getMyJobs(req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    if (req.user.role !== 'PemberiKerja') {
      throw new CustomError('Hanya PemberiKerja yang dapat melihat lowongan kerja mereka', 403);
    }

    const jobs = await prisma.jobListing.findMany({
      where: {
        userId,
        deletedAt: null
      },
      include: {
        company: {
          select: {
            companyId: true,
            namaPerusahaan: true,
            logo: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return {
      success: true,
      message: 'Your job listings retrieved successfully',
      data: { jobs }
    };
  }
}

module.exports = new JobService();
