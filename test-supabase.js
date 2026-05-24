const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://txrxkckxvbeyynnulije.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR4cnhrY2t4dmJleXlubnVsaWplIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1NTI2NDksImV4cCI6MjA5NTEyODY0OX0.QhJZve9gXQYsJ-H4vFMrkXO9Be9nk2gDAUV4G8loZVw'
);
async function test() {
  const { data, error } = await supabase.from('leads').select('*').limit(1);
  console.log('Error:', error);
  console.log('Data:', data);
}
test();
