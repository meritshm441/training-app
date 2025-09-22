# Database Setup Instructions

This directory contains SQL scripts to set up your training app database with demo data.

## Prerequisites

1. **Supabase Project**: You need a Supabase project set up
2. **Environment Variables**: Create a `.env.local` file in the project root with:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

## Method 1: Using Supabase Dashboard (Recommended)

1. Go to [supabase.com](https://supabase.com) and sign in
2. Select your project
3. Click "SQL Editor" in the left sidebar
4. Run these scripts in order:
   - `001_create_tables.sql` - Creates database schema
   - `002_seed_data.sql` - Creates sample courses and modules
   - `003_create_demo_accounts.sql` - Creates demo user accounts

## Method 2: Using Node.js Script

1. Make sure you have your `.env.local` file set up
2. Run the setup script:
   ```bash
   pnpm run setup-db
   ```

## What Gets Created

### Demo Accounts
- **Admin**: admin@demo.com (role: admin)
- **Student**: student@demo.com (role: student)

### Sample Data
- 3 courses (Workplace Safety, Data Security, Leadership Development)
- Multiple modules for each course
- Sample tests with questions
- Demo student enrolled in all courses
- Sample progress and test results

## Troubleshooting

- Make sure your Supabase project is active
- Verify your environment variables are correct
- Check that you have the necessary permissions in Supabase
- If using the Node.js script, ensure all dependencies are installed with `pnpm install`
