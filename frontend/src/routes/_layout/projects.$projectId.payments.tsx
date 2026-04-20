import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, Link as RouterLink } from "@tanstack/react-router"
import { ArrowLeft, HandCoins } from "lucide-react"
import { Suspense } from "react"

import { ProjectsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { EmptyState } from "@/components/Common/EmptyState"
import { PageHeader } from "@/components/Common/PageHeader"
import PendingItems from "@/components/Pending/PendingItems"
import AddProjectPayment from "@/components/ProjectPayments/AddProjectPayment"
import { getColumns } from "@/components/ProjectPayments/columns"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/_layout/projects/$projectId/payments")({
  component: ProjectPayments,
  head: () => ({
    meta: [
      {
        title: "Project Payments - Real State",
      },
    ],
  }),
})

function getProjectQueryOptions(projectId: string) {
  return {
    queryFn: () => ProjectsService.readProject({ id: projectId }),
    queryKey: ["projects", projectId],
  }
}

function getProjectPaymentsQueryOptions(projectId: string) {
  return {
    queryFn: () =>
      ProjectsService.readProjectPayments({
        projectId,
        skip: 0,
        limit: 100,
      }),
    queryKey: ["project-payments", projectId],
  }
}

function ProjectPaymentsTableContent({ projectId }: { projectId: string }) {
  const { data: payments } = useSuspenseQuery(
    getProjectPaymentsQueryOptions(projectId),
  )

  if (payments.data.length === 0) {
    return (
      <EmptyState
        icon={HandCoins}
        title="Aun no hay pagos para este proyecto"
        description="Registra comisiones, viaticos, materiales y otros gastos."
        action={<AddProjectPayment projectId={projectId} />}
      />
    )
  }

  return <DataTable columns={getColumns(projectId)} data={payments.data} />
}

function ProjectPaymentsTable({ projectId }: { projectId: string }) {
  return (
    <Suspense fallback={<PendingItems />}>
      <ProjectPaymentsTableContent projectId={projectId} />
    </Suspense>
  )
}

function ProjectPayments() {
  const { projectId } = Route.useParams()
  const { data: project } = useSuspenseQuery(getProjectQueryOptions(projectId))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2 px-2">
          <RouterLink to="/projects">
            <ArrowLeft className="mr-2 size-4" />
            Volver a proyectos
          </RouterLink>
        </Button>
      </div>

      <PageHeader
        icon={HandCoins}
        eyebrow={project.name}
        title="Pagos del proyecto"
        description="Gestiona todos los gastos asociados a este proyecto."
        actions={<AddProjectPayment projectId={projectId} />}
      />

      <ProjectPaymentsTable projectId={projectId} />
    </div>
  )
}
