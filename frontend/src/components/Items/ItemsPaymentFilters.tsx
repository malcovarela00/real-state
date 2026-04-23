import { FilterX } from "lucide-react"

import type {
  ItemsReadItemsData,
  PaymentCategory,
  ProjectPublic,
} from "@/client"
import { paymentCategoryOptions } from "@/components/Projects/constants"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export type PaymentFiltersState = {
  projectId: "all" | string
  category: "all" | PaymentCategory
  minAmount: string
  maxAmount: string
}

export const defaultPaymentFilters: PaymentFiltersState = {
  projectId: "all",
  category: "all",
  minAmount: "",
  maxAmount: "",
}

export function buildItemsReadParams(
  f: PaymentFiltersState,
): { ok: true; params: ItemsReadItemsData } | { ok: false; message: string } {
  const parseAmount = (s: string) => {
    const t = s.trim()
    if (t === "") return { kind: "empty" as const }
    const n = Number(t)
    if (Number.isNaN(n) || n < 0) return { kind: "invalid" as const }
    return { kind: "num" as const, n }
  }

  const min = parseAmount(f.minAmount)
  const max = parseAmount(f.maxAmount)
  if (min.kind === "invalid" || max.kind === "invalid") {
    return {
      ok: false,
      message: "Los montos deben ser números mayores o iguales a 0.",
    }
  }
  const minAmount = min.kind === "num" ? min.n : undefined
  const maxAmount = max.kind === "num" ? max.n : undefined
  if (
    minAmount !== undefined &&
    maxAmount !== undefined &&
    minAmount > maxAmount
  ) {
    return {
      ok: false,
      message: "El monto mínimo no puede ser mayor que el monto máximo.",
    }
  }

  return {
    ok: true,
    params: {
      skip: 0,
      limit: 100,
      project_id: f.projectId === "all" ? undefined : f.projectId,
      category: f.category === "all" ? undefined : f.category,
      min_amount: minAmount,
      max_amount: maxAmount,
    },
  }
}

type ItemsPaymentFiltersProps = {
  projects: ProjectPublic[]
  value: PaymentFiltersState
  onChange: (next: PaymentFiltersState) => void
  errorMessage: string | null
}

export function ItemsPaymentFilters({
  projects,
  value,
  onChange,
  errorMessage,
}: ItemsPaymentFiltersProps) {
  const hasActiveFilters =
    value.projectId !== "all" ||
    value.category !== "all" ||
    value.minAmount.trim() !== "" ||
    value.maxAmount.trim() !== ""

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex min-w-[200px] flex-1 flex-col gap-2">
          <Label htmlFor="payment-filter-project">Proyecto</Label>
          <Select
            value={value.projectId}
            onValueChange={(projectId) =>
              onChange({ ...value, projectId: projectId as "all" | string })
            }
          >
            <SelectTrigger id="payment-filter-project" className="w-full">
              <SelectValue placeholder="Todos los proyectos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los proyectos</SelectItem>
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-[200px] flex-1 flex-col gap-2">
          <Label htmlFor="payment-filter-category">Categoría</Label>
          <Select
            value={value.category}
            onValueChange={(category) =>
              onChange({
                ...value,
                category: category as "all" | PaymentCategory,
              })
            }
          >
            <SelectTrigger id="payment-filter-category" className="w-full">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {paymentCategoryOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex min-w-[120px] flex-1 flex-col gap-2">
          <Label htmlFor="payment-filter-min">Monto mín.</Label>
          <Input
            id="payment-filter-min"
            inputMode="decimal"
            placeholder="Sin mínimo"
            value={value.minAmount}
            onChange={(e) => onChange({ ...value, minAmount: e.target.value })}
          />
        </div>

        <div className="flex min-w-[120px] flex-1 flex-col gap-2">
          <Label htmlFor="payment-filter-max">Monto máx.</Label>
          <Input
            id="payment-filter-max"
            inputMode="decimal"
            placeholder="Sin máximo"
            value={value.maxAmount}
            onChange={(e) => onChange({ ...value, maxAmount: e.target.value })}
          />
        </div>

        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          disabled={!hasActiveFilters}
          onClick={() => onChange({ ...defaultPaymentFilters })}
        >
          <FilterX className="mr-1.5 size-4" />
          Restablecer
        </Button>
      </div>
      {errorMessage ? (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  )
}
