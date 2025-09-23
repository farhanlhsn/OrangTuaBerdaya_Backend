const JobService = require('../services/jobService');
const { ok, created } = require('../utils/apiResponse');
const { CustomError } = require('../utils/errors');
const { jobIdParamSchema } = require('../validators/jobValidator');

class JobController {
    listJobs = async (req, res, next) => {
        try {
          const result = await JobService.listJobs(req.query, req);
          return ok(res, result.message, result.data);
        } catch (e) { next(e); }
    };
      
    getJob = async (req, res, next) => {
        try {
            const { jobId } = jobIdParamSchema.parse(req.params);
            const result = await JobService.getJob(jobId, req);
            return ok(res, result.message, result.data);
        } catch (e) { next(e); }
    };

    createJob = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new CustomError('Authentication required', 401);
            }
            const result = await JobService.createJob(req.body, req);
            return created(res, result.message, result.data);
        } catch (e) { next(e); }
    };

    updateJob = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new CustomError('Authentication required', 401);
            }
            const { jobId } = jobIdParamSchema.parse(req.params);
            const result = await JobService.updateJob(jobId, req.body, req);
            return ok(res, result.message, result.data);
        } catch (e) { next(e); }
    };

    deleteJob = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new CustomError('Authentication required', 401);
            }
            const { jobId } = jobIdParamSchema.parse(req.params);
            const result = await JobService.deleteJob(jobId, req);
            return ok(res, result.message, result.data);
        } catch (e) { next(e); }
    };

    getMyJobs = async (req, res, next) => {
        try {
            if (!req.user) {
                throw new CustomError('Authentication required', 401);
            }
            const result = await JobService.getMyJobs(req);
            return ok(res, result.message, result.data);
        } catch (e) { next(e); }
    };
}

module.exports = new JobController();
