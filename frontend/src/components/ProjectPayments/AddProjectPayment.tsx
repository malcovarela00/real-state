import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Plus } from "lucide-react"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import {
  type PaymentCategory,
  type ProjectPaymentCreate,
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
  DialogTrigger,
} from "@/components/ui/dialog"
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
  user_id: z.union([
    z.string().uuid({ message: "Usuario no válido" }),
    z.literal(""),
  ]),
})

type FormData = z.infer<typeof formSchema>

interface AddProjectPaymentProps {
  projectId: string
}

const AddProjectPayment = ({ projectId }: AddProjectPaymentProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const {
    options: userOptions,
    defaultUserId,
    isPending: userOptionsPending,
  } = usePaymentUserOptions()

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: "onBlur",
    criteriaMode: "all",
    defaultValues: {
      concept: "",
      amount: "",
      category: "other",
      payment_date: "",
      notes: "",
      user_id: "",
    },
  })

  useEffect(() => {
    if (isOpen && defaultUserId) {
      form.setValue("user_id", defaultUserId)
    }
  }, [isOpen, defaultUserId, form])

  const mutation = useMutation({
    mutationFn: (data: ProjectPaymentCreate) =>
      ProjectsService.createProjectPayment({
        projectId,
        requestBody: data,
      }),
    onSuccess: () => {
      showSuccessToast("Pago creado correctamente")
      form.reset({
        concept: "",
        amount: "",
        category: "other",
        payment_date: "",
        notes: "",
        user_id: defaultUserId || "",
      })
      setIsOpen(false)
    },
    onError: handleError.bind(showErrorToast),
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ["project-payments", projectId],
      })
      queryClient.invalidateQueries({
        queryKey: ["projects", "financial-summary"],
      })
    },
  })

  const onSubmit = (data: FormData) => {
    const userId = data.user_id?.trim() || defaultUserId
    if (!userId) {
      showErrorToast(
        "No se pudo determinar el usuario del pago. Vuelve a iniciar sesión.",
      )
      return
    }
    mutation.mutate({
      concept: data.concept,
      amount: Number(data.amount),
      category: data.category as PaymentCategory,
      payment_date: data.payment_date
        ? new Date(data.payment_date).toISOString()
        : undefined,
      notes: data.notes || null,
      user_id: userId,
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="my-4">
          <Plus className="mr-2" />
          Add Payment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Payment</DialogTitle>
          <DialogDescription>
            Registra un gasto o pago del proyecto.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="concept"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Concepto <span className="text-destructive">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Concepto del gasto"
                        type="text"
                        {...field}
                      />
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
                  <FormItem className="md:col-span-2">
                    <FormLabel>Notas</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Notas del pago"
                        type="text"
                        {...field}
                      />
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
                disabled={userOptionsPending || !defaultUserId}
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

export default AddProjectPayment
