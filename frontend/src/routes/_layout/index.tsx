import { useQuery } from "@tanstack/react-query"
import { createFileRoute, Link as RouterLink } from "@tanstack/react-router"
import {
  ArrowUpRight,
  Building2,
  PiggyBank,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react"

import { ProjectsService } from "@/client"
import { getPaymentCategoryLabel } from "@/components/Projects/constants"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import useAuth from "@/hooks/useAuth"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Dashboard - Real State",
      },
    ],
  }),
})

function getFinancialSummaryQueryOptions() {
  return {
    queryFn: () => ProjectsService.getFinancialSummary(),
    queryKey: ["projects", "financial-summary"],
  }
}

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
})

const percentFormatter = new Intl.NumberFormat("es-AR", {
  maximumFractionDigits: 2,
})

function formatMoney(value: number) {
  return currencyFormatter.format(value)
}

function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined) return "-"
  return `${percentFormatter.format(value)}%`
}

type Tone = "primary" | "info" | "success" | "warning" | "destructive"

const toneStyles: Record<Tone, { icon: string; ring: string; bar: string }> = {
  primary: {
    icon: "bg-primary/10 text-primary",
    ring: "ring-primary/20",
    bar: "bg-primary",
  },
  info: {
    icon: "bg-info/10 text-info",
    ring: "ring-info/20",
    bar: "bg-info",
  },
  success: {
    icon: "bg-success/10 text-success",
    ring: "ring-success/20",
    bar: "bg-success",
  },
  warning: {
    icon: "bg-warning/15 text-warning-foreground",
    ring: "ring-warning/20",
    bar: "bg-warning",
  },
  destructive: {
    icon: "bg-destructive/10 text-destructive",
    ring: "ring-destructive/20",
    bar: "bg-destructive",
  },
}

interface StatCardProps {
  title: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  tone?: Tone
  hint?: React.ReactNode
  trend?: {
    label: string
    positive?: boolean
  }
}

function StatCard({
  title,
  value,
  icon: Icon,
  tone = "primary",
  hint,
  trend,
}: StatCardProps) {
  const palette = toneStyles[tone]

  return (
    <div className="stat-card">
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            "flex size-10 items-center justify-center rounded-lg ring-1",
            palette.icon,
            palette.ring,
          )}
        >
          <Icon className="size-5" />
        </div>
        {trend && (
          <Badge
            variant="outline"
            className={cn(
              "gap-1 border-transparent text-xs font-medium",
              trend.positive
                ? "bg-success/10 text-success"
                : "bg-destructive/10 text-destructive",
            )}
          >
            <TrendingUp
              className={cn("size-3", !trend.positive && "rotate-180")}
            />
            {trend.label}
          </Badge>
        )}
      </div>
      <div className="mt-4 space-y-1">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        {hint && (
          <p className="pt-1 text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    </div>
  )
}

function StatSkeleton() {
  return (
    <div className="stat-card">
      <Skeleton className="size-10 rounded-lg" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-40" />
      </div>
    </div>
  )
}

function Dashboard() {
  const { user: currentUser } = useAuth()
  const { data: summary, isLoading } = useQuery(
    getFinancialSummaryQueryOptions(),
  )

  const firstName =
    currentUser?.full_name?.split(" ")[0] ??
    currentUser?.email?.split("@")[0] ??
    "Inversor"

  const categoryTotals = summary?.payments_by_category ?? []
  const maxCategory =
    categoryTotals.length > 0
      ? Math.max(...categoryTotals.map((c) => c.total_amount))
      : 0

  return (
    <div className="flex flex-col gap-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border">
        <div className="mesh-bg absolute inset-0 opacity-90" aria-hidden />
        <div className="absolute inset-0 bg-background/30" aria-hidden />
        <div className="relative flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-10">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              <Sparkles className="size-3" />
              Welcome back, nice to see you again!
            </span>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Hola, <span className="text-gradient">{firstName}</span>{" "}
              <span className="inline-block align-baseline">👋</span>
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground md:text-base">
              Un vistazo rapido a tus proyectos, inversion y rentabilidad.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg" className="shadow-sm">
              <RouterLink to="/projects">
                <Building2 className="mr-2 size-4" />
                Ver proyectos
              </RouterLink>
            </Button>
            <Button asChild size="lg" variant="outline">
              <RouterLink to="/payment">
                <Wallet className="mr-2 size-4" />
                Ver pagos
              </RouterLink>
            </Button>
          </div>
        </div>
      </section>

      {/* Stats */}
      {isLoading || !summary ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Proyectos"
            value={String(summary.project_count)}
            icon={Building2}
            tone="info"
            hint={
              <>
                Vendidos:{" "}
                <span className="font-medium text-foreground">
                  {summary.sold_project_count}
                </span>
              </>
            }
          />
          <StatCard
            title="Inversion total"
            value={formatMoney(
              summary.total_purchase_price + summary.total_payments,
            )}
            icon={PiggyBank}
            tone="primary"
            hint={
              <>
                Compra:{" "}
                <span className="font-medium text-foreground">
                  {formatMoney(summary.total_purchase_price)}
                </span>
                {" · "}
                Gastos:{" "}
                <span className="font-medium text-foreground">
                  {formatMoney(summary.total_payments)}
                </span>
              </>
            }
          />
          <StatCard
            title="Ganancia estimada"
            value={formatMoney(summary.estimated_profit)}
            icon={TrendingUp}
            tone="warning"
            trend={{
              label: `ROI ${formatPercent(summary.estimated_roi_percent)}`,
              positive: (summary.estimated_roi_percent ?? 0) >= 0,
            }}
            hint="Proyeccion en base a precios esperados"
          />
          <StatCard
            title="Ganancia real"
            value={formatMoney(summary.real_profit)}
            icon={ArrowUpRight}
            tone={summary.real_profit >= 0 ? "success" : "destructive"}
            trend={{
              label: `ROI ${formatPercent(summary.real_roi_percent)}`,
              positive: (summary.real_roi_percent ?? 0) >= 0,
            }}
            hint="En base a ventas concretadas"
          />
        </div>
      )}

      {/* Categoria + resumen */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="surface lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Gastos por categoria</span>
              {summary && categoryTotals.length > 0 && (
                <span className="text-sm font-normal text-muted-foreground">
                  Total {formatMoney(summary.total_payments)}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : categoryTotals.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-muted">
                  <Wallet className="size-6 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">Sin gastos registrados</p>
                <p className="text-xs text-muted-foreground">
                  Cuando agregues pagos, apareceran aqui por categoria.
                </p>
              </div>
            ) : (
              <ul className="space-y-4">
                {categoryTotals.map((entry, idx) => {
                  const pct =
                    maxCategory > 0
                      ? (entry.total_amount / maxCategory) * 100
                      : 0
                  const tone: Tone = (
                    [
                      "primary",
                      "info",
                      "warning",
                      "success",
                      "destructive",
                    ] as Tone[]
                  )[idx % 5]
                  return (
                    <li key={entry.category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">
                          {getPaymentCategoryLabel(entry.category)}
                        </span>
                        <span className="text-muted-foreground">
                          {formatMoney(entry.total_amount)}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={cn(
                            "h-full rounded-full transition-[width]",
                            toneStyles[tone].bar,
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="surface">
          <CardHeader>
            <CardTitle>Resumen rapido</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {isLoading || !summary ? (
              <>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-3/4" />
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Venta esperada
                  </span>
                  <span className="font-medium">
                    {formatMoney(summary.total_expected_sale_price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Venta concretada
                  </span>
                  <span className="font-medium">
                    {formatMoney(summary.total_actual_sale_price)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    Total pagos
                  </span>
                  <span className="font-medium">
                    {formatMoney(summary.total_payments)}
                  </span>
                </div>
                <div className="h-px bg-border" />
                <div className="flex items-center justify-between">
                  <span className="font-medium">ROI estimado</span>
                  <Badge variant="outline" className="bg-primary/10">
                    {formatPercent(summary.estimated_roi_percent)}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">ROI real</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      (summary.real_roi_percent ?? 0) >= 0
                        ? "bg-success/10 text-success"
                        : "bg-destructive/10 text-destructive",
                    )}
                  >
                    {formatPercent(summary.real_roi_percent)}
                  </Badge>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
