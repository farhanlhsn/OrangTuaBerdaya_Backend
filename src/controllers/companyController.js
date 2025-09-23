const CompanyService = require('../services/companyService'); 
const { ok, created, badRequest, unauthorized, internalError } = require('../utils/apiResponse');
const { CustomError } = require('../utils/errors');

class CompanyController {
    createCompany = async (req, res, next) => {
        try {
            if (req.user.role !== 'PemberiKerja') {
                throw new CustomError('Anda tidak memiliki akses untuk membuat perusahaan', 403);
            }
            const result = await CompanyService.createCompany(req.body, req);
            return created(res, result.message, result.data);
        }
        catch (error) {
            next(error);
        }
    }

    updateCompany = async (req, res, next) => {
        try {
            if (req.user.role !== 'PemberiKerja') {
                throw new CustomError('Anda tidak memiliki akses untuk memperbarui perusahaan', 403);
            }
            const result = await CompanyService.updateCompany(req.body, req);
            return ok(res, result.message, result.data);
        }
        catch (error) {
            next(error);
        }
    }

    uploadDokumenPendukung = async (req, res, next) => {
        try {
            if (req.user.role !== 'PemberiKerja') {
                throw new CustomError('Anda tidak memiliki akses untuk mengupload dokumen perusahaan', 403);
            }
            // req.files dari uploadMultiple('files')
            const result = await CompanyService.uploadDokumenPendukung(
                req.files,
                req,
                req.query.mode
            );
      
            return ok(res, result.message, result.data);
        } catch (err) {
            next(err);
        }
    }

    uploadLogo = async (req, res, next) => {
        try {
            if (req.user.role !== 'PemberiKerja') {
                throw new CustomError('Anda tidak memiliki akses untuk mengupload logo perusahaan', 403);
            }
            const result = await CompanyService.uploadLogo(req.file, req);
            return ok(res, result.message, result.data);
        }
        catch (error) {
            next(error);
        }
    }

    deleteLogo = async (req, res, next) => {
        try {
            if (req.user.role !== 'PemberiKerja') {
                throw new CustomError('Anda tidak memiliki akses untuk menghapus logo perusahaan', 403);
            }
            const result = await CompanyService.deleteLogo(req);
            return ok(res, result.message, result.data);
        } 
        catch (error) {
            next(error);
        }
    }

    getCompany = async (req, res, next) => {
        try {
            if (req.user.role !== 'PemberiKerja') {
                throw new CustomError('Anda tidak memiliki akses untuk mengambil data perusahaan', 403);
            }
            const result = await CompanyService.getCompany(req);
            return ok(res, result.message, result.data);
        }
        catch (error) {
            next(error);
        }
    }

    getAllCompanies = async (req, res, next) => {
        try {
            // Remove role restriction - this could be public or admin only
            // if (req.user.role !== 'PemberiKerja') {
            //     throw new CustomError('Anda tidak memiliki akses untuk mengambil semua data perusahaan', 403);
            // }
            const result = await CompanyService.getAllCompanies(req);
            return ok(res, result.message, result.data);
        }
        catch (error) {
            next(error);
        }
    }

    requestVerification = async (req, res, next) => {
        try {
            if (req.user.role !== 'PemberiKerja') {
                throw new CustomError('Anda tidak memiliki akses untuk meminta verifikasi perusahaan', 403);
            }
            const result = await CompanyService.requestVerification(req);
            return ok(res, result.message, result.data);
        }
        catch (error) {
            next(error);
        }
    }
}

module.exports = new CompanyController();