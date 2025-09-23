// validators/adminValidator.js
const { z } = require('zod');

const verifyCompanySchema = z.object({
  notes: z.string().max(1000).optional()
});

const rejectCompanySchema = z.object({
  reason: z.string().min(1).max(500, 'Reason must be provided and not exceed 500 characters'),
  notes: z.string().max(1000).optional()
});

const companyIdParamSchema = z.object({
  companyId: z.coerce.number().int().positive()
});

const adminQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(['PENDING', 'VERIFIED', 'REJECTED']).optional()
});

module.exports = {
  verifyCompanySchema,
  rejectCompanySchema,
  companyIdParamSchema,
  adminQuerySchema
};
