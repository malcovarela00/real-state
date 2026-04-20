import { BarChart3, ShieldCheck, Sparkles } from "lucide-react"

import { Appearance } from "@/components/Common/Appearance"
import { Logo } from "@/components/Common/Logo"
import { Footer } from "./Footer"

interface AuthLayoutProps {
  children: React.ReactNode
}

const highlights = [
  {
    icon: BarChart3,
    title: "Indicadores en tiempo real",
    description: "Monitorea ROI, inversion y ganancias de cada proyecto.",
  },
  {
    icon: ShieldCheck,
    title: "Gestion centralizada",
    description: "Seguimiento financiero seguro, auditado y colaborativo.",
  },
  {
    icon: Sparkles,
    title: "Experiencia moderna",
    description: "Interfaz rapida, responsive y pensada para inversores.",
  },
]

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Hero side */}
      <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 mesh-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/10 to-background/60" />
        <div className="relative z-10 flex items-center">
          <Logo variant="full" className="h-10" asLink={false} />
        </div>

        <div className="relative z-10 space-y-8 max-w-lg">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium text-foreground/90 backdrop-blur">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" />
              Panel de inversion inmobiliaria
            </span>
            <h2 className="text-4xl font-bold leading-tight tracking-tight">
              Tus proyectos,
              <br />
              <span className="text-gradient">visualmente claros.</span>
            </h2>
            <p className="text-muted-foreground">
              Controla compras, reformas, pagos y rentabilidad de tus
              propiedades desde un solo lugar.
            </p>
          </div>

          <ul className="space-y-3">
            {highlights.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="glass-card flex items-start gap-3 p-3"
              >
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <Icon className="size-4" />
                </div>
                <div className="text-sm">
                  <p className="font-medium leading-tight">{title}</p>
                  <p className="text-muted-foreground">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Real State. Todos los derechos
          reservados.
        </div>
      </aside>

      {/* Form side */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo variant="full" className="h-8" asLink={false} />
          </div>
          <div className="ml-auto">
            <Appearance />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">{children}</div>
        </div>
        <Footer />
      </div>
    </div>
  )
}
