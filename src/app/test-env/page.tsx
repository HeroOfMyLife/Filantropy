export default function TestEnv() {
  return (
    <div>
      <h1>Environment Variables Test</h1>
      <p>URL: {process.env.NEXT_PUBLIC_SUPABASE_URL || 'NOT FOUND'}</p>
      <p>Key: {process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'EXISTS' : 'NOT FOUND'}</p>
    </div>
  )
}