# Training App API Documentation

This document provides comprehensive documentation for all the APIs in the training application. All APIs are RESTful and return JSON responses.

## Authentication

All API endpoints require authentication except for login and signup. Include the session token in your requests.

## Base URL
```
/api
```

## API Endpoints

### Authentication APIs

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": { ... },
  "profile": { ... },
  "session": { ... }
}
```

#### POST /api/auth/signup
Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe",
  "role": "student" // optional: "student", "admin", "instructor"
}
```

**Response:**
```json
{
  "user": { ... },
  "session": { ... },
  "message": "User created successfully..."
}
```

#### GET /api/auth/profile
Get current user's profile.

**Response:**
```json
{
  "user": { ... },
  "profile": { ... }
}
```

#### PUT /api/auth/profile
Update current user's profile.

**Request Body:**
```json
{
  "fullName": "John Doe",
  "role": "student" // optional
}
```

#### POST /api/auth/logout
Logout current user.

### Course Management APIs

#### GET /api/courses
Get all courses with modules and enrollment data.

**Response:**
```json
{
  "courses": [
    {
      "id": "uuid",
      "title": "Course Title",
      "description": "Course Description",
      "thumbnail_url": "url",
      "modules": [...],
      "enrollments": [...]
    }
  ]
}
```

#### POST /api/courses
Create a new course. (Admin/Instructor only)

**Request Body:**
```json
{
  "title": "Course Title",
  "description": "Course Description",
  "thumbnailUrl": "url" // optional
}
```

#### GET /api/courses/[id]
Get a specific course with all modules.

#### PUT /api/courses/[id]
Update a course. (Admin/Instructor only)

#### DELETE /api/courses/[id]
Delete a course. (Admin/Instructor only)

### Module Management APIs

#### GET /api/courses/[id]/modules
Get all modules for a specific course.

#### POST /api/courses/[id]/modules
Create a new module. (Admin/Instructor only)

**Request Body:**
```json
{
  "title": "Module Title",
  "description": "Module Description",
  "content": "Module content",
  "videoUrl": "video_url",
  "orderIndex": 1
}
```

#### GET /api/modules/[id]
Get a specific module with course and test data.

#### PUT /api/modules/[id]
Update a module. (Admin/Instructor only)

#### DELETE /api/modules/[id]
Delete a module. (Admin/Instructor only)

### Enrollment APIs

#### GET /api/enrollments
Get enrollments. Students see only their own, admins see all.

**Query Parameters:**
- `userId` - Filter by user ID (admin only)

#### POST /api/enrollments
Enroll in a course.

**Request Body:**
```json
{
  "courseId": "course_uuid",
  "userId": "user_uuid" // optional, admin only
}
```

#### GET /api/enrollments/[id]
Get a specific enrollment.

#### PUT /api/enrollments/[id]
Update enrollment (mark as completed). (Admin/Instructor only)

#### DELETE /api/enrollments/[id]
Unenroll from a course.

### Progress Tracking APIs

#### GET /api/progress
Get progress records.

**Query Parameters:**
- `userId` - Filter by user ID (admin only)
- `courseId` - Filter by course ID

#### POST /api/progress
Mark module as completed.

**Request Body:**
```json
{
  "moduleId": "module_uuid",
  "completed": true,
  "userId": "user_uuid" // optional, admin only
}
```

#### GET /api/progress/[id]
Get a specific progress record.

#### PUT /api/progress/[id]
Update progress record.

#### DELETE /api/progress/[id]
Delete progress record.

### Test APIs

#### GET /api/tests
Get tests.

**Query Parameters:**
- `moduleId` - Filter by module ID

#### POST /api/tests
Create a new test. (Admin/Instructor only)

**Request Body:**
```json
{
  "moduleId": "module_uuid",
  "title": "Test Title",
  "type": "pre", // or "post"
  "questions": [...],
  "passingScore": 70
}
```

#### GET /api/tests/[id]
Get a specific test.

#### PUT /api/tests/[id]
Update a test. (Admin/Instructor only)

#### DELETE /api/tests/[id]
Delete a test. (Admin/Instructor only)

### Test Results APIs

#### GET /api/test-results
Get test results.

**Query Parameters:**
- `userId` - Filter by user ID (admin only)
- `testId` - Filter by test ID

#### POST /api/test-results
Submit test results.

**Request Body:**
```json
{
  "testId": "test_uuid",
  "answers": {...},
  "score": 85
}
```

#### GET /api/test-results/[id]
Get a specific test result.

### Student Management APIs

#### GET /api/students
Get all students. (Admin/Instructor only)

**Query Parameters:**
- `role` - Filter by role (default: "student")

#### GET /api/students/[id]
Get specific student details.

#### PUT /api/students/[id]
Update student profile. (Admin/Instructor only)

#### DELETE /api/students/[id]
Delete student. (Admin only)

### Analytics & Reporting APIs

#### GET /api/analytics
Get analytics data. (Admin/Instructor only)

**Query Parameters:**
- `type` - Analytics type: "overview", "courses", "students", "progress", "tests"

**Response Examples:**

**Overview Analytics:**
```json
{
  "analytics": {
    "totalCourses": 10,
    "totalStudents": 50,
    "totalEnrollments": 120,
    "totalModules": 45,
    "totalProgress": 200,
    "totalTestResults": 150,
    "completedProgress": 180,
    "completedEnrollments": 80,
    "progressCompletionRate": 90,
    "enrollmentCompletionRate": 67
  }
}
```

#### GET /api/dashboard
Get dashboard data based on user role.

**Response for Students:**
```json
{
  "type": "student",
  "stats": {
    "enrolledCourses": 3,
    "completedModules": 12,
    "totalModules": 20,
    "overallProgress": 60
  },
  "enrollments": [...],
  "recentProgress": [...],
  "recentTestResults": [...]
}
```

**Response for Admins:**
```json
{
  "type": "admin",
  "stats": {
    "totalCourses": 10,
    "totalStudents": 50,
    "totalEnrollments": 120,
    "totalModules": 45
  },
  "recentEnrollments": [...],
  "recentProgress": [...]
}
```

#### GET /api/reports/export
Export reports as CSV files.

**Query Parameters:**
- `type` - Report type: "students", "courses", "progress"

## Error Responses

All APIs return consistent error responses:

```json
{
  "error": "Error message"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Authentication & Authorization

### Role-Based Access Control

- **Students**: Can access their own data, enroll in courses, track progress, take tests
- **Instructors**: Can manage courses, modules, tests, view student progress
- **Admins**: Full access to all features and data

### Security Features

- Row Level Security (RLS) enabled on all database tables
- JWT-based authentication via Supabase
- Role-based authorization checks on all endpoints
- Input validation and sanitization

## Usage Examples

### Frontend Integration

```javascript
// Login
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

// Get courses
const courses = await fetch('/api/courses', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// Enroll in course
const enrollment = await fetch('/api/enrollments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ courseId })
});

// Mark module complete
const progress = await fetch('/api/progress', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ moduleId, completed: true })
});
```

## Database Schema

The APIs work with the following main entities:

- **profiles** - User profiles with roles
- **courses** - Training courses
- **modules** - Course modules/lessons
- **tests** - Pre/post tests for modules
- **enrollments** - Student course enrollments
- **progress** - Module completion tracking
- **test_results** - Test submission results

All relationships are properly maintained with foreign keys and cascade deletes where appropriate.




