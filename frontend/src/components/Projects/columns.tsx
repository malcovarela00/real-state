import { Link as RouterLink } from "@tanstack/react-router"
import type { ColumnDef } from "@tanstack/react-table"
import { Check, Copy, Wallet } from "lucide-react"

import type { ProjectPublic } from "@/client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard"
import {
  getProjectStatusLabel,
  getProjectStatusVariant,
} from "./constants"
import { ProjectActionsMenu } from "./ProjectActionsMenu"

const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
})

function CopyId({ id }: { id: string }) {
  const [copiedText, copy] = useCopyToClipboard()
  const isCopied = copiedText === id

  return (
    <div className="flex items-center gap-1.5 group">
      <span className="font-mono text-xs text-muted-foreground">{id}</span>
      <Button
        variant="ghost"
        size="icon"
        className="size-6 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={() => copy(id)}
      >
        {isCopied ? (
          <Check className="size-3 text-green-500" />
        ) : (
          <Copy className="size-3" />
        )}
        <span className="sr-only">Copy ID</span>
      </Button>
    </div>
  )
}

function formatMoney(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return "-"
  }
  return currencyFormatter.format(value)
}

export const columns: ColumnDef<ProjectPublic>[] = [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => <CopyId id={row.original.id} />,
  },
  {
    accessorKey: "name",
    header: "Proyecto",
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ row }) => (
      <Badge variant={getProjectStatusVariant(row.original.status)}>
        {getProjectStatusLabel(row.original.status)}
      </Badge>
    ),
  },
  {
    accessorKey: "purchase_price",
    header: "Compra",
    cell: ({ row }) => <span>{formatMoney(row.original.purchase_price)}</span>,
  },
  {
    accessorKey: "expected_sale_price",
    header: "Venta esperada",
    cell: ({ row }) => (
      <span>{formatMoney(row.original.expected_sale_price)}</span>
    ),
  },
  {
    id: "payments",
    header: "Pagos",
    cell: ({ row }) => (
      <Button variant="outline" size="sm" asChild>
        <RouterLink
          to="/projects/$projectId/payments"
          params={{ projectId: row.original.id }}
        >
          <Wallet className="mr-2 size-4" />
          Ver pagos
        </RouterLink>
      </Button>
    ),
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <ProjectActionsMenu project={row.original} />
      </div>
    ),
  },
]
