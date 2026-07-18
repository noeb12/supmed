import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wngfyappfaynpxirktla.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InduZ2Z5YXBwZmF5bnB4aXJrdGxhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzNjQ2NDQsImV4cCI6MjA5OTk0MDY0NH0.gSJ8psTJ8snTe6sCQE7bLybosoz2C92zqwK7AZm3cIk'
;

export const supabase = createClient(supabaseUrl, supabaseKey);