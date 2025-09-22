-- Check existing data in the database
-- Run this to see what tables and data already exist

-- Check if tables exist
SELECT 'Table existence check:' as info;
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('profiles', 'courses', 'modules', 'tests', 'enrollments', 'progress', 'test_results')
ORDER BY tablename;

-- Check existing data counts
SELECT 'Data counts:' as info;
SELECT 
    'profiles' as table_name,
    COUNT(*) as record_count
FROM public.profiles
UNION ALL
SELECT 
    'courses' as table_name,
    COUNT(*) as record_count
FROM public.courses
UNION ALL
SELECT 
    'modules' as table_name,
    COUNT(*) as record_count
FROM public.modules
UNION ALL
SELECT 
    'tests' as table_name,
    COUNT(*) as record_count
FROM public.tests
UNION ALL
SELECT 
    'enrollments' as table_name,
    COUNT(*) as record_count
FROM public.enrollments
UNION ALL
SELECT 
    'progress' as table_name,
    COUNT(*) as record_count
FROM public.progress
UNION ALL
SELECT 
    'test_results' as table_name,
    COUNT(*) as record_count
FROM public.test_results;

-- Check existing profiles
SELECT 'Existing profiles:' as info;
SELECT id, email, full_name, role, created_at FROM public.profiles ORDER BY created_at;

-- Check existing courses
SELECT 'Existing courses:' as info;
SELECT id, title, description FROM public.courses ORDER BY created_at;
