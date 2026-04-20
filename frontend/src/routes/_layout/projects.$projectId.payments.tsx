import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, Link as RouterLink } from "@tanstack/react-router"
import { ArrowLeft, HandCoins } from "lucide-react"
import { Suspense } from "react"

import { ProjectsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import PendingItems from "@/components/Pending/PendingItems"
import AddProjectPayment from "@/components/ProjectPayments/AddProjectPayment"
import { getColumns } from "@/components/ProjectPayments/columns"
import { Button } from "@/components/ui/button"

export const Route = createFileRoute("/_layout/projects/$projectId/payments")({
  component: ProjectPayments,
  head: () => ({
    meta: [
      {
        title: "Project Payments - FastAPI Template",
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
      <div className="flex flex-col items-center justify-center text-center py-12">
        <div className="rounded-full bg-muted p-4 mb-4">
          <HandCoins className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">
          Aun no hay pagos para este proyecto
        </h3>
        <p className="text-muted-foreground">
          Registra comisiones, viaticos, materiales y otros gastos.
        </p>
      </div>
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
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="space-y-2">
          <Button variant="ghost" size="sm" asChild className="px-2">
            <RouterLink to="/projects">
              <ArrowLeft className="mr-2 size-4" />
              Volver a proyectos
            </RouterLink>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Pagos del proyecto
            </h1>
            <p className="text-muted-foreground">
              {project.name} - gestiona todos los gastos asociados.
            </p>
          </div>
        </div>
        <AddProjectPayment projectId={projectId} />
      </div>

      <ProjectPaymentsTable projectId={projectId} />
    </div>
  )
}
