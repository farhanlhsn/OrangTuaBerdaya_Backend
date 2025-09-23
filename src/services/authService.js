const prisma = require('../utils/prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const { registerSchema, loginSchema } = require('../validators/authValidator');
const { AuthError } = require('../utils/errors');
const { sendEmail } = require('../middlewares/mailing');
const crypto = require('crypto');


class AuthService {
    async register(data, req) {
        // validasi data
        const validatedData = registerSchema.parse(data);
        const { email, password, nama, role } = validatedData;

        // cek apakah user sudah terdaftar
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            throw new AuthError('Email sudah terdaftar', 409, 'USER_ALREADY_EXISTS');
        }

        // hash password
        const hashedPassword = await bcrypt.hash(password, 12);
        const token = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        // buat user dan account di database
        const result = await prisma.$transaction(async (tx) => {
            const newUser = await tx.user.create({
                data: {
                    email,
                    nama,
                    role,
                    statusVerifikasi: 'PENDING',
                    statusProfil: 'DRAFT',
                }
            });

            const newAccount = await tx.account.create({
                data: {
                    userId: newUser.userId,
                    provider: 'CREDENTIALS',
                    providerAccountId: newUser.email,
                    email: newUser.email,
                    password: hashedPassword,
                }
            });

            const newVerificationToken = await tx.verificationToken.create({
                data: {
                    token: hashedToken,
                    userId: newUser.userId,
                    expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000),
                }
            });

            return { user: newUser, account: newAccount, verificationToken: newVerificationToken };
        });

        const { password: _, ...userWithoutPassword } = result.user;

        // send email
        try {
            await sendEmail(email, 'Verifikasi Email', 'Silakan klik link berikut untuk verifikasi email: ' + process.env.BASE_URL + '/auth/verify-email?token=' + token + ' (Link akan kadaluarsa dalam 1 jam)');
        } catch (emailError) {
            console.error('Failed to send verification email:', emailError.message);
            // Jangan throw error - user sudah terdaftar, biarkan mereka tahu bahwa registrasi berhasil
            // tapi email verification perlu dilakukan manual atau dengan resend
            console.warn(`User ${email} registered but verification email failed to send. Manual verification may be needed.`);
        }

        return userWithoutPassword;
    }

    async loginWithCredentials(data, req) {
        // validasi data
        const validatedData = loginSchema.parse(data);
        const { email, password } = validatedData;

        // cek apakah account sudah terdaftar
        const account = await prisma.account.findFirst({
            where: { email },
            include: {
                user: {
                    select: {
                        userId: true,
                        nama: true,
                        email: true,
                        role: true,
                        statusVerifikasi: true,
                        statusProfil: true,
                        tanggalDaftar: true,
                        updatedAt: true
                    }
                }
            }
        });

        if (!account) {
            throw new AuthError('Email atau password salah', 401, 'INVALID_CREDENTIALS');
        }

        // cek apakah password valid
        const isPasswordValid = await bcrypt.compare(password, account.password);
        
        if (!isPasswordValid) {
            throw new AuthError('Email atau password salah', 401, 'INVALID_CREDENTIALS');
        }

        // cek apakah JWT_SECRET sudah terkonfigurasi
        if (!process.env.JWT_SECRET) {
            throw new AuthError('Konfigurasi server tidak lengkap', 500, 'MISSING_JWT_SECRET');
        }

        // cek apakah user sudah terverifikasi
        if (account.user.statusVerifikasi != "VERIFIED") {
            throw new AuthError('Akun belum terverifikasi', 401, 'UNVERIFIED_ACCOUNT');
        }

        // generate token
        const tokenPayload = {
            userId: account.userId,
            email: account.email,
            role: account.user.role,
            iat: Math.floor(Date.now() / 1000)
        };

        const accessToken = jwt.sign(
            tokenPayload,
            process.env.JWT_SECRET,
            { 
                expiresIn: '24h',
                issuer: 'orangtuaberdaya-backend',
                audience: 'orangtuaberdaya-app'
            }
        );

        const refreshToken = jwt.sign(
            tokenPayload,
            process.env.JWT_REFRESH_SECRET,
            { 
                expiresIn: '7d',
                issuer: 'orangtuaberdaya-backend',
                audience: 'orangtuaberdaya-app'
            }
        );

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: account.userId,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            }
        });

        // log successful login (tanpa data sensitif)
        console.info('User logged in successfully:', {
            userId: account.userId,
            email: account.email,
            role: account.user.role,
            loginTime: new Date().toISOString()
        });

        // Return token and user info
        return {
            user: account.user,
            accessTokenExpiresIn: '24h',
            refreshTokenExpiresIn: '7d',
            accessToken: accessToken,
            refreshToken: refreshToken
        };
    }

    async verifyEmail(token) {
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        const verificationToken = await prisma.verificationToken.findUnique({
            where: { token: hashedToken },
            include: {
                user: {
                    select: {
                        userId: true,
                    }
                },
            }
        });
        
        if (!verificationToken) {
            throw new AuthError('Token tidak ditemukan/sudah digunakan', 404, 'TOKEN_NOT_FOUND');
        }

        if (verificationToken.expiresAt < new Date()) {
            throw new AuthError('Token sudah kadaluarsa', 401, 'TOKEN_EXPIRED');
        }

        await prisma.$transaction(async (tx) => {
            await tx.user.update({
                where: { userId: verificationToken.user.userId },
                data: { statusVerifikasi: 'VERIFIED' }
            });

            await tx.verificationToken.delete({
                where: { token: hashedToken },
            });
        });

        return { message: "Email berhasil diverifikasi" };
    }

    async logout(data, req) {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        } else {
            throw new AuthError('Header otorisasi tidak valid', 401, 'INVALID_HEADER');
        }
        const refreshToken = data.refreshToken;

        // cek apakah token valid
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            issuer: 'orangtuaberdaya-backend',
            audience: 'orangtuaberdaya-app'
        });

        // cek apakah user sudah terdaftar
        const user = await prisma.user.findUnique({
            where: { userId: decoded.userId },
        });
        
        if (!user) {
            throw new AuthError('User tidak ditemukan', 404, 'USER_NOT_FOUND');
        }

        try {
            await prisma.refreshToken.delete({
                where: { token: refreshToken },
            });
        } catch (error) {
            // Handle khusus: jika refresh token sudah tidak ada, anggap logout berhasil
            if (error.code === 'P2025') {
                console.warn(`Logout attempt for a non-existent refresh token. Proceeding as successful.`);
            } else {
                // Re-throw error lain ke global handler
                throw error;
            }
        }

        return { message: 'Logout berhasil' };
    }

    async refreshToken(token) {
        const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
            issuer: 'orangtuaberdaya-backend',
            audience: 'orangtuaberdaya-app'
        });

        const refreshToken = await prisma.refreshToken.findUnique({
            where: { token },
            include: {
                user: {
                    select: { userId: true }
                }
            }
        });

        if (!refreshToken) {
            throw new AuthError('Token tidak ditemukan', 404, 'TOKEN_NOT_FOUND');
        }

        if (refreshToken.expiresAt < new Date()) {
            throw new AuthError('Token sudah kadaluarsa', 401, 'TOKEN_EXPIRED');
        }
        
        const newPayload = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
            iat: Math.floor(Date.now() / 1000)
        };

        const newaccessToken = jwt.sign(
            newPayload,
            process.env.JWT_SECRET,
            { 
                expiresIn: '24h',
                issuer: 'orangtuaberdaya-backend',
                audience: 'orangtuaberdaya-app'
            }
        );

        const newRefreshToken = jwt.sign(
            newPayload,
            process.env.JWT_REFRESH_SECRET,
            { 
                expiresIn: '7d',
                issuer: 'orangtuaberdaya-backend',
                audience: 'orangtuaberdaya-app'
            }
        );
        
        await prisma.refreshToken.delete({
            where: { token },
        });
        
        await prisma.refreshToken.create({
            data: {
                token: newRefreshToken,
                userId: decoded.userId,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            }
        });

        return { accessToken: newaccessToken, refreshToken: newRefreshToken };
    }

    async resendVerificationEmail(email) {
        // Cek apakah user ada dan belum terverifikasi
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                VerificationToken: {
                    where: {
                        expiresAt: {
                            gte: new Date()
                        }
                    }
                }
            }
        });

        if (!user) {
            throw new AuthError('User tidak ditemukan', 404, 'USER_NOT_FOUND');
        }

        if (user.statusVerifikasi === 'VERIFIED') {
            throw new AuthError('Email sudah terverifikasi', 400, 'ALREADY_VERIFIED');
        }

        // Hapus token lama dan buat yang baru
        await prisma.verificationToken.deleteMany({
            where: { userId: user.userId }
        });

        const token = crypto.randomBytes(32).toString('hex');
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

        await prisma.verificationToken.create({
            data: {
                token: hashedToken,
                userId: user.userId,
                expiresAt: new Date(Date.now() + 1 * 60 * 60 * 1000), // 1 jam
            }
        });

        // Kirim email dengan error handling
        try {
            await sendEmail(email, 'Verifikasi Email', 'Silakan klik link berikut untuk verifikasi email: ' + process.env.BASE_URL + '/auth/verify-email?token=' + token + ' (Link akan kadaluarsa dalam 1 jam)');
            return { message: 'Email verifikasi berhasil dikirim ulang' };
        } catch (emailError) {
            console.error('Failed to resend verification email:', emailError.message);
            throw new AuthError('Gagal mengirim email verifikasi. Silakan coba lagi nanti.', 500, 'EMAIL_SEND_FAILED');
        }
    }
}

module.exports = new AuthService();