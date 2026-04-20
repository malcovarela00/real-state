import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Search } from "lucide-react"
import { Suspense } from "react"

import { ItemsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import AddItem from "@/components/Items/AddItem"
import { columns } from "@/components/Items/columns"
import PendingItems from "@/components/Pending/PendingItems"

function getPaymentQueryOptions() {
  return {
    queryFn: () => ItemsService.readItems({ skip: 0, limit: 100 }),
    queryKey: ["payment"],
  }
}

export const Route = createFileRoute("/_layout/payment")({
  component: Payment,
  head: () => ({
    meta: [
      {
        title: "Payment - FastAPI Template",
      },
    ],
  }),
})

function PaymentTableContent() {
  const { data: payments } = useSuspenseQuery(getPaymentQueryOptions())

  if (payments.data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">
          Aun no tienes pagos registrados
        </h3>
        <p className="text-muted-foreground">
          Agrega un pago para comenzar el seguimiento de gastos
        </p>
      </div>
    )
  }

  return <DataTable columns={columns} data={payments.data} />
}

function PaymentTable() {
  return (
    <Suspense fallback={<PendingItems />}>
      <PaymentTableContent />
    </Suspense>
  )
}

function Payment() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">
            Crea y gestiona pagos vinculados a proyectos
          </p>
        </div>
        <AddItem />
      </div>
      <PaymentTable />
    </div>
  )
}
