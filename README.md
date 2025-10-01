# StudyCompanion API

A comprehensive backend API for an educational platform that connects students with teachers for academic assignments and tasks. Built with Node.js, TypeScript, Express, Prisma, and MongoDB.

## 🚀 Features

- **User Management**: Multi-role authentication system (Admin, Teacher, Student)
- **Task Management**: Students can create tasks and get help from teachers
- **Bidding System**: Teachers can bid on student tasks
- **Real-time Chat**: Assignment and support chat rooms using Socket.IO
- **Payment Integration**: Stripe payment system with refund capabilities
- **File Management**: Upload and manage assignment files
- **Review System**: Students can review teachers after task completion
- **Subject Management**: Organized subject categories for tasks

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Real-time Communication**: Socket.IO
- **Payment Processing**: Stripe
- **File Upload**: Multer with DigitalOcean Spaces/AWS S3
- **Email Service**: Nodemailer with Brevo
- **Validation**: Zod
- **Security**: bcrypt for password hashing

## 📋 Prerequisites

Before running this project, make sure you have:

- Node.js (v16 or higher)
- MongoDB database
- Stripe account for payments
- Email service credentials (Brevo/SMTP)
- DigitalOcean Spaces or AWS S3 for file storage (optional)

## ⚡ Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd hossaintou22-main
```

### 2. Install dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="mongodb://username:password@host:port/database"

# Server
NODE_ENV=development
PORT=5000

# JWT Configuration
JWT_SECRET=your-jwt-secret-key
EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your-refresh-token-secret
REFRESH_TOKEN_EXPIRES_IN=365d
RESET_PASS_TOKEN=your-reset-password-token
RESET_PASS_TOKEN_EXPIRES_IN=10m

# Password Encryption
BCRYPT_SALT_ROUNDS=12

# Email Configuration
EMAIL=your-email@example.com
BREVO_PASS=your-brevo-password

# Frontend URL
FRONTEND_URL=http://localhost:3000
RESET_PASS_LINK=http://localhost:3000/reset-password

# Stripe
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key

# DigitalOcean Spaces (Optional)
DO_SPACE_ENDPOINT=https://nyc3.digitaloceanspaces.com
DO_SPACE_ACCESS_KEY=your-access-key
DO_SPACE_SECRET_KEY=your-secret-key
DO_SPACE_BUCKET=your-bucket-name
DO_SPACE_REGION=nyc3
```

### 4. Database Setup

```bash
# Generate Prisma Client
npx prisma generate

# Run database migrations (if using PostgreSQL/MySQL)
# For MongoDB, this step is not needed
```

### 5. Run the application

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

The server will start on `http://localhost:5000` (or your configured PORT).

## 📚 API Documentation

Base URL: `http://localhost:5000/api/v1`

### Authentication Routes (`/auth`)

| Method | Endpoint                | Description               | Auth Required |
| ------ | ----------------------- | ------------------------- | ------------- |
| POST   | `/auth/login`           | User login                | ❌            |
| POST   | `/auth/logout`          | User logout               | ❌            |
| GET    | `/auth/profile`         | Get current user profile  | ✅            |
| PUT    | `/auth/change-password` | Change user password      | ✅            |
| POST   | `/auth/forgot-password` | Request password reset    | ❌            |
| POST   | `/auth/reset-password`  | Reset password with token | ❌            |
| POST   | `/auth/verify-user`     | Verify user account       | ❌            |

### User Routes (`/users`)

| Method | Endpoint             | Description         | Auth Required | Roles |
| ------ | -------------------- | ------------------- | ------------- | ----- |
| POST   | `/users/register`    | Create new user     | ❌            | -     |
| GET    | `/users`             | Get all users       | ✅            | Admin |
| GET    | `/users/:id`         | Get user by ID      | ✅            | Admin |
| PUT    | `/users/profile`     | Update user profile | ✅            | All   |
| PUT    | `/users/:id`         | Update user by ID   | ✅            | Admin |
| PUT    | `/users/:id/block`   | Block user          | ✅            | Admin |
| PUT    | `/users/:id/unblock` | Unblock user        | ✅            | Admin |

### Teacher Routes (`/teachers`)

| Method | Endpoint                        | Description                           | Auth Required | Roles          |
| ------ | ------------------------------- | ------------------------------------- | ------------- | -------------- |
| POST   | `/teachers`                     | Create teacher profile                | ✅            | Teacher        |
| GET    | `/teachers`                     | Get all teachers                      | ❌            | -              |
| GET    | `/teachers/:id`                 | Get teacher by ID                     | ❌            | -              |
| GET    | `/teachers/my-teacher-id`       | Get current teacher ID                | ✅            | Teacher        |
| GET    | `/teachers/teacher-subjects`    | Get all teacher-subject relationships | ❌            | -              |
| PATCH  | `/teachers`                     | Update teacher profile                | ✅            | Teacher        |
| DELETE | `/teachers/:id`                 | Delete teacher                        | ✅            | Teacher, Admin |
| POST   | `/teachers/subjects/:subjectId` | Add subject to teacher                | ✅            | Teacher        |
| DELETE | `/teachers/subjects/:subjectId` | Remove subject from teacher           | ✅            | Teacher        |

### Task Routes (`/tasks`)

| Method | Endpoint            | Description                      | Auth Required | Roles   |
| ------ | ------------------- | -------------------------------- | ------------- | ------- |
| POST   | `/tasks`            | Create new task                  | ✅            | Student |
| GET    | `/tasks`            | Get all tasks                    | ❌            | -       |
| GET    | `/tasks/:id`        | Get task by ID                   | ❌            | -       |
| GET    | `/tasks/teacher`    | Get available tasks for teachers | ✅            | Teacher |
| GET    | `/tasks/teacher/me` | Get teacher's assigned tasks     | ✅            | Teacher |
| GET    | `/tasks/student/me` | Get student's tasks              | ✅            | Student |
| PATCH  | `/tasks/:id`        | Update task                      | ✅            | Admin   |
| PATCH  | `/tasks/status/:id` | Update task status               | ✅            | Admin   |

### Bid Routes (`/bids`)

| Method | Endpoint            | Description                 | Auth Required | Roles          |
| ------ | ------------------- | --------------------------- | ------------- | -------------- |
| POST   | `/bids`             | Create new bid              | ✅            | Teacher        |
| GET    | `/bids`             | Get all bids                | ❌            | -              |
| GET    | `/bids/:id`         | Get bid by ID               | ❌            | -              |
| GET    | `/bids/teachers/me` | Get teacher's bids          | ✅            | Teacher        |
| GET    | `/bids/students/me` | Get student's received bids | ✅            | Student        |
| PATCH  | `/bids/:id`         | Update bid                  | ✅            | Teacher        |
| PATCH  | `/bids/accept/:id`  | Accept bid                  | ✅            | Student        |
| DELETE | `/bids/:id`         | Delete bid                  | ✅            | Teacher, Admin |

### Subject Routes (`/subjects`)

| Method | Endpoint        | Description        | Auth Required | Roles          |
| ------ | --------------- | ------------------ | ------------- | -------------- |
| POST   | `/subjects`     | Create new subject | ✅            | Admin, Teacher |
| GET    | `/subjects`     | Get all subjects   | ❌            | -              |
| GET    | `/subjects/:id` | Get subject by ID  | ❌            | -              |
| PATCH  | `/subjects/:id` | Update subject     | ✅            | Admin          |
| DELETE | `/subjects/:id` | Delete subject     | ✅            | Admin          |

### Payment Routes (`/payments`)

| Method | Endpoint                   | Description          | Auth Required | Roles |
| ------ | -------------------------- | -------------------- | ------------- | ----- |
| GET    | `/payments`                | Get all payments     | ✅            | Admin |
| GET    | `/payments/:id`            | Get payment by ID    | ✅            | Admin |
| PUT    | `/payments/:id/mark-paid`  | Mark payment as paid | ✅            | Admin |
| POST   | `/payments/:taskId/refund` | Process refund       | ✅            | Admin |

### File Upload Routes (`/uploads`)

| Method | Endpoint                   | Description            | Auth Required |
| ------ | -------------------------- | ---------------------- | ------------- |
| POST   | `/uploads/multiple/images` | Upload multiple images | ❌            |
| POST   | `/uploads/multiple/files`  | Upload multiple files  | ❌            |

### Other Routes

- **Preview Files** (`/preview-file`): Manage task preview files
- **Submission Files** (`/submission-file`): Manage task submission files
- **Assignment Chat** (`/assignment-rooms`, `/assignment-messages`): Real-time chat for assignments
- **Support Chat** (`/support-rooms`, `/support-messages`): Customer support chat
- **Reviews** (`/teacher-task-reviews`): Teacher review system
- **Testimonials** (`/testimonials`): Platform testimonials
- **Tips** (`/tips`): Teacher tipping system
- **Contact** (`/contact-us`): Contact form submissions

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles

- **ADMIN**: Full system access
- **TEACHER**: Can create teacher profile, bid on tasks, manage assignments
- **STUDENT**: Can create tasks, accept bids, make payments

## 💾 Database Models

Key database models include:

- **User**: Base user information with role-based access
- **Teacher**: Teacher-specific profile and qualifications
- **Task**: Assignment tasks created by students
- **Bid**: Teacher bids on student tasks
- **Subject**: Academic subjects for task categorization
- **Payment**: Payment processing and tracking
- **Chat Rooms & Messages**: Real-time communication
- **Reviews**: Teacher performance reviews

## 🚦 API Response Format

All API responses follow this format:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation successful",
  "data": {
    // Response data
  }
}
```

Error responses:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Error message",
  "error": {
    "path": "/api/v1/endpoint",
    "message": "Detailed error information"
  }
}
```

## 🧪 Development Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Generate Prisma client
npm run postinstall

# Generate new module (custom script)
npm run generate
npm run cModule
```

## 📁 Project Structure

```
src/
├── app/
│   ├── modules/          # Feature modules (Auth, User, Task, etc.)
│   ├── middlewares/      # Express middlewares
│   ├── routes/          # Route definitions
│   ├── utils/           # Utility functions
│   └── socketHandler.ts # Socket.IO configuration
├── config/              # Configuration files
├── errors/              # Error handling
├── helpers/             # Helper functions
├── interfaces/          # TypeScript interfaces
├── shared/              # Shared utilities
├── app.ts              # Express app configuration
└── server.ts           # Server startup
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 📞 Support

For support and questions, please contact the development team or create an issue in the repository.
