// controllers/adminController.js
const AdminService = require('../services/adminService');
const { ok } = require('../utils/apiResponse');
const { CustomError } = require('../utils/errors');
const { 
  companyIdParamSchema, 
  adminQuerySchema 
} = require('../validators/adminValidator');

class AdminController {
  getPendingCompanies = async (req, res, next) => {
    try {
      if (!req.user) {
        throw new CustomError('Authentication required', 401);
      }
      const result = await AdminService.getPendingCompanies(req);
      return ok(res, result.message, result.data);
    } catch (error) {
      next(error);
    }
  };

  getCompanyDetails = async (req, res, next) => {
    try {
      if (!req.user) {
        throw new CustomError('Authentication required', 401);
      }
      const { companyId } = companyIdParamSchema.parse(req.params);
      const result = await AdminService.getCompanyDetails(companyId, req);
      return ok(res, result.message, result.data);
    } catch (error) {
      next(error);
    }
  };

  verifyCompany = async (req, res, next) => {
    try {
      if (!req.user) {
        throw new CustomError('Authentication required', 401);
      }
      const { companyId } = companyIdParamSchema.parse(req.params);
      const result = await AdminService.verifyCompany(companyId, req.body, req);
      return ok(res, result.message, result.data);
    } catch (error) {
      next(error);
    }
  };

  rejectCompany = async (req, res, next) => {
    try {
      if (!req.user) {
        throw new CustomError('Authentication required', 401);
      }
      const { companyId } = companyIdParamSchema.parse(req.params);
      const result = await AdminService.rejectCompany(companyId, req.body, req);
      return ok(res, result.message, result.data);
    } catch (error) {
      next(error);
    }
  };

  getVerificationStats = async (req, res, next) => {
    try {
      if (!req.user) {
        throw new CustomError('Authentication required', 401);
      }
      const result = await AdminService.getVerificationStats(req);
      return ok(res, result.message, result.data);
    } catch (error) {
      next(error);
    }
  };

  getAllCompanies = async (req, res, next) => {
    try {
      if (!req.user) {
        throw new CustomError('Authentication required', 401);
      }
      // Validate query parameters
      const validatedQuery = adminQuerySchema.parse(req.query);
      req.query = validatedQuery; // Replace with validated data
      
      const result = await AdminService.getAllCompanies(req);
      return ok(res, result.message, result.data);
    } catch (error) {
      next(error);
    }
  };
}

module.exports = new AdminController();
