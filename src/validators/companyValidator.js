const { z } = require('zod');

const createCompanySchema = z.object({
    namaPerusahaan: z.string().min(1, 'Nama perusahaan harus diisi'),
    alamat: z.string().trim().min(1, 'Alamat harus diisi'),
    deskripsi: z.string().trim().min(1, 'Deskripsi harus diisi'),
    industri: z.string().trim().min(1, 'Industri harus diisi'),
    ukuranPerusahaan: z.string().trim().min(1, 'Ukuran perusahaan harus diisi'),
    benefit: z.array(z.string()).min(1, 'Benefit harus diisi'),
    website: z.string().trim().min(1, 'Website harus diisi'),
});

const updateCompanySchema = z.object({
  namaPerusahaan: z.string().min(1, 'Nama perusahaan harus diisi').optional(),
  alamat: z.string().trim().min(1, 'Alamat harus diisi').optional(),
  deskripsi: z.string().trim().min(1, 'Deskripsi harus diisi').optional(),
  industri: z.string().trim().min(1, 'Industri harus diisi').optional(),
  ukuranPerusahaan: z.string().min(1, 'Ukuran perusahaan harus diisi').optional(),
  benefit: z.array(z.string()).min(1, 'Benefit harus diisi').optional(),
  website: z.string().trim().min(1, 'Website harus diisi').optional(),
})
.refine((data) => Object.keys(data).length > 0, {
  message: 'Minimal satu field harus diisi',
});


module.exports = {
    createCompanySchema,
    updateCompanySchema,
};