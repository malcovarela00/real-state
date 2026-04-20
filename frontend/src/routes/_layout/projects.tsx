import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute } from "@tanstack/react-router"
import { Building2, FolderKanban } from "lucide-react"
import { Suspense } from "react"

import { ProjectsService } from "@/client"
import { DataTable } from "@/components/Common/DataTable"
import { EmptyState } from "@/components/Common/EmptyState"
import { PageHeader } from "@/components/Common/PageHeader"
import PendingItems from "@/components/Pending/PendingItems"
import AddProject from "@/components/Projects/AddProject"
import { columns } from "@/components/Projects/columns"

function getProjectsQueryOptions() {
  return {
    queryFn: () => ProjectsService.readProjects({ skip: 0, limit: 100 }),
    queryKey: ["projects"],
  }
}

export const Route = createFileRoute("/_layout/projects")({
  component: Projects,
  head: () => ({
    meta: [
      {
        title: "Projects - Real State",
      },
    ],
  }),
})

function ProjectsTableContent() {
  const { data: projects } = useSuspenseQuery(getProjectsQueryOptions())

  if (projects.data.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="Aun no tienes proyectos"
        description="Crea tu primer proyecto para comenzar el seguimiento financiero de tus inversiones."
        action={<AddProject />}
      />
    )
  }

  return <DataTable columns={columns} data={projects.data} />
}

function ProjectsTable() {
  return (
    <Suspense fallback={<PendingItems />}>
      <ProjectsTableContent />
    </Suspense>
  )
}

function Projects() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        icon={FolderKanban}
        eyebrow="Portafolio"
        title="Projects"
        description="Crea y gestiona proyectos de inversion inmobiliaria."
        actions={<AddProject />}
      />
      <ProjectsTable />
    </div>
  )
}
