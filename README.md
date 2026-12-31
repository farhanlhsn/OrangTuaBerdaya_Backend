# OrangTuaBerdaya Backend

Backend API untuk aplikasi OrangTuaBerdaya - platform untuk memberdayakan orang tua.

## 🚀 Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (JSON Web Token)
- **File Upload**: Multer
- **Environment**: dotenv
- **Development**: Nodemon

## 📋 Prerequisites

Pastikan Anda telah menginstall:

- [Node.js](https://nodejs.org/) (v18 atau lebih baru)
- [PostgreSQL](https://www.postgresql.org/) (v17 atau lebih baru)
- [npm](https://www.npmjs.com/) atau [yarn](https://yarnpkg.com/)

## 🛠️ Installation

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd OrangTuaBerdaya_Backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   
   Buat file `.env` di root directory dan isi dengan:
   ```env
   PORT=6060
   DATABASE_URL="postgresql://user:pass@localhost:5432/careforce?schema=public&connection_limit=5&socket_timeout=3"
   JWT_SECRET="xxxxxx"
   JWT_REFRESH_SECRET="xxxxx"
   JWT_EXPIRES_IN=1d
   UPLOAD_DIR="./uploads"
   FILE_SIZE_LIMIT=2 # dalam MB

   GMAIL_CLIENT_ID = "xxxxxx-xxxxxxxxx.apps.googleusercontent.com"
   GMAIL_CLIENT_SECRET = "xxxxx-xxxxxxxxx"
   GMAIL_REDIRECT_URI = "https://developers.google.com/oauthplayground"
   GMAIL_REFRESH_TOKEN = "1//xxxxxxx-xxxxxxxx-xxxxxxx"
   GMAIL_USER = "xxxxx@gmail.com"

   BASE_URL = "http://localhost:6060/v1/api"

   // The worker link that you use the proxy
   R2_PUBLIC_URL="xxxx.com"

   R2_ACCESSKEY="xxxxx"
   R2_SECRETACCESSKEY="xxxxx"

   // Your R2 API URL
   R2_URL="https://xxxxxxxx.r2.cloudflarestorage.com"

   R2_BUCKET_NAME="otb-upload-file"
   R2_ACCOUNT_ID="xxxxxxx"
   ```

4. **Setup database**
   
   Pastikan PostgreSQL server berjalan, lalu buat database:
   ```sql
   CREATE DATABASE careforce;
   ```

5. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

6. **Run database migrations** (jika ada)
   ```bash
   npx prisma migrate dev
   ```

7. **Start development server**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
OrangTuaBerdaya_Backend/
├── src/
│   ├── app.js              # Express app configuration
│   ├── server.js           # Server entry point
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── middlewares/        # Custom middlewares
│   ├── models/             # Data models
│   ├── routes/             # API routes
│   ├── service/            # Business logic services
│   └── utils/
│       └── prisma.js       # Prisma client instance
├── prisma/
│   └── schema.prisma       # Database schema
├── generated/              # Generated Prisma client (ignored by git)
├── uploads/                # File uploads directory
│   ├── cv/                 # CV uploads
│   └── profilePicture/     # Profile picture uploads
├── .env                    # Environment variables (ignored by git)
├── .gitignore             # Git ignore rules
├── Dockerfile             # Docker configuration
├── package.json           # NPM dependencies and scripts
└── README.md              # Project documentation
```

## 🔧 Available Scripts

```bash
# Start development server with auto-reload
npm run dev

# Start production server
npm start
```

## 📚 API Documentation

### 🌐 Interactive Documentation (Swagger)

Akses dokumentasi API interaktif di:
```
http://localhost:6060/api-docs
```

### Base URL
```
Development: http://localhost:6060/v1/api
Production:  https://api.orangtuaberdaya.com/v1/api
```

### 🔐 Authentication

API menggunakan JWT (JSON Web Token). Setelah login, gunakan access token di header:
```http
Authorization: Bearer <your-access-token>
```

### 📋 Available Endpoints

#### 🔑 Authentication (`/auth`)
- `POST /register` - Register new user
- `POST /login` - Login user  
- `POST /refresh` - Refresh access token
- `GET /verify-email` - Verify email address
- `POST /resend-verification` - Resend verification email
- `POST /logout` - Logout user

#### 👤 Users (`/users`)
- `PUT /edit-profile` - Edit user profile
- `POST /upload/{uploadType}` - Upload files (CV, profile picture)

#### 🏢 Companies (`/companies`)
- `POST /` - Create company profile
- `GET /` - Get all companies (public)
- `GET /{companyId}` - Get company details
- `PUT /{companyId}` - Update company profile
- `POST /{companyId}/logo` - Upload company logo
- `DELETE /{companyId}/logo` - Delete company logo
- `POST /{companyId}/documents` - Upload supporting documents
- `POST /request-verification` - Request company verification

#### 💼 Jobs (`/jobs`)
- `GET /` - List jobs with filtering & pagination
- `GET /{jobId}` - Get job details
- `POST /` - Create new job (PemberiKerja only)
- `PUT /{jobId}` - Update job
- `DELETE /{jobId}` - Delete job
- `GET /my/listings` - Get user's job listings

#### ⚙️ Admin (`/admin`)
- `GET /companies/pending` - Get pending companies
- `GET /companies/stats` - Get verification statistics
- `GET /companies` - Get all companies (admin view)
- `GET /companies/{companyId}` - Get company details (admin)
- `POST /companies/{companyId}/verify` - Verify company
- `POST /companies/{companyId}/reject` - Reject company

### 👥 User Roles

- **PencariKerja**: Browse jobs, manage profile, apply for jobs
- **PemberiKerja**: Create company profile, post jobs, manage applications
- **Admin**: Verify companies, manage platform

### 📁 File Upload Support

- **Profile Picture**: JPG, PNG, WEBP (max 2MB)
- **CV**: PDF (max 5MB)
- **Company Logo**: JPG, PNG, WEBP (max 2MB)
- **Company Documents**: PDF, JPG, PNG (max 10MB per file)

### 🚦 Rate Limiting

- Authentication: 5 requests/15min
- File Upload: 10 requests/15min
- General API: 1000 requests/15min
- Search: 100 requests/15min

### 🔧 Testing API

**With cURL:**
```bash
# Register
curl -X POST http://localhost:6060/v1/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","nama":"Test User","role":"PencariKerja"}'

# Login  
curl -X POST http://localhost:6060/v1/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Get jobs
curl -X GET "http://localhost:6060/v1/api/jobs?page=1&limit=10" \
  -H "Authorization: Bearer <your-token>"
```

**With Swagger UI:**
1. Buka http://localhost:6060/api-docs
2. Click "Authorize" button
3. Enter: `Bearer <your-access-token>`
4. Test endpoints langsung dari browser


## 🗄️ Database

Project menggunakan PostgreSQL dengan Prisma ORM. Schema database didefinisikan di `prisma/schema.prisma`.

### Prisma Commands

```bash
# Generate Prisma client
npx prisma generate

# View database in browser
npx prisma studio

# Apply schema changes to database
npx prisma db push

# Create and apply migrations
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

## 🔍 Development

### Logging

Prisma queries akan di-log secara otomatis dalam development mode, termasuk:
- Query SQL
- Parameters
- Duration

### Error Handling

API menggunakan centralized error handling untuk menangani berbagai jenis error:
- Validation errors
- Authentication errors
- Database errors
- File upload errors

## 🐳 Docker

Untuk menjalankan dengan Docker:

```bash
# Build image
docker build -t orangtuaberdaya-backend .

# Run container
docker run -p 6060:6060 orangtuaberdaya-backend
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

Copyright (C) 2025 Muhammad Farhan Al Hasan

This project is licensed under the [GNU Affero General Public License v3.0](LICENSE) or later (`AGPL-3.0-or-later`). If you distribute a modified version, or run one for others to use over a network, you must provide its source code under the same license.

## 👥 Team

- **Developer**: [Your Name]
- **Project**: OrangTuaBerdaya

## 📞 Support

Jika Anda mengalami masalah atau memiliki pertanyaan, silakan buat issue di repository ini atau hubungi tim development.

---

**Happy Coding! 🚀**
