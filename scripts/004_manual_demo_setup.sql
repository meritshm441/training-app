-- Manual demo setup script
-- Run this AFTER you have created users with admin@demo.com and student@demo.com
-- through your application's signup process

-- First, check if the demo users exist
SELECT 'Demo users check:' as info;
SELECT id, email, full_name, role FROM public.profiles WHERE email IN ('admin@demo.com', 'student@demo.com');

-- Set up demo data for student@demo.com (if they exist)
-- This will enroll them in all courses and add sample progress/test results
DO $$
DECLARE
    student_uuid UUID;
    course_1_id UUID := '550e8400-e29b-41d4-a716-446655440001';
    course_2_id UUID := '550e8400-e29b-41d4-a716-446655440002';
    course_3_id UUID := '550e8400-e29b-41d4-a716-446655440003';
    module_1_id UUID := '660e8400-e29b-41d4-a716-446655440001';
    module_2_id UUID := '660e8400-e29b-41d4-a716-446655440002';
    test_1_id UUID := '770e8400-e29b-41d4-a716-446655440001';
    test_2_id UUID := '770e8400-e29b-41d4-a716-446655440002';
BEGIN
    -- Get the student user ID
    SELECT id INTO student_uuid FROM public.profiles WHERE email = 'student@demo.com';
    
    IF student_uuid IS NOT NULL THEN
        RAISE NOTICE 'Setting up demo data for student: %', student_uuid;
        
        -- Enroll in all courses
        INSERT INTO public.enrollments (user_id, course_id, enrolled_at) VALUES
        (student_uuid, course_1_id, NOW()),
        (student_uuid, course_2_id, NOW()),
        (student_uuid, course_3_id, NOW())
        ON CONFLICT (user_id, course_id) DO NOTHING;
        
        -- Add some completed modules
        INSERT INTO public.progress (user_id, module_id, completed_at, completed) VALUES
        (student_uuid, module_1_id, NOW() - INTERVAL '2 days', true),
        (student_uuid, module_2_id, NOW() - INTERVAL '1 day', true)
        ON CONFLICT (user_id, module_id) DO NOTHING;
        
        -- Add some test results
        INSERT INTO public.test_results (user_id, test_id, score, answers, completed_at) VALUES
        (student_uuid, test_1_id, 75, '[0, 3]', NOW() - INTERVAL '2 days'),
        (student_uuid, test_2_id, 90, '[1, 2]', NOW() - INTERVAL '1 day')
        ON CONFLICT (user_id, test_id) DO NOTHING;
        
        RAISE NOTICE 'Demo data setup completed for student@demo.com';
    ELSE
        RAISE NOTICE 'Student user not found. Please sign up with student@demo.com first.';
    END IF;
END $$;

-- Show the results
SELECT 'Demo data summary:' as info;
SELECT 
    p.email,
    p.role,
    COUNT(DISTINCT e.course_id) as enrolled_courses,
    COUNT(DISTINCT pr.module_id) as completed_modules,
    COUNT(DISTINCT tr.test_id) as completed_tests
FROM public.profiles p
LEFT JOIN public.enrollments e ON p.id = e.user_id
LEFT JOIN public.progress pr ON p.id = pr.user_id AND pr.completed = true
LEFT JOIN public.test_results tr ON p.id = tr.user_id
WHERE p.email IN ('admin@demo.com', 'student@demo.com')
GROUP BY p.id, p.email, p.role;
