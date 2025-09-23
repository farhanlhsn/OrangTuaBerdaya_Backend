const prisma = require('../utils/prisma');
const { uploadFile, deleteFile, fileExists } = require('../utils/r2FileHandler');
const { CustomError } = require('../utils/errors');
const { z, ZodError } = require('zod'); 

const {
    updateRingkasanSchema,
    updatePengalamanSchema,
    updateKeterampilanSchema,
    updatePendidikanSchema,
    updateNoTelponSchema
  } = require('../validators/usersValidator');

class UserService {
    /**
     * Edit user profile data
     */
    async editProfile(data, req) {
        try {
          
          const { userId } = req.user || {};
          if (!userId) throw new CustomError('User tidak terautentikasi', 401);
      
          // Normalisasi q (terima beberapa varian penulisan noTelpon)
          const rawQ = req.query?.q;
          const q = typeof rawQ === 'string' ? rawQ.toLowerCase().trim() : '';
          const keyMap = {
            ringkasan: 'ringkasan',
            pengalaman: 'pengalaman',
            keterampilan: 'keterampilan',
            pendidikan: 'pendidikan',
            notelpon: 'noTelpon',
            notelp: 'noTelpon',
            notelepon: 'noTelpon',
          };
      
          const fieldKey = keyMap[q];
          if (!fieldKey) {
            throw new CustomError(
              'Invalid query parameter. Allowed: ringkasan, pengalaman, keterampilan, pendidikan, noTelpon',
              400
            );
          }
      
          // Peta schema validator (yang sudah kamu export)
          const schemaMap = {
            ringkasan: updateRingkasanSchema,
            pengalaman: updatePengalamanSchema,
            keterampilan: updateKeterampilanSchema,
            pendidikan: updatePendidikanSchema,
            noTelpon: updateNoTelponSchema,
          };
      
          const schema = schemaMap[fieldKey];
          if (!schema) throw new CustomError('Validator tidak ditemukan untuk parameter ini', 500);
      
          // - Jika body string, bungkus jadi { [fieldKey]: string }
          // - Jika body object tapi tanpa properti target, biarkan Zod yang mengeluh
          let payload;
          if (typeof data === 'string') {
            payload = { [fieldKey === 'noTelpon' ? 'noTelpon' : fieldKey]: data };
          } else if (data && typeof data === 'object') {
            payload = data;
          } else {
            payload = {};
          }
      
          // Validasi
          const parsed = schema.parse(payload);
      
          // Pemetaan ke nama field Prisma (khusus Pendidikan kapital "P")
          const prismaFieldMap = {
            ringkasan: 'ringkasan',
            pengalaman: 'pengalaman',
            keterampilan: 'keterampilan',
            pendidikan: 'Pendidikan',
            noTelpon: 'noTelpon',
          };
      
          const prismaField = prismaFieldMap[fieldKey];
          // Ambil nilai dari objek hasil parse (nama property input berbeda untuk pendidikan/noTelpon)
          const inputProp = fieldKey === 'pendidikan' ? 'pendidikan' : fieldKey;
      
          const updateData = { [prismaField]: parsed[inputProp] };
      
          const user = await prisma.user.update({
            where: { userId }, // gunakan kunci unik tunggal
            data: updateData,
            select: {
              userId: true,
              nama: true,
              email: true,
              noTelpon: true,
              fotoProfil: true,
              ringkasan: true,
              pengalaman: true,
              keterampilan: true,
              Pendidikan: true,
              cvFile: true,
              updatedAt: true,
            },
          });
      
          return {
            success: true,
            message: 'Profile updated successfully',
            data: { user },
          };
         } catch (error) {
           console.error('Edit profile error:', error);
           throw error;
         }
      }
      

    /**
     * Upload file and update user profile
     */
    async uploadFile(file, uploadType, userId) {
        // Validate upload type
        if (!uploadType || !['profilePicture', 'cv'].includes(uploadType)) {
            throw new CustomError('Invalid upload type. Must be "profilePicture" or "cv"', 400);
        }

        // Check if file was uploaded
        if (!file) {
            throw new CustomError('No file uploaded', 400);
        }

        // Get current user data to check for existing files
        const currentUser = await prisma.user.findUnique({
            where: { userId },
            select: { fotoProfil: true, cvFile: true }
        });

        if (!currentUser) {
            throw new CustomError('User not found', 404);
        }

        // Delete old file if exists
        if (uploadType === 'profilePicture' && currentUser.fotoProfil) {
            await this._deleteOldFile(currentUser.fotoProfil);
        } else if (uploadType === 'cv' && currentUser.cvFile) {
            await this._deleteOldFile(currentUser.cvFile);
        }

        // Upload new file to R2
        const uploadResult = await uploadFile(
            file.buffer,
            file.originalname,
            file.mimetype,
            uploadType
        );

        // Update user profile with new file URL
        let updateData = {};
        if (uploadType === 'profilePicture') {
            updateData.fotoProfil = uploadResult.fileUrl;
        } else if (uploadType === 'cv') {
            updateData.cvFile = uploadResult.fileUrl;
        }

        const user = await prisma.user.update({
            where: { userId },
            data: updateData,
            select: {
                userId: true,
                nama: true,
                email: true,
                noTelpon: true,
                fotoProfil: true,
                ringkasan: true,
                pengalaman: true,
                keterampilan: true,
                Pendidikan: true,
                cvFile: true,
                updatedAt: true
            }
        });

        return {
            success: true,
            message: 'File uploaded and profile updated successfully',
            data: {
                file: {
                    url: uploadResult.fileUrl,
                    key: uploadResult.fileKey,
                    fileName: uploadResult.fileName,
                    originalName: uploadResult.originalName,
                    folder: uploadResult.folder,
                    size: uploadResult.size,
                    mimeType: uploadResult.mimeType
                },
                user
            }
        };
    }

    /**
     * Helper: Delete old file from R2
     */
    async _deleteOldFile(fileUrl) {
        try {
            if (!fileUrl) return;

            // Extract file key from URL
            // URL format: https://domain.com/folder/filename.ext
            const urlParts = fileUrl.split('/');
            const folder = urlParts[urlParts.length - 2];
            const filename = urlParts[urlParts.length - 1];
            const fileKey = `${folder}/${filename}`;

            // Check if file exists and delete
            const exists = await fileExists(fileKey);
            if (exists) {
                await deleteFile(fileKey);
                console.log(`Old file deleted: ${fileKey}`);
            }
        } catch (error) {
            console.error('Error deleting old file:', error);
            // Don't throw error, just log it - new upload should still succeed
        }
    }
}

module.exports = new UserService();