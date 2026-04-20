import { Link } from "@tanstack/react-router"
import { AlertTriangle, Home, RefreshCcw } from "lucide-react"

import { Button } from "@/components/ui/button"

interface ErrorComponentProps {
  error?: unknown
  resetErrorBoundary?: () => void
}

const ErrorComponent = ({ resetErrorBoundary }: ErrorComponentProps = {}) => {
  const handleReset = () => {
    if (resetErrorBoundary) {
      resetErrorBoundary()
    } else {
      window.location.reload()
    }
  }

  return (
    <div
      className="relative flex min-h-svh items-center justify-center overflow-hidden p-6"
      data-testid="error-component"
    >
      <div className="absolute inset-0 mesh-bg opacity-70" aria-hidden />
      <div className="absolute inset-0 bg-background/60" aria-hidden />

      <div className="glass-card relative z-10 w-full max-w-md p-10 text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive ring-1 ring-destructive/20">
          <AlertTriangle className="size-8" />
        </div>
        <h1 className="text-5xl font-extrabold leading-none">Oops!</h1>
        <p className="mt-3 text-xl font-semibold">Algo salio mal</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Ocurrio un error inesperado. Puedes intentarlo nuevamente o volver al
          inicio.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button onClick={handleReset} variant="default" size="lg">
            <RefreshCcw className="mr-2 size-4" />
            Reintentar
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/">
              <Home className="mr-2 size-4" />
              Ir al inicio
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ErrorComponent
