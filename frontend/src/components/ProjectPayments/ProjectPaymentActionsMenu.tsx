import { EllipsisVertical } from "lucide-react"
import { useState } from "react"

import type { ProjectPaymentPublic } from "@/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import DeleteProjectPayment from "./DeleteProjectPayment"
import EditProjectPayment from "./EditProjectPayment"

interface ProjectPaymentActionsMenuProps {
  payment: ProjectPaymentPublic
  projectId: string
}

export const ProjectPaymentActionsMenu = ({
  payment,
  projectId,
}: ProjectPaymentActionsMenuProps) => {
  const [open, setOpen] = useState(false)

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <EllipsisVertical />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <EditProjectPayment
          payment={payment}
          projectId={projectId}
          onSuccess={() => setOpen(false)}
        />
        <DeleteProjectPayment
          id={payment.id}
          projectId={projectId}
          onSuccess={() => setOpen(false)}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
