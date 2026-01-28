const { createClient } = require('@supabase/supabase-js');
const config = require('./index');

// Admin client with service role key (for backend operations)
const supabaseAdmin = createClient(
  config.supabase.url,
  config.supabase.serviceRoleKey,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

// Regular client with anon key (for verifying user tokens)
const supabase = createClient(
  config.supabase.url,
  config.supabase.anonKey
);

module.exports = { supabase, supabaseAdmin };
