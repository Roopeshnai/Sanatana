import { createClient } from "@supabase/supabase-js";
import {
  PUBLIC_SUPABASE_URL,
  PUBLIC_SUPABASE_ANON_KEY,
} from "$env/static/public";

// Ensure we have the required environment variables
if (!PUBLIC_SUPABASE_URL) {
  console.error('Missing SUPABASE_URL environment variable');
}
if (!PUBLIC_SUPABASE_ANON_KEY) {
  console.error('Missing SUPABASE_ANON_KEY environment variable');
}

const supabaseUrl = PUBLIC_SUPABASE_URL || 'https://dmmwcanlfgobiwmxcpox.supabase.co';
const supabaseAnonKey = PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtbXdjYW5sZmdvYml3bXhjcG94Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5Njc1MjksImV4cCI6MjA2OTU0MzUyOX0.ZEb2NcldFa59PwWpatyvNGQr4wvnPvGtwr4fGlKBMFY';

// Debug logging
if (typeof window !== "undefined") {
  console.log("Initializing Supabase with:");
  console.log("URL:", supabaseUrl);
  console.log("Key:", supabaseAnonKey ? "Set" : "Not set");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  global: {
    headers: {
      'x-application-name': 'sanatana-app'
    }
  }
});
