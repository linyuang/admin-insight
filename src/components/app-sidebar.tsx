import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton
} from "@/components/ui/sidebar"
import { Link, type RouteObject } from "react-router"
import { isRouteHandle } from "@/lib/type"
import { configs } from "@/router"

function menuRender(configs: RouteObject[]) {
  return configs.map((config) => {
    const { children, handle } = config
    return (
      <SidebarMenuItem key={config.path || '/'}>
        <SidebarMenuButton render={<Link to={config.path || '/'} />}>
          <span>{handle.breadcrumb}</span>
        </SidebarMenuButton>
        {children ? (
          <SidebarMenuSub>
            {MenuSubRender(children)}
          </SidebarMenuSub>
        ) : null}
      </SidebarMenuItem>
    )
  })
}

function MenuSubRender(configs: RouteObject[]) {
  return configs.map((config) => {
    const { children, handle } = config
    return (
      <SidebarMenuSubItem key={config.path || '/'}>
        <SidebarMenuSubButton render={<Link to={config.path || '/'} />}>
          <span>{handle.breadcrumb}</span>
        </SidebarMenuSubButton>
        {children ? (
          <SidebarMenuSub>
            {MenuSubRender(children)}
          </SidebarMenuSub>
        ) : null}
      </SidebarMenuSubItem>
    )
  })
}


export function AppSidebar() {
  return (
    <Sidebar>
      <SidebarHeader />
      <SidebarContent>
        <SidebarGroup >
          <SidebarMenu>
            {menuRender(configs)}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  )
}