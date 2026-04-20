import type { PaymentCategory, ProjectStatus } from "@/client"

type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning"
  | "info"
  | "muted"

export const projectStatusOptions: Array<{
  label: string
  value: ProjectStatus
  variant: BadgeVariant
}> = [
  { label: "Borrador", value: "draft", variant: "muted" },
  { label: "En reforma", value: "in_renovation", variant: "warning" },
  { label: "Listo para vender", value: "ready_to_sell", variant: "info" },
  { label: "Vendido", value: "sold", variant: "success" },
  { label: "Cancelado", value: "cancelled", variant: "destructive" },
]

export function getProjectStatusVariant(
  status: ProjectStatus | undefined,
): BadgeVariant {
  return (
    projectStatusOptions.find((option) => option.value === status)?.variant ??
    "muted"
  )
}

export const paymentCategoryOptions: Array<{
  label: string
  value: PaymentCategory
  variant: BadgeVariant
}> = [
  { label: "Comision", value: "commission", variant: "info" },
  { label: "Reunion con cliente", value: "client_meeting", variant: "default" },
  { label: "Viaticos", value: "travel", variant: "warning" },
  { label: "Reforma", value: "renovation", variant: "secondary" },
  { label: "Materiales", value: "materials", variant: "success" },
  { label: "Otro", value: "other", variant: "muted" },
]

export function getPaymentCategoryVariant(
  category: PaymentCategory | undefined,
): BadgeVariant {
  return (
    paymentCategoryOptions.find((option) => option.value === category)
      ?.variant ?? "muted"
  )
}

export function getProjectStatusLabel(
  status: ProjectStatus | undefined,
): string {
  return (
    projectStatusOptions.find((option) => option.value === status)?.label ??
    "Sin estado"
  )
}

export function getPaymentCategoryLabel(
  category: PaymentCategory | undefined,
): string {
  return (
    paymentCategoryOptions.find((option) => option.value === category)?.label ??
    "Sin categoria"
  )
}
