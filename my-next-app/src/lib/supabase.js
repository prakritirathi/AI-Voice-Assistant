import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rfvfmazhqvvfnkvfjznz.supabase.co'; 
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJmdmZtYXpocXZ2Zm5rdmZqem56Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE5NjgyODMsImV4cCI6MjA2NzU0NDI4M30.X-KVVoqeRa5m5r31HRtKkuasoehrcxTBsynidO5ezFU'; 

export const supabase = createClient(supabaseUrl, supabaseKey);