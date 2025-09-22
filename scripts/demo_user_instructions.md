# Demo User Setup Instructions

## The Problem
The demo profiles aren't being created because we need actual users in Supabase's authentication system, not just profiles.

## Solution: Create Demo Users Manually

### Step 1: Go to Supabase Dashboard
1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Authentication** → **Users** in the left sidebar

### Step 2: Create Demo Users
Click **"Add user"** and create these two users:

#### Admin User:
- **Email**: `admin@demo.com`
- **Password**: `admin123`
- **Email Confirm**: ✅ (check this box)
- **User Metadata**: 
  ```json
  {
    "full_name": "Admin User",
    "role": "admin"
  }
  ```

#### Student User:
- **Email**: `student@demo.com`
- **Password**: `student123`
- **Email Confirm**: ✅ (check this box)
- **User Metadata**:
  ```json
  {
    "full_name": "Student User", 
    "role": "student"
  }
  ```

### Step 3: Verify Setup
After creating the users, run this SQL in your Supabase SQL Editor to verify:

```sql
-- Check if users were created
SELECT id, email, full_name, role FROM public.profiles 
WHERE email IN ('admin@demo.com', 'student@demo.com');

-- Check if demo data was set up for student
SELECT 
    p.email,
    COUNT(DISTINCT e.course_id) as enrolled_courses,
    COUNT(DISTINCT pr.module_id) as completed_modules
FROM public.profiles p
LEFT JOIN public.enrollments e ON p.id = e.user_id
LEFT JOIN public.progress pr ON p.id = pr.user_id AND pr.completed = true
WHERE p.email = 'student@demo.com'
GROUP BY p.id, p.email;
```

### Step 4: Test Login
Now you can test logging in with:
- **Admin**: `admin@demo.com` / `admin123`
- **Student**: `student@demo.com` / `student123`

## Alternative: Use the Clean Setup Script
If you want to start fresh, run `scripts/clean_setup.sql` first, then follow the steps above.

## What Happens Automatically
When you create users through the dashboard:
1. The `handle_new_user()` trigger automatically creates profiles
2. The `auto_setup_demo_data()` trigger sets up demo data for the student
3. The student gets enrolled in all courses with sample progress and test results
