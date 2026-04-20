import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Pencil } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import {
  type ItemPublic,
  ItemsService,
  type ItemUpdate,
  ProjectsService,
} from "@/client"
import { paymentCategoryOptions } from "@/components/Projects/constants"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { LoadingButton } from "@/components/ui/loading-button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import useCustomToast from "@/hooks/useCustomToast"
import { usePaymentUserOptions } from "@/hooks/usePaymentUserOptions"
import { handleError } from "@/utils"

const formSchema = z.object({
  concept: z.string().min(1, { message: "El concepto es obligatorio" }),
  amount: z
    .string()
    .min(1, { message: "El monto es obligatorio" })
    .refine((value) => !Number.isNaN(Number(value)) && Number(value) >= 0, {
      message: "Debe ser mayor o igual a 0",
    }),
  category: z.enum([
    "commission",
    "client_meeting",
    "travel",
    "renovation",
    "materials",
    "other",
  ] as const),
  payment_date: z.string().optional(),
  notes: z.string().optional(),
  project_id: z.string().uuid({ message: "Selecciona un proyecto valido" }),
  user_id: z.union([
    z.string().uuid({ message: "Usuario no válido" }),
    z.literal(""),
  ]),
})

type FormData = z.infer<typeof formSchema>

interface EditItemProps {
  item: ItemPublic
  onSuccess: () => void
}

const EditItem = ({ item, onSuccess }: EditItemProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const {
    options: userOptions,
    defaultUserId,
    isPending: userOptionsPending,
  } = usePaymentUserOptions()
  const { data: projects } = useQuery({
    queryFn: () => ProjectsService.readProjects({ skip: 0, limit: 100 }),
    queryKey: ["projects"],
  })

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      concept: item.concept,
      amount: String(item.amount),
      category: item.category ?? "other",
      payment_date: item.payment_date
        ? new Date(item.payment_date).toISOString().slice(0, 16)
        : "",
      notes: item.notes ?? "",
      project_id: item.project_id,
      user_id: item.user_id,
    },
  })

  useEffect(() => {
    if (isOpen) {
      form.reset({
        concept: item.concept,
        amount: String(item.amount),
        category: item.category ?? "other",
        payment_date: item.payment_date
          ? new Date(item.payment_date).toISOString().slice(0, 16)
          : "",
        notes: item.notes ?? "",
        project_id: item.project_id,
        user_id: item.user_id,
      })
    }
  }, [isOpen, item, form])

  const mutation = useMutation({
    mutationFn: (data: ItemUpdate) =>
      ItemsService.updateItem({ id: item.id, requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Item updated successfully")
      setIsOpen(false)
      onSuccess()
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["payment"] })
    },
  })

  const onSubmit = (data: FormData) => {
    const userId = data.user_id?.trim() || defaultUserId || item.user_id
    if (!userId) {
      showErrorToast(
        "No se pudo determinar el usuario del pago. Vuelve a iniciar sesión.",
      )
      return
    }
    mutation.mutate({
      concept: data.concept,
      amount: Number(data.amount),
      category: data.category,
      payment_date: data.payment_date
        ? new Date(data.payment_date).toISOString()
        : undefined,
      notes: data.notes || undefined,
      project_id: data.project_id,
      user_id: userId,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuItem
        onSelect={(e) => e.preventDefault()}
        onClick={() => setIsOpen(true)}
      >
        <Pencil />
        Edit Payment
      </DropdownMenuItem>
      <DialogContent className="sm:max-w-md">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Edit Payment</DialogTitle>
              <DialogDescription>
                Actualiza los datos del pago.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="concept"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Concepto <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Concepto" type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Monto <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input min={0} step="0.01" type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Categoria</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecciona una categoria" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {paymentCategoryOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="user_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Usuario <span className="text-destructive">*</span>
                    </FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={userOptionsPending || userOptions.length === 0}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Usuario asociado al pago" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {userOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="project_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Proyecto <span className="text-destructive">*</span>
                    </FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Selecciona un proyecto" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {(projects?.data ?? []).map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="payment_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de pago</FormLabel>
                    <FormControl>
                      <Input type="datetime-local" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notas</FormLabel>
                    <FormControl>
                      <Input placeholder="Notas" type="text" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline" disabled={mutation.isPending}>
                  Cancel
                </Button>
              </DialogClose>
              <LoadingButton
                type="submit"
                loading={mutation.isPending}
                disabled={userOptionsPending || userOptions.length === 0}
              >
                Save
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default EditItem
