// services/adminService.js
const prisma = require('../utils/prisma');
const { CustomError } = require('../utils/errors');
const { 
  verifyCompanySchema, 
  rejectCompanySchema 
} = require('../validators/adminValidator');

class AdminService {
  async getPendingCompanies(req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    if (req.user.role !== 'Admin') {
      throw new CustomError('Hanya Admin yang dapat melihat perusahaan yang menunggu verifikasi', 403);
    }

    const companies = await prisma.companyProfile.findMany({
      where: {
        statusVerifikasi: 'PENDING',
        deletedAt: null
      },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            email: true,
            tanggalDaftar: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc' // Oldest first for FIFO processing
      }
    });

    return {
      success: true,
      message: 'Pending companies retrieved successfully',
      data: { companies }
    };
  }

  async getCompanyDetails(companyId, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    if (req.user.role !== 'Admin') {
      throw new CustomError('Hanya Admin yang dapat melihat detail perusahaan untuk verifikasi', 403);
    }

    const company = await prisma.companyProfile.findUnique({
      where: { 
        companyId: Number(companyId),
        deletedAt: null 
      },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            email: true,
            noTelpon: true,
            tanggalDaftar: true,
            statusVerifikasi: true
          }
        },
        jobListings: {
          select: {
            jobId: true,
            judulPosisi: true,
            status: true,
            tanggalPosting: true
          },
          where: {
            deletedAt: null
          }
        }
      }
    });

    if (!company) {
      throw new CustomError('Company not found', 404);
    }

    return {
      success: true,
      message: 'Company details retrieved successfully',
      data: { company }
    };
  }

  async verifyCompany(companyId, data, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    if (req.user.role !== 'Admin') {
      throw new CustomError('Hanya Admin yang dapat memverifikasi perusahaan', 403);
    }

    const validatedData = verifyCompanySchema.parse(data);
    const { notes } = validatedData;

    // Check if company exists and is pending
    const company = await prisma.companyProfile.findUnique({
      where: { 
        companyId: Number(companyId),
        deletedAt: null 
      },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            email: true
          }
        }
      }
    });

    if (!company) {
      throw new CustomError('Company not found', 404);
    }

    if (company.statusVerifikasi === 'VERIFIED') {
      throw new CustomError('Company is already verified', 400);
    }

    if (company.statusVerifikasi === 'REJECTED') {
      throw new CustomError('Company was rejected. Contact support for re-evaluation.', 400);
    }

    // Update company status to VERIFIED
    const updatedCompany = await prisma.companyProfile.update({
      where: { companyId: Number(companyId) },
      data: { 
        statusVerifikasi: 'VERIFIED',
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            email: true
          }
        }
      }
    });

    // TODO: Send email notification to company owner
    // await sendEmail(company.user.email, 'Company Verification Approved', 
    //   `Congratulations! Your company "${company.namaPerusahaan}" has been verified.`);

    // Log admin action
    console.log(`Admin ${req.user.nama} (${req.user.email}) verified company ${company.namaPerusahaan} (ID: ${companyId})`);

    return {
      success: true,
      message: 'Company verified successfully',
      data: { 
        company: updatedCompany,
        adminNotes: notes,
        verifiedBy: {
          adminId: userId,
          adminName: req.user.nama,
          verifiedAt: new Date()
        }
      }
    };
  }

  async rejectCompany(companyId, data, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    if (req.user.role !== 'Admin') {
      throw new CustomError('Hanya Admin yang dapat menolak verifikasi perusahaan', 403);
    }

    const validatedData = rejectCompanySchema.parse(data);
    const { reason, notes } = validatedData;

    // Check if company exists and is pending
    const company = await prisma.companyProfile.findUnique({
      where: { 
        companyId: Number(companyId),
        deletedAt: null 
      },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            email: true
          }
        }
      }
    });

    if (!company) {
      throw new CustomError('Company not found', 404);
    }

    if (company.statusVerifikasi === 'VERIFIED') {
      throw new CustomError('Cannot reject an already verified company', 400);
    }

    if (company.statusVerifikasi === 'REJECTED') {
      throw new CustomError('Company is already rejected', 400);
    }

    // Update company status to REJECTED
    const updatedCompany = await prisma.companyProfile.update({
      where: { companyId: Number(companyId) },
      data: { 
        statusVerifikasi: 'REJECTED',
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            email: true
          }
        }
      }
    });

    // TODO: Send email notification to company owner
    // await sendEmail(company.user.email, 'Company Verification Rejected', 
    //   `Your company "${company.namaPerusahaan}" verification was rejected. Reason: ${reason}. Notes: ${notes}`);

    // Log admin action
    console.log(`Admin ${req.user.nama} (${req.user.email}) rejected company ${company.namaPerusahaan} (ID: ${companyId}). Reason: ${reason}`);

    return {
      success: true,
      message: 'Company verification rejected',
      data: { 
        company: updatedCompany,
        rejectionReason: reason,
        adminNotes: notes,
        rejectedBy: {
          adminId: userId,
          adminName: req.user.nama,
          rejectedAt: new Date()
        }
      }
    };
  }

  async getVerificationStats(req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    if (req.user.role !== 'Admin') {
      throw new CustomError('Hanya Admin yang dapat melihat statistik verifikasi', 403);
    }

    const [pending, verified, rejected, total] = await Promise.all([
      prisma.companyProfile.count({
        where: { statusVerifikasi: 'PENDING', deletedAt: null }
      }),
      prisma.companyProfile.count({
        where: { statusVerifikasi: 'VERIFIED', deletedAt: null }
      }),
      prisma.companyProfile.count({
        where: { statusVerifikasi: 'REJECTED', deletedAt: null }
      }),
      prisma.companyProfile.count({
        where: { deletedAt: null }
      })
    ]);

    return {
      success: true,
      message: 'Verification statistics retrieved successfully',
      data: {
        stats: {
          total,
          pending,
          verified,
          rejected,
          verificationRate: total > 0 ? Math.round((verified / total) * 100) : 0
        }
      }
    };
  }

  async getAllCompanies(req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    if (req.user.role !== 'Admin') {
      throw new CustomError('Hanya Admin yang dapat melihat semua perusahaan', 403);
    }

    const { status, page = 1, limit = 20 } = req.query;
    
    const where = { deletedAt: null };
    if (status && ['PENDING', 'VERIFIED', 'REJECTED'].includes(status)) {
      where.statusVerifikasi = status;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [companies, total] = await Promise.all([
      prisma.companyProfile.findMany({
        where,
        include: {
          user: {
            select: {
              userId: true,
              nama: true,
              email: true,
              tanggalDaftar: true
            }
          },
          _count: {
            select: {
              jobListings: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip,
        take: Number(limit)
      }),
      prisma.companyProfile.count({ where })
    ]);

    const totalPages = Math.ceil(total / Number(limit));

    return {
      success: true,
      message: 'All companies retrieved successfully',
      data: {
        companies,
        meta: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages,
          hasNext: Number(page) < totalPages,
          hasPrev: Number(page) > 1
        }
      }
    };
  }
}

module.exports = new AdminService();
