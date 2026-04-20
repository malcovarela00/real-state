import type { PaymentCategory, ProjectStatus } from "@/client"

export const projectStatusOptions: Array<{
  label: string
  value: ProjectStatus
}> = [
  { label: "Borrador", value: "draft" },
  { label: "En reforma", value: "in_renovation" },
  { label: "Listo para vender", value: "ready_to_sell" },
  { label: "Vendido", value: "sold" },
  { label: "Cancelado", value: "cancelled" },
]

export const paymentCategoryOptions: Array<{
  label: string
  value: PaymentCategory
}> = [
  { label: "Comision", value: "commission" },
  { label: "Reunion con cliente", value: "client_meeting" },
  { label: "Viaticos", value: "travel" },
  { label: "Reforma", value: "renovation" },
  { label: "Materiales", value: "materials" },
  { label: "Otro", value: "other" },
]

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
