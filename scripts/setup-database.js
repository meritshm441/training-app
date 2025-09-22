const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('Please create a .env.local file with:');
  console.error('NEXT_PUBLIC_SUPABASE_URL=your_supabase_url');
  console.error('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function executeSQL(sql) {
  // Split SQL into individual statements
  const statements = sql
    .split(';')
    .map(stmt => stmt.trim())
    .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

  for (const statement of statements) {
    if (statement.trim()) {
      try {
        const { error } = await supabase.rpc('exec', { sql: statement });
        if (error) {
          console.error('❌ SQL Error:', error.message);
          console.error('Statement:', statement.substring(0, 100) + '...');
          return false;
        }
      } catch (err) {
        console.error('❌ Execution Error:', err.message);
        return false;
      }
    }
  }
  return true;
}

async function runScript(filename) {
  const filePath = path.join(__dirname, filename);
  
  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${filePath}`);
    return false;
  }

  console.log(`📄 Reading ${filename}...`);
  const sql = fs.readFileSync(filePath, 'utf8');
  
  console.log(`🚀 Executing ${filename}...`);
  const success = await executeSQL(sql);
  
  if (success) {
    console.log(`✅ Successfully executed ${filename}`);
  } else {
    console.error(`❌ Failed to execute ${filename}`);
  }
  
  return success;
}

async function main() {
  console.log('🎯 Setting up database...\n');
  
  const scripts = [
    '001_create_tables.sql',
    '002_seed_data.sql',
    '003_create_demo_accounts.sql'
  ];
  
  for (const script of scripts) {
    const success = await runScript(script);
    if (!success) {
      console.error(`❌ Setup failed at ${script}`);
      process.exit(1);
    }
    console.log(''); // Empty line
  }
  
  console.log('🎉 Database setup completed successfully!');
  console.log('📊 Demo accounts created:');
  console.log('   👤 Admin: admin@demo.com');
  console.log('   👤 Student: student@demo.com');
}

main().catch(console.error);
