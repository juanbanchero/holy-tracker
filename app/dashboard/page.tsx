import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { signOut } from '@/lib/auth/actions'

export default async function DashboardPage() {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground mt-2">Welcome back, {user.email}</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-foreground bg-secondary hover:bg-secondary/80 rounded-md"
            >
              Sign out
            </button>
          </form>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div className="p-6 bg-card rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Today's Habits</h2>
            <p className="text-muted-foreground">No habits tracked yet. Create your first habit to get started!</p>
          </div>

          <div className="p-6 bg-card rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Weekly Progress</h2>
            <p className="text-muted-foreground">Track your consistency over time</p>
          </div>

          <div className="p-6 bg-card rounded-lg border">
            <h2 className="text-xl font-semibold mb-4">Stats</h2>
            <p className="text-muted-foreground">View your habit statistics</p>
          </div>
        </div>
      </div>
    </div>
  )
}