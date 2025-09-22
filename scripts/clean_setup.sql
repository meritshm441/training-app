-- Clean setup script that handles existing data
-- This script will either update existing data or create new data as needed

-- First, let's check what exists
DO $$
BEGIN
    RAISE NOTICE 'Starting clean setup process...';
END $$;

-- Clean up existing demo data (if any)
DELETE FROM public.test_results WHERE user_id IN (
    SELECT id FROM public.profiles WHERE email IN ('admin@demo.com', 'student@demo.com')
);

DELETE FROM public.progress WHERE user_id IN (
    SELECT id FROM public.profiles WHERE email IN ('admin@demo.com', 'student@demo.com')
);

DELETE FROM public.enrollments WHERE user_id IN (
    SELECT id FROM public.profiles WHERE email IN ('admin@demo.com', 'student@demo.com')
);

-- Clean up existing demo profiles
DELETE FROM public.profiles WHERE email IN ('admin@demo.com', 'student@demo.com');

-- Clean up existing demo courses and related data
DELETE FROM public.test_results WHERE test_id IN (
    SELECT id FROM public.tests WHERE module_id IN (
        SELECT id FROM public.modules WHERE course_id IN (
            SELECT id FROM public.courses WHERE title IN (
                'Workplace Safety Fundamentals',
                'Data Security & Privacy', 
                'Leadership Development'
            )
        )
    )
);

DELETE FROM public.tests WHERE module_id IN (
    SELECT id FROM public.modules WHERE course_id IN (
        SELECT id FROM public.courses WHERE title IN (
            'Workplace Safety Fundamentals',
            'Data Security & Privacy',
            'Leadership Development'
        )
    )
);

DELETE FROM public.modules WHERE course_id IN (
    SELECT id FROM public.courses WHERE title IN (
        'Workplace Safety Fundamentals',
        'Data Security & Privacy',
        'Leadership Development'
    )
);

DELETE FROM public.courses WHERE title IN (
    'Workplace Safety Fundamentals',
    'Data Security & Privacy',
    'Leadership Development'
);

-- Now run the original setup scripts
-- Insert sample courses
INSERT INTO public.courses (id, title, description, thumbnail_url) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'Workplace Safety Fundamentals', 'Essential safety protocols and procedures for all employees', '/placeholder.svg?height=200&width=300'),
('550e8400-e29b-41d4-a716-446655440002', 'Data Security & Privacy', 'Comprehensive training on data protection and cybersecurity best practices', '/placeholder.svg?height=200&width=300'),
('550e8400-e29b-41d4-a716-446655440003', 'Leadership Development', 'Building effective leadership skills for managers and team leads', '/placeholder.svg?height=200&width=300');

-- Insert sample modules for Workplace Safety
INSERT INTO public.modules (id, course_id, title, description, video_url, content, order_index) VALUES
('660e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 'Introduction to Workplace Safety', 'Overview of safety principles and regulations', '/placeholder.svg?height=400&width=600', 'This module covers the fundamental principles of workplace safety, including OSHA regulations, hazard identification, and the importance of maintaining a safe work environment.', 1),
('660e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440001', 'Emergency Procedures', 'What to do in case of emergencies', '/placeholder.svg?height=400&width=600', 'Learn about evacuation procedures, emergency contacts, first aid basics, and how to respond to various workplace emergencies.', 2),
('660e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440001', 'Personal Protective Equipment', 'Proper use and maintenance of PPE', '/placeholder.svg?height=400&width=600', 'Understanding different types of personal protective equipment, when to use them, and how to properly maintain and store PPE.', 3);

-- Insert sample modules for Data Security
INSERT INTO public.modules (id, course_id, title, description, video_url, content, order_index) VALUES
('660e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440002', 'Password Security', 'Creating and managing secure passwords', '/placeholder.svg?height=400&width=600', 'Best practices for creating strong passwords, using password managers, and implementing multi-factor authentication.', 1),
('660e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440002', 'Phishing Prevention', 'Identifying and avoiding phishing attacks', '/placeholder.svg?height=400&width=600', 'Learn to recognize phishing emails, suspicious links, and social engineering tactics used by cybercriminals.', 2);

-- Insert sample tests
INSERT INTO public.tests (id, module_id, title, type, questions, passing_score) VALUES
('770e8400-e29b-41d4-a716-446655440001', '660e8400-e29b-41d4-a716-446655440001', 'Safety Fundamentals Pre-Test', 'pre', '[
  {
    "id": 1,
    "question": "What does OSHA stand for?",
    "options": ["Occupational Safety and Health Administration", "Office Safety and Health Association", "Organizational Safety Health Alliance", "Operational Safety Hazard Assessment"],
    "correct": 0
  },
  {
    "id": 2,
    "question": "How often should safety training be conducted?",
    "options": ["Once a year", "Every 6 months", "Monthly", "As needed based on regulations"],
    "correct": 3
  }
]', 70),
('770e8400-e29b-41d4-a716-446655440002', '660e8400-e29b-41d4-a716-446655440001', 'Safety Fundamentals Post-Test', 'post', '[
  {
    "id": 1,
    "question": "What is the first step in hazard identification?",
    "options": ["Report to supervisor", "Conduct workplace inspection", "Review safety manual", "Contact OSHA"],
    "correct": 1
  },
  {
    "id": 2,
    "question": "Who is responsible for workplace safety?",
    "options": ["Only management", "Only safety officers", "Everyone in the workplace", "Only new employees"],
    "correct": 2
  }
]', 80);

-- Create the demo setup functions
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

-- Create the trigger for automatic demo setup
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

-- Show final status
DO $$
BEGIN
    RAISE NOTICE 'Clean setup completed successfully!';
    RAISE NOTICE 'Demo courses and modules created.';
    RAISE NOTICE 'Demo setup functions and triggers created.';
    RAISE NOTICE 'Next: Sign up with admin@demo.com and student@demo.com to create demo accounts.';
END $$;
