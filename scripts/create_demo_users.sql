-- Create demo users with proper authentication
-- This script creates actual auth users that can be used for login

-- First, let's create a function to create demo users
-- Note: This requires admin privileges and uses Supabase's auth functions

-- Create demo users in the auth.users table
-- WARNING: This requires service role key, not anon key
-- You'll need to run this with elevated privileges

-- Method 1: Using Supabase Admin API (Recommended)
-- This should be done through the Supabase dashboard or using the admin API

-- Method 2: Create a function that can be called with service role
CREATE OR REPLACE FUNCTION create_demo_user(
    user_email TEXT,
    user_password TEXT,
    user_full_name TEXT,
    user_role TEXT DEFAULT 'student'
)
RETURNS UUID AS $$
DECLARE
    new_user_id UUID;
BEGIN
    -- This function requires service role privileges
    -- It creates a user in auth.users and then creates the profile
    
    -- Insert into auth.users (this requires admin privileges)
    INSERT INTO auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        recovery_sent_at,
        last_sign_in_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at,
        confirmation_token,
        email_change,
        email_change_token_new,
        recovery_token
    ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        gen_random_uuid(),
        'authenticated',
        'authenticated',
        user_email,
        crypt(user_password, gen_salt('bf')),
        NOW(),
        NULL,
        NULL,
        '{"provider": "email", "providers": ["email"]}',
        json_build_object('full_name', user_full_name, 'role', user_role),
        NOW(),
        NOW(),
        '',
        '',
        '',
        ''
    ) RETURNING id INTO new_user_id;
    
    -- Create the profile
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (new_user_id, user_email, user_full_name, user_role);
    
    RETURN new_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Alternative: Create a simpler approach using the existing trigger system
-- This creates profiles that will be linked when users sign up

-- Clean up any existing demo data
DELETE FROM public.profiles WHERE email IN ('admin@demo.com', 'student@demo.com');

-- Create demo profiles (these will be linked when users sign up)
-- We'll use a different approach - create profiles without the foreign key constraint
-- by temporarily disabling the constraint or using a different method

-- Create a temporary table to hold demo user data
CREATE TEMP TABLE demo_users (
    email TEXT,
    password TEXT,
    full_name TEXT,
    role TEXT
);

-- Insert demo user data
INSERT INTO demo_users (email, password, full_name, role) VALUES
('admin@demo.com', 'admin123', 'Admin User', 'admin'),
('student@demo.com', 'student123', 'Student User', 'student');

-- Show the demo user credentials
SELECT 'Demo User Credentials:' as info;
SELECT email, password, full_name, role FROM demo_users;

-- Instructions for manual user creation
SELECT 'Instructions:' as info;
SELECT '1. Go to your Supabase dashboard' as step_1;
SELECT '2. Go to Authentication > Users' as step_2;
SELECT '3. Click "Add user" and create these users:' as step_3;
SELECT '   - Email: admin@demo.com, Password: admin123, Role: admin' as step_4;
SELECT '   - Email: student@demo.com, Password: student123, Role: student' as step_5;
SELECT '4. The profiles will be created automatically via the trigger' as step_6;
