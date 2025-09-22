const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

// You'll need to set these environment variables or replace with your actual values
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables!');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSQLFile(filePath) {
  try {
    console.log(`📄 Reading ${filePath}...`);
    const sql = fs.readFileSync(filePath, 'utf8');
    
    console.log(`🚀 Executing ${filePath}...`);
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      console.error(`❌ Error executing ${filePath}:`, error);
      return false;
    }
    
    console.log(`✅ Successfully executed ${filePath}`);
    return true;
  } catch (err) {
    console.error(`❌ Error reading or executing ${filePath}:`, err.message);
    return false;
  }
}

async function main() {
  const scriptsDir = path.join(__dirname);
  const files = [
    '001_create_tables.sql',
    '002_seed_data.sql', 
    '003_create_demo_accounts.sql'
  ];
  
  console.log('🎯 Starting database setup...\n');
  
  for (const file of files) {
    const filePath = path.join(scriptsDir, file);
    if (!fs.existsSync(filePath)) {
      console.error(`❌ File not found: ${filePath}`);
      continue;
    }
    
    const success = await runSQLFile(filePath);
    if (!success) {
      console.error(`❌ Failed to execute ${file}. Stopping execution.`);
      process.exit(1);
    }
    console.log(''); // Empty line for readability
  }
  
  console.log('🎉 All scripts executed successfully!');
  console.log('📊 Your database is now populated with demo data.');
}

main().catch(console.error);
