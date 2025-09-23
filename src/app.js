require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler.js');
const { generalLimiter } = require('./middlewares/rateLimitMiddleware.js');
const { specs, swaggerUi, swaggerOptions } = require('./config/swagger.js');
const app = express();

app.use(cors());
app.use(express.json());

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, swaggerOptions));

// Apply general rate limiting to all routes
app.use(generalLimiter);

// API Routes
app.use('/v1/api/auth', require('./routes/authRoute.js'));
app.use('/v1/api/users', require('./routes/userRoute.js'));
app.use('/v1/api/companies', require('./routes/companyRoute.js'));
app.use('/v1/api/jobs', require('./routes/jobRoute.js'));
app.use('/v1/api/admin', require('./routes/adminRoute.js'));

// Root endpoint
app.get('/v1/api', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the OrangTuaBerdaya API',
    version: '1.0.0',
    documentation: '/api-docs',
    endpoints: {
      auth: '/v1/api/auth',
      users: '/v1/api/users', 
      companies: '/v1/api/companies',
      jobs: '/v1/api/jobs',
      admin: '/v1/api/admin'
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use(errorHandler);

module.exports = app;