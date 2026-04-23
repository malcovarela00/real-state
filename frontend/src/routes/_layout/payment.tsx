import { useQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { Wallet } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { z } from "zod"

import type { ItemsPublic } from "@/client"
import { ItemsService, ProjectsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { EmptyState } from "@/components/Common/EmptyState"
import { PageHeader } from "@/components/Common/PageHeader"
import AddItem from "@/components/Items/AddItem"
import { columns } from "@/components/Items/columns"
import {
  buildItemsReadParams,
  defaultPaymentFilters,
  ItemsPaymentFilters,
  type PaymentFiltersState,
} from "@/components/Items/ItemsPaymentFilters"
import PendingItems from "@/components/Pending/PendingItems"

function getPaymentQueryKey(params: object | null) {
  return ["payment", params] as const
}

const paymentSearchSchema = z.object({
  projectId: z.string().uuid().optional(),
})

export const Route = createFileRoute("/_layout/payment")({
  validateSearch: paymentSearchSchema,
  component: Payment,
  head: () => ({
    meta: [
      {
        title: "Pagos - Real State",
      },
    ],
  }),
})

function hasActiveListFilters(f: PaymentFiltersState) {
  return (
    f.projectId !== "all" ||
    f.category !== "all" ||
    f.minAmount.trim() !== "" ||
    f.maxAmount.trim() !== ""
  )
}

function Payment() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={Wallet}
        eyebrow="Finanzas"
        title="Pagos"
        description="Crea y gestiona pagos vinculados a proyectos"
        actions={<AddItem />}
      />
      <PaymentWithFiltersAndTable />
    </div>
  )
}

function PaymentWithFiltersAndTable() {
  const search = Route.useSearch()
  const navigate = useNavigate()
  const [filters, setFilters] = useState<PaymentFiltersState>(() => ({
    ...defaultPaymentFilters,
    projectId: search.projectId ?? "all",
  }))
  const [listSnapshot, setListSnapshot] = useState<ItemsPublic | null>(null)

  const { data: projects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => ProjectsService.readProjects({ skip: 0, limit: 100 }),
  })

  const build = useMemo(() => buildItemsReadParams(filters), [filters])
  const errorMessage = build.ok ? null : build.message
  const queryParams = useMemo(() => (build.ok ? build.params : null), [build])

  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: getPaymentQueryKey(queryParams ?? { invalid: true }),
    queryFn: () => ItemsService.readItems(queryParams!),
    enabled: queryParams !== null,
  })

  useEffect(() => {
    if (data) setListSnapshot(data)
  }, [data])

  useEffect(() => {
    setFilters((f) => ({
      ...f,
      projectId: search.projectId ?? "all",
    }))
  }, [search.projectId])

  const onFiltersChange = useCallback(
    (next: PaymentFiltersState) => {
      setFilters(next)
      const nextProject =
        next.projectId === "all" ? undefined : next.projectId
      if (nextProject === search.projectId) return
      void navigate({
        to: "/payment",
        search: nextProject ? { projectId: nextProject } : {},
        replace: true,
      })
    },
    [navigate, search.projectId],
  )

  const list: ItemsPublic = queryParams
    ? ((data ?? listSnapshot) ?? { data: [], count: 0 })
    : (listSnapshot ?? { data: [], count: 0 })

  return (
    <>
      <ItemsPaymentFilters
        projects={projects?.data ?? []}
        value={filters}
        onChange={onFiltersChange}
        errorMessage={errorMessage}
      />
      {isError ? (
        <p className="text-sm text-destructive" role="alert">
          No se pudieron cargar los pagos. Intenta de nuevo.
        </p>
      ) : isLoading && !listSnapshot ? (
        <PendingItems />
      ) : list.data.length === 0 ? (
        hasActiveListFilters(filters) ? (
          <EmptyState
            icon={Wallet}
            title="Ningún pago coincide con los filtros"
            description="Ajusta los criterios o restablece los filtros para ver todos los pagos."
          />
        ) : (
          <EmptyState
            icon={Wallet}
            title="Aún no tienes pagos registrados"
            description="Agrega un pago para comenzar el seguimiento de gastos"
            action={<AddItem />}
          />
        )
      ) : (
        <div
          className={
            errorMessage
              ? "opacity-60"
              : isFetching
                ? "opacity-70 transition-opacity"
                : "transition-opacity"
          }
        >
          <DataTable columns={columns} data={list.data} />
        </div>
      )}
    </>
  )
}
