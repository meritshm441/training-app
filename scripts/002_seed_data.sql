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
