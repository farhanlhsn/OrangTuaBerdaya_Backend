const { z } = require('zod');

/**
 * Validation schema untuk update ringkasan
 */
const updateRingkasanSchema = z.object({
  ringkasan: z.string()
    .trim()
    .min(1, 'Ringkasan wajib diisi')
    .max(1000, 'Ringkasan maksimal 1000 karakter'),
});

/**
 * Validation schema untuk update pengalaman
 */
const updatePengalamanSchema = z.object({
  pengalaman: z.string()
    .trim()
    .min(1, 'Pengalaman wajib diisi')
    .max(5000, 'Pengalaman maksimal 5000 karakter'),
});

/**
 * Validation schema untuk update keterampilan
 * Bisa array langsung atau string koma-sep
 */
const updateKeterampilanSchema = z.object({
  keterampilan: z.preprocess((v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string') {
      return v.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return v;
  }, z.array(z.string().min(1)).min(1, 'Minimal 1 keterampilan harus diisi')),
});

/**
 * Validation schema untuk update pendidikan
 */
const updatePendidikanSchema = z.object({
  pendidikan: z.string()
    .trim()
    .min(1, 'Pendidikan wajib diisi')
    .max(1000, 'Pendidikan maksimal 1000 karakter'),
});

/**
 * Validation schema untuk update no telpon
 */
const updateNoTelponSchema = z.object({
  noTelpon: z.string()
    .trim()
    .regex(/^(\+62|62|0)8\d{8,11}$/, 'Format nomor telpon tidak valid'),
});

module.exports = {
  updateRingkasanSchema,
  updatePengalamanSchema,
  updateKeterampilanSchema,
  updatePendidikanSchema,
  updateNoTelponSchema,
};
