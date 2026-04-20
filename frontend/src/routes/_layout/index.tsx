import { useQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"

import { ProjectsService } from "@/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import useAuth from "@/hooks/useAuth"

export const Route = createFileRoute("/_layout/")({
  component: Dashboard,
  head: () => ({
    meta: [
      {
        title: "Dashboard - FastAPI Template",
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
  if (value === null || value === undefined) {
    return "-"
  }
  return `${percentFormatter.format(value)}%`
}

function Dashboard() {
  const { user: currentUser } = useAuth()
  const { data: summary, isLoading } = useQuery(
    getFinancialSummaryQueryOptions(),
  )

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl truncate max-w-sm">
          Hi, {currentUser?.full_name || currentUser?.email} 👋
        </h1>
        <p className="text-muted-foreground">
          Welcome back, nice to see you again!!!
        </p>
      </div>

      {isLoading || !summary ? (
        <Card>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Cargando resumen financiero...
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle>Proyectos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="text-3xl font-semibold">
                  {summary.project_count}
                </p>
                <p className="text-sm text-muted-foreground">
                  Vendidos: {summary.sold_project_count}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Inversion total</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">
                  {formatMoney(
                    summary.total_purchase_price + summary.total_payments,
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  Compra: {formatMoney(summary.total_purchase_price)} | Gastos:{" "}
                  {formatMoney(summary.total_payments)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ganancia estimada</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">
                  {formatMoney(summary.estimated_profit)}
                </p>
                <p className="text-sm text-muted-foreground">
                  ROI estimado: {formatPercent(summary.estimated_roi_percent)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ganancia real</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-semibold">
                  {formatMoney(summary.real_profit)}
                </p>
                <p className="text-sm text-muted-foreground">
                  ROI real: {formatPercent(summary.real_roi_percent)}
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Gastos por categoria</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {summary.payments_by_category.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aun no hay gastos registrados.
                </p>
              ) : (
                summary.payments_by_category.map((entry) => (
                  <div
                    key={entry.category}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="capitalize">
                      {entry.category.replace(/_/g, " ")}
                    </span>
                    <span className="font-medium">
                      {formatMoney(entry.total_amount)}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
