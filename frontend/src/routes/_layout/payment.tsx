import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Wallet } from "lucide-react"
import { Suspense } from "react"

import { ItemsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { EmptyState } from "@/components/Common/EmptyState"
import { PageHeader } from "@/components/Common/PageHeader"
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
        title: "Payment - Real State",
      },
    ],
  }),
})

function PaymentTableContent() {
  const { data: payments } = useSuspenseQuery(getPaymentQueryOptions())

  if (payments.data.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="Aun no tienes pagos registrados"
        description="Agrega un pago para comenzar el seguimiento de gastos"
        action={<AddItem />}
      />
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
      <PageHeader
        icon={Wallet}
        eyebrow="Finanzas"
        title="Payments"
        description="Crea y gestiona pagos vinculados a proyectos"
        actions={<AddItem />}
      />
      <PaymentTable />
    </div>
  )
}
