const { z } = require('zod');

/**
 * Validation schema untuk registrasi user
 */
const registerSchema = z.object({
    nama: z.string()
        .min(2, 'Nama harus minimal 2 karakter')
        .max(100, 'Nama maksimal 100 karakter')
        .trim(),
    email: z.string()
        .email('Format email tidak valid')
        .toLowerCase()
        .trim(),
    password: z.string()
        .min(6, 'Password harus minimal 6 karakter')
        .max(100, 'Password maksimal 100 karakter')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password harus mengandung minimal 1 huruf kecil, 1 huruf besar, dan 1 angka'),
    role: z.enum(['PencariKerja', 'PemberiKerja', 'Admin'], {
        errorMap: () => ({ message: 'Role harus berupa PencariKerja atau PemberiKerja' })
    })
});

/**
 * Validation schema untuk login user
 */
const loginSchema = z.object({
    email: z.string()
        .email('Format email tidak valid')
        .toLowerCase()
        .trim(),
    password: z.string()
        .min(1, 'Password tidak boleh kosong')
});

/**
 * Validation schema untuk reset password request
 */
const resetPasswordRequestSchema = z.object({
    email: z.string()
        .email('Format email tidak valid')
        .toLowerCase()
        .trim()
});

/**
 * Validation schema untuk reset password
 */
const resetPasswordSchema = z.object({
    token: z.string()
        .min(1, 'Token tidak boleh kosong'),
    newPassword: z.string()
        .min(6, 'Password baru harus minimal 6 karakter')
        .max(100, 'Password baru maksimal 100 karakter')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password baru harus mengandung minimal 1 huruf kecil, 1 huruf besar, dan 1 angka')
});

/**
 * Validation schema untuk change password
 */
const changePasswordSchema = z.object({
    currentPassword: z.string()
        .min(1, 'Password saat ini tidak boleh kosong'),
    newPassword: z.string()
        .min(6, 'Password baru harus minimal 6 karakter')
        .max(100, 'Password baru maksimal 100 karakter')
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password baru harus mengandung minimal 1 huruf kecil, 1 huruf besar, dan 1 angka')
}).refine((data) => data.currentPassword !== data.newPassword, {
    message: "Password baru harus berbeda dari password saat ini",
    path: ["newPassword"]
});

module.exports = {
    registerSchema,
    loginSchema,
    resetPasswordRequestSchema,
    resetPasswordSchema,
    changePasswordSchema
};
