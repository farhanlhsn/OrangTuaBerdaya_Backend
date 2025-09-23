// controllers/authController.js
const AuthService = require('../services/authService'); 
const { AuthError } = require('../utils/errors');
const { ok, created, badRequest, unauthorized, internalError } = require('../utils/apiResponse');

class AuthController {
  register = async (req, res, next) => {
    try {
      const user = await AuthService.register(req.body, req);
      return created(res, 'Registrasi berhasil. Silakan cek email untuk verifikasi.', { user });
    } catch (err) {
      next(err);
    }
  };

  login = async (req, res, next) => {
    try {
      const result = await AuthService.loginWithCredentials(req.body, req);
      return ok(res, 'Login berhasil', {
        user: result.user,
        accessToken: result.accessToken,
        accessTokenExpiresIn: result.accessTokenExpiresIn,
        refreshToken: result.refreshToken,
        refreshTokenExpiresIn: result.refreshTokenExpiresIn,
      });
    } catch (err) {
      next(err);
    }
  };

  verifyEmail = async (req, res, next) => {
    try {
      const { token } = req.query;
      if (!token) {
        throw new AuthError('Token tidak ditemukan', 400, 'TOKEN_MISSING');
      }
      const result = await AuthService.verifyEmail(token);
      return ok(res, result.message, result.data);
    } catch (err) {
      next(err);
    }
  };

  refreshToken = async (req, res, next) => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        throw new AuthError('Refresh token tidak ditemukan', 401, 'TOKEN_MISSING');
      }

      const { accessToken, refreshToken: newRefreshToken } =
        await AuthService.refreshToken(refreshToken);

      return ok(res, 'Token berhasil diperbarui', {
        accessToken,
        refreshToken: newRefreshToken,
      });
    } catch (err) {
      next(err);
    }
  };

  logout = async (req, res, next) => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        throw new AuthError('Refresh token tidak ditemukan', 401, 'TOKEN_MISSING');
      }

      await AuthService.logout({ refreshToken }, req);
      return ok(res, 'Logout berhasil');
    } catch (err) {
      next(err);
    }
  };

  resendVerificationEmail = async (req, res, next) => {
    try {
      const { email } = req.body;
      if (!email) {
        throw new AuthError('Email tidak ditemukan', 400, 'EMAIL_MISSING');
      }

      const result = await AuthService.resendVerificationEmail(email);
      return ok(res, result.message);
    } catch (err) {
      next(err);
    }
  };

}

module.exports = new AuthController();
