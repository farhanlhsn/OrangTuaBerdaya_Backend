const { z } = require('zod');

// helper: "a,b,c" -> ["a","b","c"]
const toStringArray = z.preprocess((v) => {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string') return v.split(',').map(s => s.trim()).filter(Boolean);
  return undefined;
}, z.array(z.string().min(1)).min(1));

const WorkType = z.enum(['FULL_TIME','PART_TIME','REMOTE','HYBRID','FLEXIBLE']);
const ScheduleType = z.enum(['FULL_TIME','PART_TIME','SHIFT','FLEXIBLE','ON_CALL']);
const JobStatus = z.enum(['ACTIVE','CLOSED']);
const GajiRange = z.enum(['BELOW_3JT','RANGE_3JT_5JT','RANGE_5JT_10JT','RANGE_10JT_20JT','ABOVE_20JT','NEGOTIABLE']);

const jobListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['tanggalPosting','deadline','gaji','judulPosisi','updatedAt']).default('tanggalPosting'),
  sortOrder: z.enum(['asc','desc']).default('desc'),

  q: z.string().trim().max(100).optional(),
  kategori: z.string().trim().optional(),
  lokasi: toStringArray.optional(),

  tipeKerja: z.preprocess((v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') return v.split(',').map(s => s.trim());
    return undefined;
  }, z.array(WorkType)).optional(),

  jadwalKerja: z.preprocess((v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') return v.split(',').map(s => s.trim());
    return undefined;
  }, z.array(ScheduleType)).optional(),

  status: z.preprocess((v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') return v.split(',').map(s => s.trim());
    return undefined;
  }, z.array(JobStatus)).optional(),

  gaji: z.preprocess((v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') return v.split(',').map(s => s.trim());
    return undefined;
  }, z.array(GajiRange)).optional(),

  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
})
.refine((d) => !(d.from && d.to) || d.from <= d.to, {
  message: 'Parameter tanggal tidak valid: from harus ≤ to',
  path: ['from'],
});

const jobIdParamSchema = z.object({
  jobId: z.coerce.number().int().positive(),
});

const createJobSchema = z.object({
  judulPosisi: z.string().min(1).max(200),
  kategori: z.string().min(1).max(100),
  deskripsi: z.string().min(1),
  persyaratan: z.array(z.string().min(1)).min(1),
  gaji: GajiRange,
  lokasi: z.string().min(1).max(200),
  tipeKerja: WorkType,
  jadwalKerja: ScheduleType,
  tanggalPosting: z.coerce.date().default(() => new Date()),
  deadline: z.coerce.date(),
}).refine((data) => data.deadline > data.tanggalPosting, {
  message: 'Deadline must be after posting date',
  path: ['deadline']
});

const updateJobSchema = z.object({
  judulPosisi: z.string().min(1).max(200).optional(),
  kategori: z.string().min(1).max(100).optional(),
  deskripsi: z.string().min(1).optional(),
  persyaratan: z.array(z.string().min(1)).min(1).optional(),
  gaji: GajiRange.optional(),
  lokasi: z.string().min(1).max(200).optional(),
  tipeKerja: WorkType.optional(),
  jadwalKerja: ScheduleType.optional(),
  deadline: z.coerce.date().optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'CLOSED', 'EXPIRED', 'CANCELLED']).optional(),
}).refine((data) => {
  if (data.deadline && data.tanggalPosting) {
    return data.deadline > data.tanggalPosting;
  }
  return true;
}, {
  message: 'Deadline must be after posting date',
  path: ['deadline']
});

module.exports = { 
  jobListQuerySchema, 
  jobIdParamSchema, 
  createJobSchema,
  updateJobSchema,
  WorkType, 
  ScheduleType, 
  JobStatus, 
  GajiRange 
};
