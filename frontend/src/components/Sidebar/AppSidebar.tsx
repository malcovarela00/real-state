import {
  Briefcase,
  FolderKanban,
  Home,
  ShieldCheck,
  Users,
} from "lucide-react"

import { SidebarAppearance } from "@/components/Common/Appearance"
import { Logo } from "@/components/Common/Logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import useAuth from "@/hooks/useAuth"
import { type Item, Main } from "./Main"
import { User } from "./User"

const workspaceItems: Item[] = [
  { icon: Home, title: "Dashboard", path: "/" },
  { icon: Briefcase, title: "Payment", path: "/payment" },
  { icon: FolderKanban, title: "Projects", path: "/projects" },
]

const adminItems: Item[] = [
  { icon: Users, title: "Admin", path: "/admin" },
]

export function AppSidebar() {
  const { user: currentUser } = useAuth()

  return (
    <Sidebar collapsible="icon" className="border-r">
      <SidebarHeader className="gap-0 px-4 py-5 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:items-center">
        <Logo variant="responsive" />
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent className="gap-0">
        <Main label="Workspace" items={workspaceItems} />
        {currentUser?.is_superuser && (
          <Main
            label="Administration"
            icon={ShieldCheck}
            items={adminItems}
          />
        )}
      </SidebarContent>

      <SidebarFooter className="gap-2 p-2">
        <SidebarAppearance />
        <User user={currentUser} />
      </SidebarFooter>
    </Sidebar>
  )
}

export default AppSidebar
