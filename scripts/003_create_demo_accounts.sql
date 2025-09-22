-- Create demo user accounts and sample data
-- This script creates demo data that will work with the existing schema
-- The profiles will be created when users actually sign up with these email addresses

-- Create a function to set up demo data for a user
CREATE OR REPLACE FUNCTION setup_demo_data_for_user(user_email TEXT, user_role TEXT DEFAULT 'student')
RETURNS VOID AS $$
DECLARE
    user_uuid UUID;
    course_1_id UUID := '550e8400-e29b-41d4-a716-446655440001';
    course_2_id UUID := '550e8400-e29b-41d4-a716-446655440002';
    course_3_id UUID := '550e8400-e29b-41d4-a716-446655440003';
    module_1_id UUID := '660e8400-e29b-41d4-a716-446655440001';
    module_2_id UUID := '660e8400-e29b-41d4-a716-446655440002';
    test_1_id UUID := '770e8400-e29b-41d4-a716-446655440001';
    test_2_id UUID := '770e8400-e29b-41d4-a716-446655440002';
BEGIN
    -- Get the user ID from the profiles table
    SELECT id INTO user_uuid FROM public.profiles WHERE email = user_email;
    
    IF user_uuid IS NULL THEN
        RAISE EXCEPTION 'User with email % not found', user_email;
    END IF;
    
    -- Only set up demo data for students
    IF user_role = 'student' THEN
        -- Enroll in all courses
        INSERT INTO public.enrollments (user_id, course_id, enrolled_at) VALUES
        (user_uuid, course_1_id, NOW()),
        (user_uuid, course_2_id, NOW()),
        (user_uuid, course_3_id, NOW())
        ON CONFLICT (user_id, course_id) DO NOTHING;
        
        -- Add some completed modules
        INSERT INTO public.progress (user_id, module_id, completed_at, completed) VALUES
        (user_uuid, module_1_id, NOW() - INTERVAL '2 days', true),
        (user_uuid, module_2_id, NOW() - INTERVAL '1 day', true)
        ON CONFLICT (user_id, module_id) DO NOTHING;
        
        -- Add some test results
        INSERT INTO public.test_results (user_id, test_id, score, answers, completed_at) VALUES
        (user_uuid, test_1_id, 75, '[0, 3]', NOW() - INTERVAL '2 days'),
        (user_uuid, test_2_id, 90, '[1, 2]', NOW() - INTERVAL '1 day')
        ON CONFLICT (user_id, test_id) DO NOTHING;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically set up demo data when a profile is created
CREATE OR REPLACE FUNCTION auto_setup_demo_data()
RETURNS TRIGGER AS $$
BEGIN
    -- Set up demo data for demo email addresses
    IF NEW.email = 'student@demo.com' THEN
        PERFORM setup_demo_data_for_user('student@demo.com', 'student');
    ELSIF NEW.email = 'admin@demo.com' THEN
        PERFORM setup_demo_data_for_user('admin@demo.com', 'admin');
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
DROP TRIGGER IF EXISTS on_profile_created ON public.profiles;
CREATE TRIGGER on_profile_created
    AFTER INSERT ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION auto_setup_demo_data();

-- Instructions for manual setup:
-- 1. Sign up with admin@demo.com and student@demo.com through your app
-- 2. The trigger will automatically set up demo data for student@demo.com
-- 3. Or manually call: SELECT setup_demo_data_for_user('student@demo.com', 'student');