import type { ColumnDef } from "@tanstack/react-table"
import { Check, Copy } from "lucide-react"

import type { ProjectPaymentPublic } from "@/client"
import {
  getPaymentCategoryLabel,
  getPaymentCategoryVariant,
} from "@/components/Projects/constants"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard"
import { ProjectPaymentActionsMenu } from "./ProjectPaymentActionsMenu"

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

function formatMoney(value: number): string {
  return currencyFormatter.format(value)
}

function formatDate(value: string | undefined): string {
  if (!value) {
    return "-"
  }
  return new Date(value).toLocaleDateString("es-AR")
}

export const getColumns = (
  projectId: string,
): ColumnDef<ProjectPaymentPublic>[] => [
  {
    accessorKey: "id",
    header: "ID",
    cell: ({ row }) => <CopyId id={row.original.id} />,
  },
  {
    accessorKey: "user_email",
    header: "Usuario",
    cell: ({ row }) => {
      const id = row.original.user_id
      const label = row.original.user_email ?? `${id.slice(0, 8)}…`
      return (
        <span className="text-sm" title={id}>
          {label}
        </span>
      )
    },
  },
  {
    accessorKey: "concept",
    header: "Concepto",
    cell: ({ row }) => (
      <span className="font-medium">{row.original.concept}</span>
    ),
  },
  {
    accessorKey: "category",
    header: "Categoria",
    cell: ({ row }) => (
      <Badge variant={getPaymentCategoryVariant(row.original.category)}>
        {getPaymentCategoryLabel(row.original.category)}
      </Badge>
    ),
  },
  {
    accessorKey: "amount",
    header: "Monto",
    cell: ({ row }) => <span>{formatMoney(row.original.amount)}</span>,
  },
  {
    accessorKey: "payment_date",
    header: "Fecha",
    cell: ({ row }) => <span>{formatDate(row.original.payment_date)}</span>,
  },
  {
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    cell: ({ row }) => (
      <div className="flex justify-end">
        <ProjectPaymentActionsMenu
          payment={row.original}
          projectId={projectId}
        />
      </div>
    ),
  },
]
