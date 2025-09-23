const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'OrangTuaBerdaya API',
      version: '1.0.0',
      description: 'API Documentation for OrangTuaBerdaya - Platform untuk memberdayakan orang tua dalam mencari pekerjaan',
      contact: {
        name: 'OrangTuaBerdaya Team',
        email: 'orangtuaberdaya@gmail.com',
      },
      license: {
        name: 'ISC',
      },
    },
    servers: [
      {
        url: 'http://localhost:6060/v1/api',
        description: 'Development server',
      },
      {
        url: 'https://api.orangtuaberdaya.com/v1/api',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter JWT token in format: Bearer <token>',
        },
      },
      schemas: {
        // User Schemas
        User: {
          type: 'object',
          properties: {
            userId: { type: 'integer', example: 1 },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            nama: { type: 'string', example: 'John Doe' },
            noTelpon: { type: 'string', example: '081234567890' },
            tanggalDaftar: { type: 'string', format: 'date-time' },
            statusVerifikasi: { 
              type: 'string', 
              enum: ['PENDING', 'VERIFIED', 'REJECTED'],
              example: 'PENDING'
            },
            role: { 
              type: 'string', 
              enum: ['PencariKerja', 'PemberiKerja', 'Admin'],
              example: 'PencariKerja'
            },
            ringkasan: { type: 'string', example: 'Experienced professional...' },
            pengalaman: { type: 'string', example: '5 years in marketing...' },
            keterampilan: { 
              type: 'array', 
              items: { type: 'string' },
              example: ['JavaScript', 'Node.js', 'React']
            },
            Pendidikan: { type: 'string', example: 'S1 Teknik Informatika' },
            cvFile: { type: 'string', example: 'https://r2.cloudflare.com/cv/user1.pdf' },
            fotoProfil: { type: 'string', example: 'https://r2.cloudflare.com/profile/user1.jpg' },
            statusProfil: { 
              type: 'string', 
              enum: ['DRAFT', 'INCOMPLETE', 'COMPLETE'],
              example: 'DRAFT'
            },
            ketersediaan: { type: 'string', example: 'Full-time' },
            jabatan: { type: 'string', example: 'Software Developer' },
            departemen: { type: 'string', example: 'IT' }
          }
        },
        
        // Company Schemas
        Company: {
          type: 'object',
          properties: {
            companyId: { type: 'integer', example: 1 },
            namaPerusahaan: { type: 'string', example: 'PT. Tech Indonesia' },
            alamat: { type: 'string', example: 'Jl. Sudirman No. 123, Jakarta' },
            logo: { type: 'string', example: 'https://r2.cloudflare.com/logo/company1.png' },
            deskripsi: { type: 'string', example: 'Leading technology company...' },
            industri: { type: 'string', example: 'Technology' },
            ukuranPerusahaan: { type: 'string', example: '100-500 employees' },
            benefit: { 
              type: 'array', 
              items: { type: 'string' },
              example: ['Health Insurance', 'Flexible Hours', 'Remote Work']
            },
            website: { type: 'string', example: 'https://techindo.com' },
            statusVerifikasi: { 
              type: 'string', 
              enum: ['PENDING', 'VERIFIED', 'REJECTED'],
              example: 'PENDING'
            },
            dokumenPendukung: { 
              type: 'array', 
              items: { type: 'string' },
              example: ['https://r2.cloudflare.com/docs/siup.pdf', 'https://r2.cloudflare.com/docs/nib.pdf']
            },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' }
          }
        },
        
        // Job Schemas
        Job: {
          type: 'object',
          properties: {
            jobId: { type: 'integer', example: 1 },
            judulPosisi: { type: 'string', example: 'Senior Frontend Developer' },
            kategori: { type: 'string', example: 'Technology' },
            deskripsi: { type: 'string', example: 'We are looking for experienced...' },
            persyaratan: { 
              type: 'array', 
              items: { type: 'string' },
              example: ['3+ years experience', 'React expertise', 'Bachelor degree']
            },
            gaji: { 
              type: 'string', 
              enum: ['BELOW_3JT', 'RANGE_3JT_5JT', 'RANGE_5JT_10JT', 'RANGE_10JT_20JT', 'ABOVE_20JT', 'NEGOTIABLE'],
              example: 'RANGE_10JT_20JT'
            },
            lokasi: { type: 'string', example: 'Jakarta' },
            tipeKerja: { 
              type: 'string', 
              enum: ['FULL_TIME', 'PART_TIME', 'REMOTE', 'HYBRID', 'FLEXIBLE'],
              example: 'FULL_TIME'
            },
            jadwalKerja: { 
              type: 'string', 
              enum: ['FULL_TIME', 'PART_TIME', 'SHIFT', 'FLEXIBLE', 'ON_CALL'],
              example: 'FULL_TIME'
            },
            tanggalPosting: { type: 'string', format: 'date-time' },
            deadline: { type: 'string', format: 'date-time' },
            status: { 
              type: 'string', 
              enum: ['DRAFT', 'ACTIVE', 'CLOSED', 'EXPIRED', 'CANCELLED'],
              example: 'ACTIVE'
            }
          }
        },
        
        // Request/Response Schemas
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'nama', 'role'],
          properties: {
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            password: { type: 'string', minLength: 8, example: 'password123' },
            nama: { type: 'string', example: 'John Doe' },
            role: { 
              type: 'string', 
              enum: ['PencariKerja', 'PemberiKerja'],
              example: 'PencariKerja'
            }
          }
        },
        
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            password: { type: 'string', example: 'password123' }
          }
        },
        
        LoginResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Login berhasil' },
            data: {
              type: 'object',
              properties: {
                user: { $ref: '#/components/schemas/User' },
                accessToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                accessTokenExpiresIn: { type: 'string', example: '1h' },
                refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                refreshTokenExpiresIn: { type: 'string', example: '7d' }
              }
            }
          }
        },
        
        CreateCompanyRequest: {
          type: 'object',
          required: ['namaPerusahaan', 'alamat', 'deskripsi', 'industri', 'ukuranPerusahaan', 'benefit'],
          properties: {
            namaPerusahaan: { type: 'string', example: 'PT. Tech Indonesia' },
            alamat: { type: 'string', example: 'Jl. Sudirman No. 123, Jakarta' },
            deskripsi: { type: 'string', example: 'Leading technology company in Indonesia' },
            industri: { type: 'string', example: 'Technology' },
            ukuranPerusahaan: { type: 'string', example: '100-500 employees' },
            benefit: { 
              type: 'array', 
              items: { type: 'string' },
              example: ['Health Insurance', 'Flexible Hours', 'Remote Work']
            },
            website: { type: 'string', example: 'https://techindo.com' }
          }
        },
        
        CreateJobRequest: {
          type: 'object',
          required: ['judulPosisi', 'kategori', 'deskripsi', 'persyaratan', 'gaji', 'lokasi', 'tipeKerja', 'jadwalKerja', 'deadline'],
          properties: {
            judulPosisi: { type: 'string', example: 'Senior Frontend Developer' },
            kategori: { type: 'string', example: 'Technology' },
            deskripsi: { type: 'string', example: 'We are looking for an experienced frontend developer...' },
            persyaratan: { 
              type: 'array', 
              items: { type: 'string' },
              example: ['3+ years experience with React', 'Bachelor degree in Computer Science', 'Good communication skills']
            },
            gaji: { 
              type: 'string', 
              enum: ['BELOW_3JT', 'RANGE_3JT_5JT', 'RANGE_5JT_10JT', 'RANGE_10JT_20JT', 'ABOVE_20JT', 'NEGOTIABLE'],
              example: 'RANGE_10JT_20JT'
            },
            lokasi: { type: 'string', example: 'Jakarta' },
            tipeKerja: { 
              type: 'string', 
              enum: ['FULL_TIME', 'PART_TIME', 'REMOTE', 'HYBRID', 'FLEXIBLE'],
              example: 'FULL_TIME'
            },
            jadwalKerja: { 
              type: 'string', 
              enum: ['FULL_TIME', 'PART_TIME', 'SHIFT', 'FLEXIBLE', 'ON_CALL'],
              example: 'FULL_TIME'
            },
            deadline: { type: 'string', format: 'date-time', example: '2024-12-31T23:59:59.000Z' }
          }
        },
        
        // Standard API Response
        ApiResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' },
            data: { type: 'object' }
          }
        },
        
        // Error Response
        ErrorResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' },
            error: { 
              type: 'object',
              properties: {
                code: { type: 'string', example: 'VALIDATION_ERROR' },
                details: { type: 'object' }
              }
            }
          }
        },
        
        // Pagination
        PaginationMeta: {
          type: 'object',
          properties: {
            total: { type: 'integer', example: 100 },
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 20 },
            totalPages: { type: 'integer', example: 5 },
            hasNext: { type: 'boolean', example: true },
            hasPrev: { type: 'boolean', example: false }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and authorization endpoints'
      },
      {
        name: 'Users',
        description: 'User profile management endpoints'
      },
      {
        name: 'Companies',
        description: 'Company profile management endpoints'
      },
      {
        name: 'Jobs',
        description: 'Job listing management endpoints'
      },
      {
        name: 'Admin',
        description: 'Admin panel endpoints for verification and management'
      }
    ]
  },
  apis: [
    './src/routes/*.js', // Path ke semua route files
    './src/controllers/*.js', // Path ke controllers jika ada docs tambahan
  ],
};

const specs = swaggerJsdoc(options);

// Custom CSS untuk styling Swagger UI
const customCss = `
  .swagger-ui .topbar { display: none }
  .swagger-ui .info .title { color: #2563eb }
  .swagger-ui .scheme-container { background: #f8fafc; padding: 20px; border-radius: 8px; }
`;

const swaggerOptions = {
  explorer: true,
  customCss,
  customSiteTitle: "OrangTuaBerdaya API Documentation",
  customfavIcon: "/favicon.ico",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'none',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true
  }
};

module.exports = { 
  specs, 
  swaggerUi, 
  swaggerOptions 
};
