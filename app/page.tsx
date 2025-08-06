import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Holy Tracker
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Build better habits, track your progress, and achieve your goals with our simple and powerful habit tracking app.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/signup">
            <Button size="lg" className="min-w-[200px]">
              Get Started Free
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="min-w-[200px]">
              Sign In
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 text-left">
          <div className="space-y-2">
            <div className="text-2xl">📱</div>
            <h3 className="font-semibold">Works Everywhere</h3>
            <p className="text-sm text-muted-foreground">
              Install on any device. Track habits online or offline.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-2xl">📊</div>
            <h3 className="font-semibold">Visual Progress</h3>
            <p className="text-sm text-muted-foreground">
              See your streaks, stats, and patterns at a glance.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-2xl">🎯</div>
            <h3 className="font-semibold">Stay Motivated</h3>
            <p className="text-sm text-muted-foreground">
              Build consistency with streaks and achievements.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}