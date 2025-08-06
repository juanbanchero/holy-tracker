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
            Construí mejores hábitos, seguí tu progreso y alcanzá tus metas con nuestra app simple y poderosa de seguimiento de hábitos.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/signup">
            <Button size="lg" className="min-w-[200px]">
              Empezá Gratis
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline" className="min-w-[200px]">
              Iniciar Sesión
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 text-left">
          <div className="space-y-2">
            <div className="text-2xl">📱</div>
            <h3 className="font-semibold">Funciona en Todos Lados</h3>
            <p className="text-sm text-muted-foreground">
              Instalalo en cualquier dispositivo. Seguí tus hábitos online u offline.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-2xl">📊</div>
            <h3 className="font-semibold">Progreso Visual</h3>
            <p className="text-sm text-muted-foreground">
              Mirá tus rachas, estadísticas y patrones de un vistazo.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-2xl">🎯</div>
            <h3 className="font-semibold">Mantenete Motivado</h3>
            <p className="text-sm text-muted-foreground">
              Construí consistencia con rachas y logros.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}