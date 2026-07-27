export default function DashboardPage() {
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <p>Welcome to your dashboard!</p>
      
      <div className="mt-8 grid gap-4">
        <div className="border p-4 rounded">
          <h2 className="font-semibold">This is a test page</h2>
          <p>If you can see this, the routing is working!</p>
        </div>
      </div>
    </div>
  )
}