// services/companyService.js
const prisma = require('../utils/prisma');
const { uploadFile, deleteFile } = require('../utils/r2FileHandler');
const { CustomError } = require('../utils/errors');
const {
  createCompanySchema,
  updateCompanySchema,
} = require('../validators/companyValidator');

class CompanyService {
  async createCompany(data, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    // Check if user already has a company
    const existingCompany = await prisma.companyProfile.findUnique({
      where: { userId }
    });
    if (existingCompany) {
      throw new CustomError('User sudah memiliki profil perusahaan', 409);
    }

    const { namaPerusahaan, alamat, deskripsi, industri, ukuranPerusahaan, benefit, website } =
      createCompanySchema.parse(data);

    const company = await prisma.companyProfile.create({
      data: { 
        namaPerusahaan, 
        alamat, 
        logo: '', // Default empty logo
        deskripsi, 
        industri, 
        ukuranPerusahaan, 
        benefit, 
        website,
        statusVerifikasi: 'PENDING',
        userId 
      },
    });

    return {
      success: true,
      message: 'Company profile created successfully',
      data: { company }
    };
  }

  async updateCompany(data, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    // Find company by userId instead of companyId for security
    const existingCompany = await prisma.companyProfile.findUnique({
      where: { userId }
    });
    if (!existingCompany) {
      throw new CustomError('Company profile not found', 404);
    }

    const validated = updateCompanySchema.parse(data);
    const patch = this._buildPatch(validated);
    delete patch.logo; // logo diurus endpoint upload

    const company = await prisma.companyProfile.update({
      where: { userId },
      data: patch,
    });

    return {
      success: true,
      message: 'Company profile updated successfully',
      data: { company }
    };
  }

  async uploadLogo(file, req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);
    if (!file) throw new CustomError('No file uploaded', 400);

    const company = await prisma.companyProfile.findUnique({ where: { userId } });
    if (!company) throw new CustomError('Company not found', 404);

    if (company.logo && company.logo.trim() !== '') {
      await this._deleteR2ByUrl(company.logo);
    }

    const up = await uploadFile(file.buffer, file.originalname, file.mimetype, 'companyLogo');

    const updatedCompany = await prisma.companyProfile.update({
      where: { userId },
      data: { logo: up.fileUrl },
    });

    return {
      success: true,
      message: 'Company logo uploaded successfully',
      data: { 
        file: {
          url: up.fileUrl,
          key: up.fileKey,
          fileName: up.fileName,
          originalName: up.originalName,
          folder: up.folder,
          size: up.size,
          mimeType: up.mimeType
        },
        company: updatedCompany
      }
    };
  }

  /**
   * Upload banyak dokumen pendukung perusahaan.
   * @param {Array<Multer.File>} files - req.files dari multer
   * @param {Object} req - request object
   * @param {'append'|'replace'} modeRaw - req.query.mode (default: append)
   * @returns {Promise<Object>} response object with company data
   */
  async uploadDokumenPendukung(files, req, modeRaw = 'append') {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);
    if (!files || !Array.isArray(files) || files.length === 0) {
      throw new CustomError('No files uploaded', 400);
    }

    const mode = String(modeRaw || 'append').toLowerCase();
    if (!['append', 'replace'].includes(mode)) {
      throw new CustomError('mode must be "append" or "replace"', 400);
    }

    const company = await prisma.companyProfile.findUnique({ where: { userId } });
    if (!company) throw new CustomError('Company not found', 404);

    // Upload semua file paralel ke R2
    const uploads = await Promise.all(
      files.map((f) =>
        uploadFile(f.buffer, f.originalname, f.mimetype, 'companyDokumenPendukung')
      )
    );
    const newUrls = uploads.map((u) => u.fileUrl);

    let finalList;
    if (mode === 'replace') {
      // Catatan: kita TIDAK menghapus file lama di R2 di sini,
      finalList = newUrls;
    } else {
      // APPEND: gabungkan tanpa duplikat
      const set = new Set([...(company.dokumenPendukung || []), ...newUrls]);
      finalList = Array.from(set);
    }

    const updated = await prisma.companyProfile.update({
      where: { userId },
      data: { dokumenPendukung: finalList },
    });

    return {
      success: true,
      message: 'Documents uploaded successfully',
      data: {
        files: uploads,
        company: updated
      }
    };
  }

  async deleteLogo(req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    const company = await prisma.companyProfile.findUnique({ where: { userId } });
    if (!company) throw new CustomError('Company not found', 404);
    if (!company.logo || company.logo.trim() === '') throw new CustomError('Logo not found', 404);

    await this._deleteR2ByUrl(company.logo);

    const updatedCompany = await prisma.companyProfile.update({
      where: { userId },
      data: { logo: '' },
    });

    return {
      success: true,
      message: 'Company logo deleted successfully',
      data: { company: updatedCompany }
    };
  }

  async getCompany(req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    const company = await prisma.companyProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            email: true,
            tanggalDaftar: true
          }
        }
      }
    });

    if (!company) {
      throw new CustomError('Company profile not found', 404);
    }

    return {
      success: true,
      message: 'Company profile retrieved successfully',
      data: { company }
    };
  }

  async getAllCompanies(req) {
    // This method could be used by admin or for public listing
    const companies = await prisma.companyProfile.findMany({
      where: {
        statusVerifikasi: 'VERIFIED', // Only show verified companies
        deletedAt: null
      },
      include: {
        user: {
          select: {
            userId: true,
            nama: true,
            tanggalDaftar: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return {
      success: true,
      message: 'Companies retrieved successfully',
      data: { companies }
    };
  }

  // --- helpers ---
  _buildPatch(obj) {
    // drop undefined / null / '' 
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v === undefined) continue;
      if (typeof v === 'string' && v.trim() === '') continue;
      out[k] = v;
    }
    // mapping Prisma khusus
    if (out.pendidikan) {
      out.Pendidikan = out.pendidikan;
      delete out.pendidikan;
    }
    return out;
  }

  async _deleteR2ByUrl(url) {
    // Asumsi URL seperti https://domain/folder/filename.ext
    const parts = url.split('/');
    const folder = parts.at(-2);
    const filename = parts.at(-1);
    const key = `${folder}/${filename}`;
    await deleteFile(key);
  }

  async requestVerification(req) {
    const { userId } = req.user || {};
    if (!userId) throw new CustomError('User tidak terautentikasi', 401);

    // Get user's company profile
    const company = await prisma.companyProfile.findUnique({
      where: { userId }
    });

    if (!company) {
      throw new CustomError('Company profile not found', 404);
    }

    if (company.statusVerifikasi === 'VERIFIED') {
      throw new CustomError('Company is already verified', 400);
    }

    if (company.statusVerifikasi === 'PENDING') {
      throw new CustomError('Verification request is already pending', 400);
    }

    // Check if company has required documents
    if (!company.dokumenPendukung || company.dokumenPendukung.length === 0) {
      throw new CustomError('Please upload supporting documents (SIUP, NIB, etc.) before requesting verification', 400);
    }

    // Check if company profile is complete
    const requiredFields = ['namaPerusahaan', 'alamat', 'deskripsi', 'industri', 'ukuranPerusahaan'];
    const missingFields = requiredFields.filter(field => !company[field] || company[field].trim() === '');
    
    if (missingFields.length > 0) {
      throw new CustomError(`Please complete your company profile. Missing fields: ${missingFields.join(', ')}`, 400);
    }

    // Update status to PENDING
    const updatedCompany = await prisma.companyProfile.update({
      where: { userId },
      data: { 
        statusVerifikasi: 'PENDING',
        updatedAt: new Date()
      }
    });

    // TODO: Send email notification to admin about new verification request
    // TODO: Send confirmation email to company

    return {
      success: true,
      message: 'Verification request submitted successfully. Admin will review your company profile and documents.',
      data: { company: updatedCompany }
    };
  }
}

module.exports = new CompanyService();
