import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://gxkknprtwezqmndanoms.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjMzM2MxNDQ5LWM5OTEtNGE4MS1hZWIwLWNmZmQ3NjM4YzYzZCJ9.eyJwcm9qZWN0SWQiOiJneGtrbnBydHdlenFtbmRhbm9tcyIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzgxMTE2Mzg5LCJleHAiOjIwOTY0NzYzODksImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.FsdjU73k0e4VrxuMjNM1pSL5q41A3O0r5besyrpWqY4';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };