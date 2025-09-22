-- Complete database reset script
-- WARNING: This will delete ALL data in your database!
-- Only run this if you want to start completely fresh

-- Drop all existing tables in the correct order (respecting foreign keys)
DROP TABLE IF EXISTS public.test_results CASCADE;
DROP TABLE IF EXISTS public.progress CASCADE;
DROP TABLE IF EXISTS public.enrollments CASCADE;
DROP TABLE IF EXISTS public.tests CASCADE;
DROP TABLE IF EXISTS public.modules CASCADE;
DROP TABLE IF EXISTS public.courses CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Drop existing functions and triggers
DROP FUNCTION IF EXISTS public.setup_demo_data_for_user(TEXT, TEXT) CASCADE;
DROP FUNCTION IF EXISTS public.auto_setup_demo_data() CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- Now run the original table creation script
-- (You would copy the contents of 001_create_tables.sql here)

-- Show status
DO $$
BEGIN
    RAISE NOTICE 'Database reset completed. All tables and data have been removed.';
    RAISE NOTICE 'You can now run the original setup scripts from scratch.';
END $$;
