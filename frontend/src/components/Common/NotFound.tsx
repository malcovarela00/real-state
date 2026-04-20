import { Link } from "@tanstack/react-router"
import { Compass, Home } from "lucide-react"

import { Button } from "@/components/ui/button"

const NotFound = () => {
  return (
    <div
      className="relative flex min-h-svh items-center justify-center overflow-hidden p-6"
      data-testid="not-found"
    >
      <div className="absolute inset-0 mesh-bg opacity-70" aria-hidden />
      <div className="absolute inset-0 bg-background/60" aria-hidden />

      <div className="glass-card relative z-10 w-full max-w-md p-10 text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
          <Compass className="size-8" />
        </div>
        <h1 className="text-7xl font-extrabold leading-none text-gradient">
          404
        </h1>
        <p className="mt-3 text-xl font-semibold">Pagina no encontrada</p>
        <p className="mt-2 text-sm text-muted-foreground">
          No pudimos encontrar lo que buscabas. Quizas el enlace se movio o
          expiro.
        </p>
        <Button asChild className="mt-6" size="lg">
          <Link to="/">
            <Home className="mr-2 size-4" />
            Volver al inicio
          </Link>
        </Button>
      </div>
    </div>
  )
}

export default NotFound
