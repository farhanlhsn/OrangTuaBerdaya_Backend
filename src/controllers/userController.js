const userService = require('../services/userService');
const { ok, created, badRequest, internalError } = require('../utils/apiResponse');

/**
 * Edit user profile
 * PUT /api/users/edit-profile
 */
const editProfile = async (req, res, next) => {
    try {
        const result = await userService.editProfile(req.body, req);
        return ok(res, result.message, result.data);
    }
    catch (error) {
        next(error);
    }
};

/**
 * Upload file and update user profile
 * POST /api/users/upload/:uploadType
 */
const uploadFile = async (req, res, next) => {
    try {
        const { uploadType } = req.params; // Ambil dari URL params
        const { userId } = req.user;

        const result = await userService.uploadFile(req.file, uploadType, userId);
        return created(res, result.message, result.data);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    editProfile,
    uploadFile
};