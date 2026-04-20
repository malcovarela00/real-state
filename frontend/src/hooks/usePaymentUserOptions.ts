import { useQuery } from "@tanstack/react-query"

import { UsersService } from "@/client"
import useAuth from "@/hooks/useAuth"

export type PaymentUserOption = { value: string; label: string }

/** Opciones de usuario para asignar un pago (lista completa si es superusuario; si no, solo el usuario actual). */
export function usePaymentUserOptions(): {
  options: PaymentUserOption[]
  defaultUserId: string
  isPending: boolean
} {
  const { user } = useAuth()
  const usersQuery = useQuery({
    queryKey: ["users", "payment-picker"],
    queryFn: () => UsersService.readUsers({ skip: 0, limit: 500 }),
    enabled: Boolean(user?.is_superuser),
  })

  if (!user) {
    return { options: [], defaultUserId: "", isPending: true }
  }

  if (user.is_superuser) {
    const options = (usersQuery.data?.data ?? []).map((u) => ({
      value: u.id,
      label: (u.full_name?.trim() || u.email) ?? u.id,
    }))
    return {
      options,
      defaultUserId: user.id,
      isPending: usersQuery.isPending,
    }
  }

  return {
    options: [
      {
        value: user.id,
        label: (user.full_name?.trim() || user.email) ?? user.id,
      },
    ],
    defaultUserId: user.id,
    isPending: false,
  }
}
