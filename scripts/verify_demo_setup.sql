-- Verify demo setup and create demo data if users exist
-- Run this after creating demo users through the Supabase dashboard

-- Check if demo users exist
SELECT 'Checking for demo users...' as status;

SELECT 
    CASE 
        WHEN COUNT(*) = 2 THEN '✅ Both demo users found'
        WHEN COUNT(*) = 1 THEN '⚠️  Only one demo user found'
        ELSE '❌ No demo users found - create them first'
    END as user_status,
    COUNT(*) as user_count
FROM public.profiles 
WHERE email IN ('admin@demo.com', 'student@demo.com');

-- Show existing demo users
SELECT 'Existing demo users:' as info;
SELECT id, email, full_name, role, created_at 
FROM public.profiles 
WHERE email IN ('admin@demo.com', 'student@demo.com')
ORDER BY email;

-- Check if demo data exists for student
SELECT 'Checking demo data for student...' as status;

SELECT 
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ Demo data exists'
        ELSE '⚠️  No demo data found - will create it'
    END as data_status,
    COUNT(*) as enrollment_count
FROM public.enrollments e
JOIN public.profiles p ON e.user_id = p.id
WHERE p.email = 'student@demo.com';

-- Set up demo data for student if they exist but don't have data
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
    enrollment_count INTEGER;
BEGIN
    -- Get the student user ID
    SELECT id INTO student_uuid FROM public.profiles WHERE email = 'student@demo.com';
    
    IF student_uuid IS NOT NULL THEN
        -- Check if they already have enrollments
        SELECT COUNT(*) INTO enrollment_count 
        FROM public.enrollments 
        WHERE user_id = student_uuid;
        
        IF enrollment_count = 0 THEN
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
            RAISE NOTICE 'Student already has demo data (% enrollments)', enrollment_count;
        END IF;
    ELSE
        RAISE NOTICE 'Student user not found. Please create student@demo.com first.';
    END IF;
END $$;

-- Show final status
SELECT 'Final demo setup status:' as info;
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
GROUP BY p.id, p.email, p.role
ORDER BY p.email;
