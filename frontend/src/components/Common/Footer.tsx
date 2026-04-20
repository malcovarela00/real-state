import { Logo } from "@/components/Common/Logo"

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t bg-background/60 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-4 sm:flex-row">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Logo variant="icon" className="size-4" asLink={false} />
          <p className="text-sm">
            Real State &middot; {currentYear}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Hecho con cuidado para inversores modernos
        </p>
      </div>
    </footer>
  )
}
